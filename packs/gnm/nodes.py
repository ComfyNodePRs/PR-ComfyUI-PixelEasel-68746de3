"""The ComfyUI nodes."""
from __future__ import annotations

import json
import re
from fractions import Fraction
from pathlib import Path

import numpy as np
import torch

import comfy.model_management as mm
import comfy.utils
import folder_paths

from . import capture as cap
from . import files, model, motion as mo, render as rd, script as sc
from .controls import Controls

CATEGORY = "PixelEasel/GNM"
SIZES = {"Square 768 x 768": (768, 768), "Portrait 576 x 1024": (576, 1024), "Landscape 1024 x 576": (1024, 576), "Close-up 864 x 768": (864, 768)}
RATIOS = {"1:1": (1, 1), "9:16": (9, 16), "16:9": (16, 9), "4:5": (4, 5), "5:4": (5, 4), "3:4": (3, 4), "4:3": (4, 3), "2:3": (2, 3), "3:2": (3, 2), "9:8": (9, 8)}
_tools = {}


def tools(progress=None):
    """Head, renderer and controls, loaded once."""
    path = files.get("head", progress)
    head = model.load(path, mm.get_torch_device())
    if _tools.get("head") is not head:
        with torch.inference_mode(False), torch.no_grad():
            _tools.update(head=head, renderer=rd.Renderer(head), controls=Controls(head))
    return _tools["head"], _tools["renderer"], _tools["controls"]


def random_face(head, seed, strength=.8):
    z = np.random.default_rng(int(seed)).normal(size=head.n_identity).astype(np.float32) * strength
    z[173:] *= .5                       # teeth
    return z.clip(-2.2, 2.2)


def wanted(prompt, unique_id, slot):
    """Is this output connected to something? When in doubt: yes."""
    if not prompt or unique_id is None:
        return True
    return any(isinstance(v, list) and len(v) == 2 and str(v[0]) == str(unique_id) and v[1] == slot for n in prompt.values() for v in (n.get("inputs") or {}).values())


def make_video(frames, fps, audio=None):
    from comfy_api.latest import InputImpl, Types
    return InputImpl.VideoFromComponents(Types.VideoComponents(images=frames, audio=audio, frame_rate=Fraction(fps).limit_denominator(1001)))


def pick_size(choice, width, height, source, longest=1024):
    """Size of the result. The same rule is in web/gnm/studio.js (picture)."""
    even = lambda w, h: (max(64, int(w) // 2 * 2), max(64, int(h) // 2 * 2))
    if choice in SIZES:
        return SIZES[choice]
    if choice == "Custom":
        return even(width, height)
    if choice == "Same as input" and source is not None:
        return even(*source)
    w, h = RATIOS.get(choice) or source or (1, 1)                   # Auto = the shape of the input
    k = longest / max(w, h)
    if choice not in RATIOS and source is not None:
        k = min(1.0, k)                                             # never larger than the input
    return max(64, int(w * k / 16 + .5) * 16), max(64, int(h * k / 16 + .5) * 16)


RATES = ["Same as video", "30", "25", "24", "16", "12", "8"]


def read_video(video, start, seconds, rate):
    """Only the wanted part of a video, with the wanted number of frames per second. -> frames, fps, audio, length of the whole video"""
    total = float(video.get_duration())
    start = max(0.0, min(float(start), max(0.0, total - .05)))
    seconds = min(float(seconds), total - start)
    part = video.as_trimmed(start, seconds, strict_duration=False) if start > 1e-3 or seconds < total - 1e-3 else video
    cut = part is None
    c = (video if cut else part).get_components()
    fps, frames, audio = float(c.frame_rate), c.images, c.audio
    if cut:                                                         # some videos cannot be cut before reading
        a = round(start * fps)
        frames = frames[a:]
        if audio is not None:
            k = audio["sample_rate"]
            audio = {"waveform": audio["waveform"][..., round(start * k):round((start + seconds) * k)], "sample_rate": k}
    frames = frames[:max(1, round(seconds * fps))]
    frames, fps = fewer(frames, fps, rate)
    return frames, fps, audio, total


def fewer(frames, fps, rate):
    want = fps if rate == "Same as video" else min(fps, float(rate))
    if want >= fps - .01:
        return frames, fps
    pick = [min(len(frames) - 1, round(i * fps / want)) for i in range(max(1, round(len(frames) * want / fps)))]
    return frames[pick], want


def draw(m, framing, W, H, style="Grey", background="Dark", behind=None, only=None, maps=(), bar=None):
    """-> dict of (T, H, W, 3) tensors: frames, alpha and the maps that were asked for."""
    head, ren, _ = tools()
    if framing == "Auto":
        framing = m.extra.get("framing") or ("Same as input" if m.focal is not None else "Head")
    if framing == "Same as input" and m.focal is None:
        framing = "Head"
    move, focal, centre = mo.camera(m, framing, W, H)
    base, joints = head.shape(m.identity)
    pick = list(range(m.frames)) if only is None else only
    dev = head.device
    out = {k: torch.empty(len(pick), H, W, 1 if k == "mask" else 3) for k in ("frames", *maps)}
    bg = torch.tensor(rd.BACKGROUNDS.get(background, rd.BACKGROUNDS["Dark"]), dtype=torch.float32, device=dev)
    zs = move[:, 2]
    near, far = float((-zs).min()) - .42, float((-zs).max()) + .10
    if m.focal is None or framing != "Same as input":
        near, far = mo.DISTANCE - .10, mo.DISTANCE + .22
    else:
        shift = float(model.FACE_CENTRE[2])
        near, far = float((-zs).min()) - shift - .10, float((-zs).max()) - shift + .22
    t_ = lambda a: torch.as_tensor(np.asarray(a), dtype=torch.float32, device=dev)
    for n, i in enumerate(pick):
        mm.throw_exception_if_processing_interrupted()
        v = head.pose(base, joints, t_(m.expression[i:i + 1]), t_(m.rotations[i:i + 1]), t_(move[i:i + 1]))[0]
        f = ren.frame(v, focal, centre, W, H, style)
        b = bg if behind is None else behind[min(i, len(behind) - 1)].to(dev)
        out["frames"][n] = rd.over(f["rgb"], f["alpha"], b).cpu()
        if "mask" in out:
            out["mask"][n] = f["alpha"].cpu()
        if "depth" in out:
            out["depth"][n] = rd.depth_map(f["z"], near, far).cpu()
        if "normal" in out:
            out["normal"][n] = rd.normal_map(f["normal"]).cpu()
        if "parts" in out:
            out["parts"][n] = ren.part_colour[f["part"].long()].cpu()
        if "points" in out:
            p = head.points68(v[None])[0]
            z = -p[:, 2]
            out["points"][n] = rd.landmark_map(torch.stack([centre[0] + focal * p[:, 0] / z, centre[1] - focal * p[:, 1] / z], 1), W, H).cpu()
        if bar:
            bar(n + 1, len(pick))
    return out


LOOK = {
    "style": (list(rd.STYLES), {"default": "Grey", "tooltip": "Colour of the head."}),
    "background": (list(rd.BACKGROUNDS), {"default": "Dark"}),
    "framing": (["Auto", "Head", "Close-up", "Head and shoulders", "Same as input"], {"default": "Auto", "tooltip": "Where the head is in the picture. Auto: like GNM Studio. Same as input: exactly where the person is in your photo or video."}),
    "size": (["Auto", *SIZES, "Same as input", "Custom", *RATIOS], {"default": "Auto", "tooltip": "Shape of the picture. Auto: like GNM Studio. A ratio like 9:16 uses longest_side, Custom uses width and height."}),
}
SIZE_BOXES = {
    "width": ("INT", {"default": 768, "min": 64, "max": 4096, "step": 16, "tooltip": "Only for size = Custom"}),
    "height": ("INT", {"default": 768, "min": 64, "max": 4096, "step": 16, "tooltip": "Only for size = Custom"}),
}


LONGEST = ("INT", {"default": 1024, "min": 64, "max": 4096, "step": 16, "tooltip": "Longest side of the picture in pixels, for Auto and for ratios"})
USE = ["Both", "Video only", "Photo only"]


class GNMStudio:
    """Most settings are shown on the canvas itself (web/gnm/studio.js); the others appear there under Settings."""

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "script": ("STRING", {"default": "", "multiline": True, "placeholder": "0s neutral, looks left\n1s surprised\n2.5s big smile, winks", "tooltip": "Optional. Plain words with times. Without times the lines are spread over the clip."}),
                "seconds": ("FLOAT", {"default": 4.0, "min": 0.1, "max": 600.0, "step": 0.1, "tooltip": "Length of the clip. With a video: how much of it is used."}),
                "face": (["Neutral", "Random"], {"default": "Neutral", "tooltip": "Which 3D face to use. A photo or video brings its own face."}),
                "face_seed": ("INT", {"default": 1, "min": 0, "max": 2**31 - 1, "tooltip": "Another number = another random face."}),
                **LOOK,
                "natural_movement": ("BOOLEAN", {"default": True, "tooltip": "Adds blinks and tiny head movement. Not used on top of a video."}),
                "fps": ("FLOAT", {"default": 24.0, "min": 1.0, "max": 120.0, "step": 1.0, "tooltip": "Frames per second without a video."}),
                **SIZE_BOXES,
                "face_reading": (["Fast", "Accurate"], {"default": "Fast", "tooltip": "For photos and video. Fast downloads 33 MB once, Accurate 1.6 GB."}),
                "smoothing": ("FLOAT", {"default": 1.0, "min": 0.0, "max": 5.0, "step": 0.1, "tooltip": "For video. Higher = calmer, lower = keeps very quick moves."}),
                "poses": ("STRING", {"default": "{}", "tooltip": "What you made on the canvas."}),
                # new fields go to the end, so older saved workflows still load correctly
                "start_at": ("FLOAT", {"default": 0.0, "min": 0.0, "max": 36000.0, "step": 0.1, "tooltip": "Video only: skip this many seconds at the beginning."}),
                "video_fps": (RATES, {"default": "Same as video", "tooltip": "Video only: how many frames per second are read. Fewer is faster."}),
                "original_strength": ("FLOAT", {"default": 1.0, "min": 0.0, "max": 2.0, "step": 0.05, "tooltip": "Photo or video only: makes the original expressions weaker or stronger."}),
                "use": (USE, {"default": "Both", "tooltip": "When a photo and a video are connected. Both: the face of the photo does what the person in the video does."}),
                "longest_side": LONGEST,
            },
            "optional": {
                "image": ("IMAGE", {"tooltip": "Optional. A photo: copies the face and its expression. Many frames are read as a video."}),
                "video": ("VIDEO", {"tooltip": "Optional. Copies the performance. With an image too: the face comes from the image."}),
                "motion": ("GNM_MOTION", {"tooltip": "Optional. Motion from another GNM node, to change it further."}),
            },
            "hidden": {"prompt": "PROMPT", "unique_id": "UNIQUE_ID"},
        }

    RETURN_TYPES = ("IMAGE", "VIDEO", "IMAGE", "GNM_MOTION")
    RETURN_NAMES = ("image", "video", "frames", "motion")
    OUTPUT_TOOLTIPS = ("The moment at the white line", "The whole performance", "All frames as images", "The movement itself: for GNM Render (maps), saving, or another face")
    FUNCTION, CATEGORY, OUTPUT_NODE = "run", CATEGORY, True
    DESCRIPTION = "Make a 3D face act. Click a face, drag the head, write a script, or connect a photo or video. Everything is optional."

    def run(self, script, seconds, start_at, video_fps, original_strength, face, face_seed, style, background, framing, size, natural_movement, fps, width, height, face_reading, smoothing, poses, use="Both", longest_side=1024,
            image=None, video=None, motion=None, prompt=None, unique_id=None):
        bar = comfy.utils.ProgressBar(100)
        head, _, controls = tools(lambda f: bar.update_absolute(int(5 * f), 100))
        report = lambda f: (mm.throw_exception_if_processing_interrupted(), bar.update_absolute(5 + int(60 * f), 100))
        audio = source = key = total = base = person = photo = None
        if image is not None and (video is not None or motion is not None):
            if use == "Photo only":
                video = motion = None
            elif use == "Video only":
                image = None
            else:                                                   # the face of the photo, the acting of the video
                photo = cap.capture(head, image[:1], 1, face_reading)[0]
                person = photo.identity
        if video is not None:
            source, fps, audio, total = read_video(video, start_at, seconds, video_fps)
        elif image is not None and motion is None:
            if len(image) > 1:                                    # frames of a video
                total = len(image) / fps
                a = min(len(image) - 1, round(start_at * fps))
                source, fps = fewer(image[a:a + max(1, round(seconds * fps))], fps, video_fps)
            else:
                source = image
        if source is not None:
            base, key = cap.capture(head, source, fps, face_reading, smoothing, report)
        elif motion is not None:
            base = motion.copy()
            fps = base.fps
        still = base is not None and base.frames == 1
        frames = max(1, round(seconds * fps))
        if base is None:
            base = mo.still(head.n_identity, head.n_expression, frames, fps)
            if face == "Random":
                base.identity = random_face(head, face_seed)
        elif still:
            rep = lambda a: None if a is None else np.repeat(a, frames, 0)
            base = base.copy()
            base.expression, base.rotations, base.translation, base.fps = rep(base.expression), rep(base.rotations), rep(base.translation), fps
        if person is not None:
            base = base.copy()
            base.identity = person
        length = base.frames / base.fps
        keys, missed = sc.parse(script, length)
        edit = mo.read_edit(poses, length)
        live = source is not None or motion is not None
        moving = live and not still
        change = lambda natural: mo.apply(base, controls, keys, edit, natural, original_strength if live else 1.0)
        out = change(natural_movement and not moving)
        out.extra.pop("pictures", None)
        W, H = pick_size(size, width, height, base.size if base.size else None, longest_side)
        out.extra.update(framing=framing if framing != "Auto" else None, result=(W, H))
        if out.focal is None:
            out.size = (W, H)                                       # GNM Render on "Auto" uses the same size
        here = min(out.frames - 1, max(0, round(edit[1] * out.fps)))
        report(1)
        need_all = wanted(prompt, unique_id, 1) or wanted(prompt, unique_id, 2)
        step = lambda a, b: bar.update_absolute(65 + int(35 * a / b), 100)
        if need_all:
            pics = draw(out, framing, W, H, style, background, bar=step)["frames"]
        # the single image is exactly the moment on the canvas, without the extra blinks
        one = draw(change(False), framing, W, H, style, background, only=[here])["frames"]
        if not need_all:
            pics = one
        info = {"length": length, "fps": base.fps, "frames": base.frames, "still": still, "moving": moving, "size": [W, H], "missed": missed, "total": total}
        if live:
            info.update(base=remember(base), pictures=len(base.extra.get("pictures", ())), read=[start_at, seconds, video_fps, use])
        if photo is not None:
            info["photo"] = remember(photo)
        if key is not None:
            info["error"] = round(base.extra.get("error_px", 0), 1)
        return {"ui": {"gnm": [info]}, "result": (one, make_video(pics, out.fps, audio), pics, out)}


# base motions the canvas may ask for (see server.py)
_bases = {}


def remember(m):
    import hashlib
    k = hashlib.sha1(m.expression.tobytes() + m.rotations.tobytes() + m.identity.tobytes()).hexdigest()[:16]
    _bases.pop(k, None)
    _bases[k] = m
    while len(_bases) > 6:
        _bases.pop(next(iter(_bases)))
    return k


class GNMRender:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"motion": ("GNM_MOTION",), **LOOK, **SIZE_BOXES, "longest_side": LONGEST},
                "optional": {"behind": ("IMAGE", {"tooltip": "Optional. A picture or video frames to put behind the head, for example your original video."}), "audio": ("AUDIO",)},
                "hidden": {"prompt": "PROMPT", "unique_id": "UNIQUE_ID"}}

    RETURN_TYPES = ("IMAGE", "VIDEO", "IMAGE", "IMAGE", "MASK", "IMAGE", "IMAGE")
    RETURN_NAMES = ("frames", "video", "depth", "normal", "mask", "face_parts", "landmarks")
    OUTPUT_TOOLTIPS = ("The head", "The head as a video", "White = near", "Normal map", "Where the head is", "One flat colour for each part: lips, eyes, nose ...", "68 face points on black")
    FUNCTION, CATEGORY = "run", CATEGORY
    DESCRIPTION = "Draws a motion, with image maps for guiding other models. Only the outputs you connect are made."

    def run(self, motion, style, background, framing, size, width, height, longest_side=1024, behind=None, audio=None, prompt=None, unique_id=None):
        W, H = motion.extra["result"] if size == "Auto" and motion.extra.get("result") else pick_size(size, width, height, motion.size, longest_side)
        if framing == "Auto":
            framing = motion.extra.get("framing") or ("Same as input" if motion.focal is not None else "Head")
        names = ("depth", "normal", "mask", "parts", "points")
        maps = [n for i, n in enumerate(names, 2) if wanted(prompt, unique_id, i)]
        if behind is not None:
            k = max(W / behind.shape[2], H / behind.shape[1]) if framing != "Same as input" else min(W / behind.shape[2], H / behind.shape[1])
            w, h = max(1, round(behind.shape[2] * k)), max(1, round(behind.shape[1] * k))
            small = torch.nn.functional.interpolate(behind[..., :3].permute(0, 3, 1, 2).float(), (h, w), mode="bilinear", antialias=True).permute(0, 2, 3, 1)
            canvas = torch.zeros(len(small), H, W, 3)
            x, y = (W - w) // 2, (H - h) // 2
            sx, sy, dx, dy = max(0, -x), max(0, -y), max(0, x), max(0, y)
            ww, hh = min(w - sx, W - dx), min(h - sy, H - dy)
            canvas[:, dy:dy + hh, dx:dx + ww] = small[:, sy:sy + hh, sx:sx + ww].cpu()
            behind = canvas
        bar = comfy.utils.ProgressBar(motion.frames)
        o = draw(motion, framing, W, H, style, background, behind, maps=maps, bar=lambda a, b: bar.update_absolute(a, b))
        none = torch.zeros(1, H, W, 3)
        get = lambda n: o.get(n, none)
        mask = o["mask"][..., 0] if "mask" in o else none[..., 0]
        return o["frames"], make_video(o["frames"], motion.fps, audio), get("depth"), get("normal"), mask, get("parts"), get("points")


class GNMScriptHelper:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"idea": ("STRING", {"multiline": True, "default": "", "placeholder": "She hears a noise, gets scared, then sees it is only the cat and laughs."}),
                             "seconds": ("FLOAT", {"default": 4.0, "min": 0.5, "max": 60.0, "step": 0.1, "tooltip": "Same as in GNM Studio"})}}

    RETURN_TYPES, RETURN_NAMES = ("STRING",), ("prompt",)
    FUNCTION, CATEGORY = "run", CATEGORY
    DESCRIPTION = "Turns a loose idea into a prompt for any LLM node. Connect the LLM's answer to 'script' in GNM Studio."

    def run(self, idea, seconds):
        return (sc.llm_prompt(idea, seconds),)


def _folder():
    p = Path(folder_paths.get_output_directory()) / "gnm"
    p.mkdir(parents=True, exist_ok=True)
    return p


class GNMSaveMotion:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"motion": ("GNM_MOTION",), "name": ("STRING", {"default": "motion"})}}

    RETURN_TYPES, FUNCTION, CATEGORY, OUTPUT_NODE = (), "run", CATEGORY, True
    DESCRIPTION = "Saves a motion to output/gnm, to use it again or put it on another face."

    def run(self, motion, name):
        name = re.sub(r"[^\w\- ]+", "_", name).strip() or "motion"
        i, p = 1, _folder() / f"{name}.npz"
        while p.exists():
            i += 1
            p = _folder() / f"{name}_{i}.npz"
        data = {"identity": motion.identity, "expression": motion.expression, "rotations": motion.rotations, "fps": motion.fps}
        if motion.focal is not None:
            data.update(translation=motion.translation, focal=motion.focal, size=np.asarray(motion.size))
        np.savez_compressed(p, **data)
        return {"ui": {"text": [f"Saved: output/gnm/{p.name}"]}}


class GNMLoadMotion:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"file": (sorted(p.name for p in _folder().glob("*.npz")) or ["(nothing saved yet)"],)}}

    RETURN_TYPES, RETURN_NAMES, FUNCTION, CATEGORY = ("GNM_MOTION",), ("motion",), "run", CATEGORY
    DESCRIPTION = "Loads a motion that was saved with GNM Save Motion."

    def run(self, file):
        p = _folder() / Path(file).name
        if not p.is_file():
            raise RuntimeError("There is no saved motion yet. Save one with GNM Save Motion, then refresh the page.")
        with np.load(p, allow_pickle=False) as d:
            m = mo.Motion(d["identity"], d["expression"], d["rotations"], float(d["fps"]))
            if "focal" in d.files:
                m.translation, m.focal, m.size = d["translation"], float(d["focal"]), tuple(int(v) for v in d["size"])
        return (m,)


NODE_CLASS_MAPPINGS = {"PixelEaselGNMStudio": GNMStudio, "PixelEaselGNMRender": GNMRender, "PixelEaselGNMScriptHelper": GNMScriptHelper,
                       "PixelEaselGNMSaveMotion": GNMSaveMotion, "PixelEaselGNMLoadMotion": GNMLoadMotion}
NODE_DISPLAY_NAME_MAPPINGS = {"PixelEaselGNMStudio": "GNM Studio", "PixelEaselGNMRender": "GNM Render (video + maps)", "PixelEaselGNMScriptHelper": "GNM Script Helper (for an LLM)",
                              "PixelEaselGNMSaveMotion": "GNM Save Motion", "PixelEaselGNMLoadMotion": "GNM Load Motion"}
