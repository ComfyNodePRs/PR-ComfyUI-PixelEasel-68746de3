"""What the canvas asks the server for: the head, a random face, the reading of a script, and captured motion."""
from __future__ import annotations

import asyncio
import json
import struct
import threading

import numpy as np
import torch
from aiohttp import web
from server import PromptServer

from . import controls as C, files, model, motion as mo, nodes, render as rd, script as sc

R = PromptServer.instance.routes
U = "/pixeleasel/gnm"
_state = {"progress": None, "error": None}


def pack(info, *arrays):
    """JSON header + raw numbers, 4-byte aligned."""
    info["arrays"], blob, at = [], [], 0
    for name, a in arrays:
        a = np.ascontiguousarray(a)
        b = a.tobytes()
        b += b"\0" * (-len(b) % 4)
        info["arrays"].append([name, a.dtype.name, at, a.size])
        blob.append(b)
        at += len(b)
    h = json.dumps(info).encode()
    h += b" " * (-len(h) % 4)
    return struct.pack("<I", len(h)) + h + b"".join(blob)


def short(a):
    """(N, V*3) floats -> int16 with one scale per row."""
    s = np.maximum(np.abs(a).max(1), 1e-9) / 32000
    return np.round(a / s[:, None]).astype(np.int16), s.astype(np.float32)


def cpu(t):
    return t.detach().cpu().numpy().astype(np.float32)


_model_blob = {}


@torch.no_grad()
def model_blob():
    head, ren, con = nodes.tools()
    if _model_blob.get("head") is head:
        return _model_blob["data"]
    names, f = con.fields()
    f16, scale = short(cpu(f))
    extra = []
    if head.correctives is not None:
        c16, cs = short(cpu(head.correctives))
        extra = [("corrective", c16), ("corrective_scale", cs)]
    info = {"fields": names, "expressions": {k: [v[0], v[1]] for k, v in C.EXPRESSIONS.items()}, "presets": {k: [v[0], v[1]] for k, v in C.PRESETS.items()}, "limit": C.LIMIT,
            "handles": {k: list(v) for k, v in model.HANDLES.items()}, "styles": rd.STYLES, "backgrounds": rd.BACKGROUNDS, "framing": mo.FRAMING, "distance": mo.DISTANCE,
            "centre": model.FACE_CENTRE, "version": head.version}
    data = pack(info, ("base", cpu(head.template)), ("joints", cpu(head.joints0)), ("triangles", head.triangles_np.astype(np.uint32)), ("skin", cpu(head.skin)), ("tint", cpu(ren.tint)),
                ("absolute", cpu(ren.absolute)), ("fade", cpu(ren.fade)), ("field", f16), ("field_scale", scale), ("p68", model.POINTS_68_INDEX.astype(np.uint32)), ("p68w", model.POINTS_68_WEIGHT), *extra)
    _model_blob.update(head=head, data=data)
    return data


async def later(f, *a):
    return await asyncio.get_running_loop().run_in_executor(None, f, *a)


def problem(e, status=500):
    return web.json_response({"error": str(e)}, status=status)


@R.get(U + "/status")
async def status(_):
    return web.json_response({"ready": files.ready("head"), "file": str(files.path("head")), "url": files.FILES["head"][1], **_state})


@R.post(U + "/download")
async def download(_):
    def work():
        try:
            files.get("head", lambda f: _state.update(progress=f))
        except Exception as e:
            _state["error"] = str(e)
        _state["progress"] = None
    if _state["progress"] is None and not files.ready("head"):
        _state.update(progress=0.0, error=None)
        threading.Thread(target=work, daemon=True).start()
    return web.json_response({"ok": True})


@R.get(U + "/model")
async def get_model(_):
    if not files.ready("head"):
        return problem("The head model is not downloaded yet.", 409)
    try:
        return web.Response(body=await later(model_blob), content_type="application/octet-stream")
    except Exception as e:
        return problem(e)


@R.get(U + "/face/{seed}")
async def get_face(request):
    seed = int(request.match_info["seed"])

    @torch.no_grad()
    def work():
        head = nodes.tools()[0]
        v, j = head.shape(nodes.random_face(head, seed))
        return pack({}, ("base", cpu(v)), ("joints", cpu(j)))
    try:
        return web.Response(body=await later(work), content_type="application/octet-stream")
    except Exception as e:
        return problem(e)


@R.post(U + "/script")
async def read_script(request):
    d = await request.json()
    text, seconds = str(d.get("text", ""))[:20000], max(.1, min(3600.0, float(d.get("seconds", 4))))
    keys, missed = sc.parse(text, seconds)
    return web.json_response({"keys": keys, "missed": missed, "labels": sc.labels(text, seconds)})


@R.get(U + "/picture/{key}/{frame}")
async def get_picture(request):
    """One frame of the original photo or video, small."""
    m = nodes._bases.get(request.match_info["key"])
    pictures = m.extra.get("pictures") if m is not None else None
    if not pictures:
        return problem("no picture", 404)
    i = min(len(pictures) - 1, max(0, int(request.match_info["frame"])))
    return web.Response(body=pictures[i], content_type="image/jpeg", headers={"Cache-Control": "max-age=3600"})


@R.get(U + "/motion/{key}")
async def get_motion(request):
    """Some frames of a captured motion: the face before turning, and the rotation of each joint."""
    m = nodes._bases.get(request.match_info["key"])
    if m is None:
        return problem("Run the workflow once to see your video here.", 404)
    a = max(0, int(request.query.get("from", 0)))
    n = max(1, min(48, int(request.query.get("count", 24))))

    @torch.no_grad()
    def work():
        head = nodes.tools()[0]
        base, joints = head.shape(m.identity)
        e = torch.as_tensor(m.expression[a:a + n], device=head.device)
        f16, scale = short(cpu(e @ head.expression_basis))
        extra = [("translation", m.translation[a:a + n].astype(np.float32))] if m.translation is not None else []
        return pack({"frames": m.frames, "fps": m.fps, "focal": m.focal, "size": m.size}, ("base", cpu(base)), ("joints", cpu(joints)), ("offset", f16), ("offset_scale", scale),
                    ("rotations", m.rotations[a:a + n].astype(np.float32)), *extra)
    try:
        return web.Response(body=await later(work), content_type="application/octet-stream")
    except Exception as e:
        return problem(e)
