import { app } from "../../../scripts/app.js";
import { HeadView, get, loadModel, readBlob } from "./head.js";

const css = `
.pxgnm{--a:#ff8a3d;--o:#6fb1ff;--l:#3a3a40;--t:#e8e6e3;--d:#a5a29d;--s:#b48cff;display:flex;flex-direction:column;gap:8px;width:100%;height:100%;box-sizing:border-box;padding:4px 2px;font:12px/1.35 Inter,system-ui,sans-serif;color:var(--t);user-select:none}
.pxgnm *{box-sizing:border-box}.pxgnm [hidden]{display:none!important}
.pxgnm button,.pxgnm select,.pxgnm input[type=number]{font:inherit;color:var(--t);background:#2a2a2f;border:1px solid var(--l);border-radius:6px;padding:3px 9px;height:26px}
.pxgnm button{cursor:pointer;white-space:nowrap}.pxgnm button:hover{border-color:var(--a)}.pxgnm button.on{background:var(--a);border-color:var(--a);color:#1b1206}.pxgnm button:disabled{opacity:.4;cursor:default;border-color:var(--l)}
.pxgnm button:focus-visible,.pxgnm select:focus-visible,.pxgnm input:focus-visible{outline:2px solid var(--a);outline-offset:1px}
.pxgnm input[type=number]{width:58px;padding:3px 4px 3px 8px}.pxgnm input[type=range]{accent-color:var(--a);margin:0;min-width:0}
.pxgnm .row{display:flex;gap:8px;align-items:center;flex:none;min-height:26px;white-space:nowrap}.pxgnm .grow{flex:1}.pxgnm .dim{color:var(--d)}
.pxgnm .row label{display:flex;gap:6px;align-items:center;color:var(--d)}
.pxgnm .range{position:relative;height:22px;background:#1d1d21;border:1px solid var(--l);border-radius:6px;flex:none;touch-action:none;cursor:pointer}
.pxgnm .range i{position:absolute;top:0;bottom:0;background:#6fb1ff55;border:1px solid var(--o);border-radius:5px;cursor:grab}.pxgnm .range i::before,.pxgnm .range i::after,.pxgnm .b::before,.pxgnm .b::after{content:"";position:absolute;top:0;bottom:0;width:7px;cursor:ew-resize}.pxgnm .range i::before,.pxgnm .b::before{left:0}.pxgnm .range i::after,.pxgnm .b::after{right:0}
.pxgnm .stage{position:relative;flex:1 1 0;min-height:260px;display:flex;gap:6px}
.pxgnm .pane{position:relative;flex:1 1 0;min-width:0;background:#141416;border-radius:8px;overflow:hidden;border:1px solid var(--l)}.pxgnm .pane.edit{border-color:#ff8a3d88}
.pxgnm .pane canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.pxgnm .over{touch-action:none;cursor:grab}
.pxgnm .tag{position:absolute;top:7px;left:7px;padding:2px 8px;border-radius:5px;background:var(--o);color:#08182b;font-weight:600;pointer-events:none;z-index:4}.pxgnm .edit .tag{background:var(--a);color:#1b1206}
.pxgnm .tools{position:absolute;top:6px;right:6px;display:flex;gap:4px}.pxgnm .tools button:not(.on){background:#1c1c20cc}
.pxgnm .hint{position:absolute;left:8px;right:8px;bottom:7px;text-align:center;color:#fff;text-shadow:0 1px 3px #000,0 0 2px #000;pointer-events:none}
.pxgnm .msg{position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;text-align:center;padding:20px;background:#141416ee;z-index:3}.pxgnm .msg p{margin:0;max-width:34em;overflow-wrap:anywhere;user-select:text}
.pxgnm .msg .p{width:60%;height:6px;border-radius:3px;background:var(--l);overflow:hidden}.pxgnm .msg .p i{display:block;height:100%;background:var(--a)}
.pxgnm .track{position:relative;flex:none;height:38px;background:#1d1d21;border:1px solid var(--l);border-radius:6px;cursor:pointer;touch-action:none}.pxgnm .track.two{height:58px}
.pxgnm .track .empty{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--d);pointer-events:none}.pxgnm .track.two .empty{top:20px}
.pxgnm .now{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1.5px;background:#fff;border-radius:2px;pointer-events:none;box-shadow:0 0 3px #000}
.pxgnm .b{position:absolute;bottom:4px;height:28px;background:#8a4a1f;border:1px solid var(--a);border-radius:5px;padding:0 9px;line-height:26px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;cursor:grab}.pxgnm .b.on{background:var(--a);color:#1b1206;font-weight:600}
.pxgnm .s{position:absolute;top:4px;height:16px;background:#b48cff33;border-left:2px solid var(--s);font-size:10.5px;line-height:16px;padding:0 4px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;pointer-events:none}
.pxgnm .time{font-variant-numeric:tabular-nums;color:var(--d)}
.pxgnm .chips{display:flex;flex-wrap:wrap;gap:4px;flex:none}.pxgnm .chips button{padding:3px 7px}
.pxgnm .sel{background:#25252a;border-radius:6px;padding:0 8px;height:38px;overflow:hidden}.pxgnm .sel b{font-weight:600}.pxgnm .sel input[type=range]{width:100px}
.pxgnm .fine{flex:none;display:flex;flex-direction:column;gap:6px;height:186px}
.pxgnm .sl{display:grid;grid-template-columns:1fr 1fr;gap:2px 16px;flex:1;min-height:0;overflow-y:auto;align-content:start;padding-right:4px}
.pxgnm .sl label{display:grid;grid-template-columns:92px 1fr 36px;gap:6px;align-items:center;height:22px}.pxgnm .sl input{width:100%}.pxgnm .sl output{color:var(--d);text-align:right;font-variant-numeric:tabular-nums}.pxgnm .sl b{font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pxgnm .step{color:#1b1206;background:#d9d4cc;border-radius:5px;padding:2px 9px;font-weight:600;min-width:66px;text-align:center}
.pxgnm .seg{display:flex}.pxgnm .seg button{border-radius:0;margin-left:-1px}.pxgnm .seg button:first-child{border-radius:6px 0 0 6px;margin-left:0}.pxgnm .seg button:last-child{border-radius:0 6px 6px 0}.pxgnm .seg button.on{position:relative}
.pxgnm hr{border:0;border-top:1px solid var(--l);margin:0;flex:none}
.pxgnm .face{position:absolute;left:7px;bottom:7px;width:27%;max-width:92px;border:2px solid var(--o);border-radius:6px;background:#141416;overflow:hidden;z-index:2;pointer-events:none}.pxgnm .face img{display:block;width:100%}.pxgnm .face span{display:block;background:var(--o);color:#08182b;font-weight:600;font-size:10.5px;text-align:center}
.pxgnm .set{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;flex:none;height:86px;align-content:start}.pxgnm .set label{display:grid;grid-template-columns:118px 1fr 40px;gap:6px;align-items:center;height:26px;color:var(--d)}.pxgnm .set label>:first-child{grid-column:2/4;width:100%}.pxgnm .set label.num>:first-child{grid-column:2}.pxgnm .set label output{grid-column:3;text-align:right}.pxgnm .set label>input[type=checkbox]:first-child{width:16px;height:16px;accent-color:var(--a);justify-self:start}
.pxgnm .note{flex:none;color:#ffc58f}`;

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const copy = (o) => JSON.parse(JSON.stringify(o));
const r3 = (v) => +v.toFixed(3);
const EXAMPLE = "0s neutral, looks left\n1s surprised, brows up\n2.2s big smile, turns right slightly\n3.2s winks left, tilts left slightly";
const HEAD = { turn: ["Turn", 60, "head"], nod: ["Up / down", 35, "head"], tilt: ["Tilt", 35, "head"], side: ["Look sideways", 35, "eyes"], up: ["Look up / down", 25, "eyes"] };
const PART = { brow: "eyebrow", lid: "eyelid", nose: "nose", mouth: "corner of the mouth", lip: "lip", chin: "jaw", jaw: "jaw" };
const blank = () => ({ face: {}, points: {}, head: { turn: 0, nod: 0, tilt: 0 }, eyes: { side: 0, up: 0 } });
// what goes in, and what comes out
const USES = [["Video only", "Video", "Face and acting from the video. The photo is ignored."], ["Photo only", "Photo", "Face and expression from the photo. The video is ignored."], ["Both", "Photo's face + video's acting", "The face of the photo does what the person in the video does."]];
const FRAMES = [["Same as input", "Same as input", "The head stays exactly where the person is in your photo or video, in the same shape."], ["Head", "Full head", "The whole head, large and centred. You choose the shape."], ["Close-up", "Face", "Only the face. You choose the shape."], ["Head and shoulders", "Shoulders", "Head and shoulders. You choose the shape."]];
const RATIOS = { "1:1": [1, 1], "9:16": [9, 16], "16:9": [16, 9], "4:5": [4, 5], "5:4": [5, 4], "3:4": [3, 4], "4:3": [4, 3], "2:3": [2, 3], "3:2": [3, 2], "9:8": [9, 8] };
const OLD = { "Square 768 x 768": [768, 768], "Portrait 576 x 1024": [576, 1024], "Landscape 1024 x 576": [1024, 576], "Close-up 864 x 768": [864, 768] };

// ---- the same rules as motion.py
function mix(a, b, f) {
  const d = (p, q) => { const o = {}; for (const n in { ...p, ...q }) o[n] = f(p[n] || 0, q[n] || 0); return o; };
  const pts = {}; for (const n in { ...a.points, ...b.points }) pts[n] = [0, 1].map((i) => f(a.points[n]?.[i] || 0, b.points[n]?.[i] || 0));
  return { face: d(a.face, b.face), points: pts, head: d(a.head, b.head), eyes: d(a.eyes, b.eyes) };
}
const soft = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
function scriptAt(keys, t) {
  if (!keys.length) return blank();
  if (keys[0].t > 1e-6) keys = [{ t: 0, ...blank() }, ...keys];
  if (t >= keys[keys.length - 1].t) return keys[keys.length - 1];
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t + 1e-9) i++;
  const a = keys[i], b = keys[i + 1], s = soft((t - a.t) / Math.max(b.t - a.t, 1e-6));
  return mix(a, b, (x, y) => x + (y - x) * s);
}
function weights(B, t, L, blend) {
  return B.map((b, i) => {
    const size = b.end - b.start; let w = 1;
    const edge = (j, at) => { let f = Math.min(blend, size); const n = B[j]; if (n && Math.min(Math.abs(n.end - at), Math.abs(n.start - at)) < 0.01) f = Math.min(f, n.end - n.start); return f; };
    if (b.start > 0.01) { const f = edge(i - 1, b.start); w *= f > 1e-6 ? soft((t - b.start) / f + 0.5) : +(t >= b.start); }
    if (b.end < L - 0.02) { const f = edge(i + 1, b.end); w *= f > 1e-6 ? 1 - soft((t - b.end) / f + 0.5) : +(t < b.end); }
    return w;
  });
}
function alive(t) {
  const { sin } = Math, k = Math.round((t - 1.4) / 3.1); let blink = 0;
  if (k >= 0) { const d = t - (1.4 + 3.1 * k + 0.5 * sin(12.9 * k)); blink = Math.max(0, Math.min((d + 0.1) / 0.08, 1, (0.2 - d) / 0.14)); }
  return { p: { face: {}, points: {}, eyes: { side: 0, up: 0 }, head: { turn: 0.9 * sin(1.13 * t + 1) + 0.5 * sin(2.21 * t) - 0.7574, nod: 0.7 * sin(0.97 * t + 2) + 0.3 * sin(2.63 * t) - 0.6365, tilt: 0.6 * sin(0.81 * t) } }, blink };
}
// drag helper: move(dx, dy, event) while the button is down, then done(moved)
function dragging(target, e, move, done) {
  e.preventDefault(); target.setPointerCapture(e.pointerId); let moved = false;
  const m = (ev) => { if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 3) return; moved = true; move(ev.clientX - e.clientX, ev.clientY - e.clientY, ev); };
  const up = () => { target.removeEventListener("pointermove", m); target.removeEventListener("pointerup", up); target.removeEventListener("pointercancel", up); done(moved); };
  target.addEventListener("pointermove", m); target.addEventListener("pointerup", up); target.addEventListener("pointercancel", up);
}
const btn = (text, title, f, cls = "") => el("button", { type: "button", textContent: text, title, onclick: f, className: cls });

class Studio {
  constructor(node) {
    Object.assign(this, { node, state: { v: 2, blocks: [], playhead: 0, blend: 0.3 }, script: [], labels: [], missed: [], undo: [], redo: [], frames: new Map(), pics: new Map(), tab: "Mouth", seen: "", close: false, open: {}, show3d: false });
    // clip
    const num = (name, title, step, min) => { const i = el("input", { type: "number", step, min, title }); i.onchange = () => { const v = parseFloat(i.value); if (isFinite(v)) this.set(name, Math.max(min, v)); this.poll(); }; return i; };
    this.iStart = num("start_at", "Skip this many seconds at the beginning of the video", 0.1, 0); this.iLen = num("seconds", "How long the clip is", 0.1, 0.1);
    this.iRate = el("select", { title: "How many frames per second are read from the video. Fewer is faster.", onchange: () => { this.set("video_fps", this.iRate.value); this.poll(); } }, ...["Same as video", "30", "25", "24", "16", "12", "8"].map((v) => el("option", { value: v, textContent: v === "Same as video" ? "same as video" : v })));
    this.lStart = el("label", {}, "Start at", this.iStart, "s"); this.lLen = el("span", { textContent: "Length" }); this.lRate = el("label", {}, "Frames/s", this.iRate); this.count = el("span", { className: "dim" });
    this.bRead = btn("Read video", "Read this part of the video. Only this node runs.", () => this.runMe());
    const step = (n, t) => el("span", { className: "step", textContent: `${n}  ${t}` }), seg = (rows, f) => { const d = el("div", { className: "seg" }, ...rows.map(([v, t, tip]) => { const b = btn(t, tip, () => f(v)); b.value = v; return b; })); d.pick = (v) => { for (const b of d.children) b.classList.toggle("on", b.value === v); }; return d; };
    this.uses = seg(USES, (v) => { this.set("use", v); this.poll(); }); this.useText = el("span", { className: "dim" });
    this.input = el("div", { className: "row" }, step(1, "Input"), this.uses, this.useText);
    this.clip = el("div", { className: "row" }, this.lStart, el("label", {}, this.lLen, this.iLen, "s"), this.lRate, this.count, el("span", { className: "grow" }), this.bRead);
    this.win = el("i"); this.range = el("div", { className: "range", title: "The whole video. Drag the blue part to choose what is used." }, this.win); this.range.addEventListener("pointerdown", (e) => this.trim(e));
    // original | edited
    this.orig = el("canvas"); this.oMsg = el("div", { className: "msg" }); this.b3d = btn("Show as 3D head", "Show how the original was read, without your changes", () => { this.show3d = !this.show3d; this.b3d.textContent = this.show3d ? "Show the original" : "Show as 3D head"; this.paint(); });
    this.faceImg = el("img"); this.faceBox = el("div", { className: "face" }, this.faceImg, el("span", { textContent: "FACE" })); this.faceBox.hidden = true;
    this.left = el("div", { className: "pane" }, this.orig, this.faceBox, el("div", { className: "tag", textContent: "ORIGINAL" }), el("div", { className: "tools" }, this.b3d), this.oMsg);
    this.gl = el("canvas"); this.over = el("canvas", { className: "over" }); this.hint = el("div", { className: "hint" }); this.msg = el("div", { className: "msg" });
    this.bUndo = btn("Undo", "Undo the last change", () => this.step(this.undo, this.redo)); this.bRedo = btn("Redo", "Redo", () => this.step(this.redo, this.undo));
    this.bView = btn("Zoom in", "Look closer while you work. The result does not change.", () => { this.close = !this.close; this.bView.textContent = this.close ? "Zoom out" : "Zoom in"; this.bView.classList.toggle("on", this.close); this.paint(); });
    this.tag = el("div", { className: "tag", textContent: "RESULT" });
    this.right = el("div", { className: "pane edit" }, this.gl, this.over, this.tag, this.hint, el("div", { className: "tools" }, this.bView), this.msg);
    this.stage = el("div", { className: "stage" }, this.left, this.right);
    // time
    this.bPlay = btn("Play", "Play or stop", () => this.play(!this.playing)); this.time = el("span", { className: "time" }); this.where_ = el("span", { className: "dim" });
    this.track = el("div", { className: "track", title: "Click to move in time. Drag a block to move it, drag its edges to make it longer or shorter." }); this.track.addEventListener("pointerdown", (e) => this.timeline(e));
    this.chips = el("div", { className: "chips" }); this.sel = el("div", { className: "row sel" });
    // folded parts
    const fold = (key, text, title) => btn(text, title, () => this.toggle(key)); this.folds = { fine: fold("fine", "Fine tune", "Sliders for every part of the face, the head and the eyes"), script: fold("script", "Script", "Write the acting in plain words"), settings: fold("settings", "More settings", "Colour, background, how the video is read and more") };
    this.bTry = btn("Example script", "Fills in the script field", () => { this.set("script", EXAMPLE); this.poll(); });
    this.more = el("div", { className: "row" }, this.folds.fine, this.folds.script, this.bTry);
    // result
    this.frame = seg(FRAMES, (v) => { this.set("framing", v); if (v === "Same as input") this.set("size", "Auto"); this.poll(); });
    this.iRatio = el("select", { title: "Shape of the result", onchange: () => { this.set("size", this.iRatio.value); this.poll(); } }); this.lRatio = el("label", {}, "Shape", this.iRatio);
    this.iLong = el("input", { type: "number", step: 16, min: 64, max: 4096, title: "Longest side in pixels" }); this.iLong.onchange = () => { this.set("longest_side", clamp(Math.round(+this.iLong.value / 16) * 16 || 1024, 64, 4096)); this.poll(); }; this.lLong = el("label", {}, "Longest side", this.iLong);
    this.out = el("span", { className: "dim" }); this.result = el("div", { className: "row" }, step(3, "Result"), this.frame, el("span", { className: "grow" }), this.folds.settings);
    this.result2 = el("div", { className: "row" }, this.lRatio, this.lLong, this.out);
    this.setBox = el("div", { className: "set" });
    this.tabs = el("div", { className: "row" }); this.sl = el("div", { className: "sl" }); this.fine = el("div", { className: "fine" }, this.tabs, this.sl); this.note = el("div", { className: "note" });
    this.root = el("div", { className: "pxgnm" }, this.input, this.clip, this.range, el("hr"), el("div", { className: "row" }, step(2, "Edit"), el("span", { className: "dim", textContent: "Pick a moment, click a face, drag the block." }), el("span", { className: "grow" }), this.bUndo, this.bRedo), this.stage, el("div", { className: "row" }, this.bPlay, this.time, el("span", { className: "grow" }), this.where_), this.track, this.chips, this.sel, this.note, this.more, this.fine, el("hr"), this.result, this.result2, this.setBox);
    this.range.hidden = this.left.hidden = this.fine.hidden = this.oMsg.hidden = this.setBox.hidden = true;
    for (const n of ["pointerdown", "mousedown", "wheel", "contextmenu", "dblclick", "keydown"]) this.root.addEventListener(n, (e) => { if (n !== "wheel" || this.sl.contains(e.target)) e.stopPropagation(); });
    this.over.addEventListener("pointerdown", (e) => this.grab(e)); this.over.addEventListener("pointermove", (e) => this.hover(e));
    this.right.addEventListener("pointerenter", () => { this.inside = true; this.paint(); }); this.right.addEventListener("pointerleave", () => { this.inside = false; if (!this.drag) this.hot = null; this.paint(); });
    this.size = new ResizeObserver(() => this.layout()); this.size.observe(this.stage);
    this.timer = setInterval(() => this.poll(), 250);
    this.start();
  }
  destroy() { clearInterval(this.timer); this.size.disconnect(); this.playing = false; this.view?.gl.getExtension("WEBGL_lose_context")?.loseContext(); }
  w(name) { return this.node.widgets?.find((w) => w.name === name); }
  val(name) { return this.w(name)?.value; }
  set(name, v) { const w = this.w(name); if (w) { w.value = v; w.callback?.(v); } }
  linked(name) { const i = this.node.inputs?.find((x) => x.name === name); return !!i && i.link != null; }
  both() { return this.linked("image") && (this.linked("video") || this.linked("motion")); }
  acting() { return this.both() && this.val("use") === "Photo only" ? "photo" : this.linked("video") ? "video" : this.linked("motion") ? "motion" : this.linked("image") ? "photo" : null; } // where the movement comes from
  live() { return this.linked("video") || this.linked("image") || this.linked("motion"); }
  say(box, ...kids) { box.replaceChildren(...kids); box.hidden = !kids.length; }

  // ---- start: model there? offer the download with one click
  async start() {
    this.say(this.msg, el("p", { textContent: "Loading the head ..." }));
    try {
      const s = await (await get("/status")).json();
      if (!s.ready) return this.offer(s);
      const m = await loadModel();
      if (!this.view) { this.view = new HeadView(this.gl, m); this.menu(); }
      this.say(this.msg); this.layout(); this.seen = ""; this.poll();
    } catch (e) { this.say(this.msg, el("p", { textContent: "The head could not be loaded. " + e.message }), btn("Try again", "", () => this.start())); }
  }
  offer(s) {
    const load = async () => {
      await get("/download", { method: "POST" });
      const bar = el("i"); this.say(this.msg, el("p", { textContent: "Downloading Google's head model (54 MB) ..." }), el("div", { className: "p" }, bar));
      const t = setInterval(async () => { const q = await (await get("/status")).json(); bar.style.width = 100 * (q.progress || 0) + "%"; if (q.ready || q.error) { clearInterval(t); q.ready ? this.start() : this.say(this.msg, el("p", { textContent: q.error, style: "white-space:pre-line" }), btn("Try again", "", load)); } }, 400);
    };
    if (s.progress != null) return load();
    this.say(this.msg, el("p", { textContent: "One thing first: the 3D head by Google (54 MB, free, Apache 2.0). It is downloaded once." }), btn("Download the head", "", load, "on"));
  }

  // ---- which fields are visible
  toggle(key) { this.open[key] = !this.open[key]; this.fields(); }
  fields(first) {
    const before = this.min0 ?? this.least();
    for (const w of this.node.widgets || []) {
      if (w.name === "studio" || w.name === "poses") continue;
      const hide = !(w.name === "script" && this.open.script); if (w.hidden === hide && !first) continue; // everything else is on the canvas
      w.hidden = hide; (w.options ??= {}).hidden = hide; if (!("pxSize" in w)) w.pxSize = w.computeSize; w.computeSize = hide ? () => [0, -4] : w.pxSize; if (w.element) w.element.style.display = hide ? "none" : "";
    }
    for (const k in this.folds) this.folds[k].classList.toggle("on", !!this.open[k]);
    this.fine.hidden = !this.open.fine; this.setBox.hidden = !this.open.settings; this.bTry.hidden = !this.open.script || !!this.val("script")?.trim();
    const now = (this.min0 = this.least()); this.tall = Math.max((this.tall ?? this.node.size[1]) + now - before, now); this.node.setSize?.([this.node.size[0], this.tall]); this.node.graph?.setDirtyCanvas?.(true, true);
  }
  settings() { // everything that is not needed every day, in plain words
    const live = this.live(), key = String(live) + this.acting() + this.val("face"); if (this.setKey !== key) {
      this.setKey = key; const I = this.view.info, bind = (name, i, kind) => { i.dataset.w = name; i.onchange = i.oninput = () => { this.set(name, kind === "check" ? i.checked : kind === "text" ? i.value : +i.value); this.poll(); this.values2(); }; return i; };
      const pick = (label, name, opts, tip) => el("label", { title: tip }, label, bind(name, el("select", {}, ...opts.map((o) => el("option", { value: Array.isArray(o) ? o[0] : o, textContent: Array.isArray(o) ? o[1] : o }))), "text")), slide = (label, name, max, tip) => el("label", { className: "num", title: tip }, label, bind(name, el("input", { type: "range", min: 0, max, step: 0.05 })), el("output"));
      const again = " Press Read again after changing it.";
      this.setBox.replaceChildren(pick("Head colour", "style", Object.keys(I.styles), "Colour of the 3D head"), pick("Background", "background", Object.keys(I.backgrounds), "Background of the result"),
        ...(live ? [slide("Original strength", "original_strength", 2, "Makes the original expressions weaker or stronger"), ...(this.acting() === "video" ? [slide("Calmer movement", "smoothing", 5, "Higher = calmer, lower = keeps very quick moves." + again)] : []), ...(this.linked("image") || this.linked("video") ? [pick("Face reading", "face_reading", [["Fast", "Fast (33 MB download)"], ["Accurate", "Accurate (1.6 GB download)"]], "Which of Google's models reads the face." + again)] : [])]
          : [pick("Face", "face", [["Neutral", "Neutral"], ["Random", "Random person"]], "Which 3D face to use"), ...(this.val("face") === "Random" ? [el("label", { title: "Another number = another person" }, "Person number", bind("face_seed", el("input", { type: "number", min: 0, step: 1 })))] : [])]),
        ...(this.acting() === "video" || this.acting() === "motion" ? [] : [el("label", { title: "Adds blinks and tiny head movement" }, "Blinks and life", bind("natural_movement", el("input", { type: "checkbox" }), "check")), el("label", { title: "Frames per second of the result" }, "Frames per second", bind("fps", el("input", { type: "number", min: 1, max: 120, step: 1 })))]));
    }
    this.values2();
  }
  values2() { for (const i of this.setBox.querySelectorAll("[data-w]")) { const v = this.val(i.dataset.w); if (i.type === "checkbox") i.checked = !!v; else if (document.activeElement !== i || i.type === "range") i.value = v; const o = i.parentElement.querySelector("output"); if (o) o.textContent = Math.round(v * 100) + "%"; } }
  least() { return this.node.computeSize()[1]; }
  height() { return 664 + (this.open.fine ? 194 : 0) + (this.open.settings ? 94 : 0) + (this.range.hidden ? 0 : 30) + (this.clip.hidden ? -34 : 0) + (this.note.textContent ? 26 : 0) + (this.labels.length ? 20 : 0); }

  // ---- the clip: which part of the video, how long, how many frames
  source() { return this.base?.focal && this.base.size ? this.base.size : null; }
  framing() { const f = this.val("framing"); return f === "Auto" ? (this.live() && this.acting() !== "motion" ? "Same as input" : "Head") : f === "Same as input" && !this.live() ? "Head" : f; }
  picture() { // size of the result, same rule as pick_size() in nodes.py
    const c = this.val("size"), even = (w, h) => [Math.max(64, Math.floor(w / 2) * 2), Math.max(64, Math.floor(h / 2) * 2)], src = this.base?.size || (this.live() ? this.probe?.size : null);
    if (OLD[c]) return OLD[c]; if (c === "Custom") return even(+this.val("width") || 768, +this.val("height") || 768); if (c === "Same as input" && src) return even(...src);
    const [w, h] = RATIOS[c] || src || [1, 1]; let k = (+this.val("longest_side") || 1024) / Math.max(w, h); if (!RATIOS[c] && src) k = Math.min(1, k);
    const n = (x) => Math.max(64, Math.floor((x * k) / 16 + 0.5) * 16); return [n(w), n(h)];
  }
  resultRow() {
    const live = this.live(), f = this.framing(), same = f === "Same as input", c = this.val("size"); this.frame.children[0].hidden = !live; this.frame.pick(f);
    const opts = [["Auto", live ? "Same as input" : "1:1 square"], ...Object.keys(RATIOS).filter((r) => live || r !== "1:1").map((r) => [r, r + (r === "9:16" ? " vertical" : r === "16:9" ? " wide" : r === "1:1" ? " square" : "")]), ...(["Auto", ...Object.keys(RATIOS)].includes(c) ? [] : [[c, c === "Same as input" ? "Same size as input" : c]])];
    const key = JSON.stringify(opts); if (key !== this.optKey) { this.optKey = key; this.iRatio.replaceChildren(...opts.map(([v, t]) => el("option", { value: v, textContent: t }))); }
    this.iRatio.value = c; this.iRatio.disabled = same && (c === "Auto" || c === "Same as input"); if (document.activeElement !== this.iLong) this.iLong.value = this.val("longest_side") ?? 1024; this.lLong.hidden = !!OLD[c] || c === "Custom" || c === "Same as input";
    const [W, H] = this.picture(), known = !live || this.base || this.probe?.size; this.out.textContent = known ? `Result: ${W} x ${H} pixels, ${Math.max(1, Math.round(this.length() * this.fps()))} frames` : "";
  }
  whole() { return this.info?.total || this.probe?.total || 0; }
  async look() { // length of the connected video, when it is a plain file from ComfyUI's input folder
    const i = this.node.inputs?.find((x) => x.name === "video"), g = this.node.graph, l = i?.link != null && (g.links?.get?.(i.link) ?? g.links?.[i.link]), src = l && g.getNodeById(l.origin_id), f = src?.widgets?.find((w) => w.name === "file")?.value;
    const id = typeof f === "string" && src.comfyClass === "LoadVideo" ? f : ""; if (id === (this.probe?.id || "")) return; this.probe = { id, total: 0 }; if (!id) return;
    const v = el("video", { preload: "metadata", muted: true }), clean = id.replace(/ \[(input|output|temp)\]$/, ""), type = id.match(/ \[(input|output|temp)\]$/)?.[1] || "input", cut = clean.lastIndexOf("/");
    v.onloadedmetadata = () => { if (this.probe?.id === id && isFinite(v.duration)) { this.probe.total = v.duration; this.probe.size = [v.videoWidth, v.videoHeight]; this.clipRow(); this.resultRow(); this.layout(); this.marks(); } };
    v.onerror = () => setTimeout(() => { if (this.probe?.id === id && !this.probe.total) this.probe = null; }, 1500); // the file may be added later under the same name
    v.src = window.comfyAPI?.api?.api?.apiURL?.(`/view?filename=${encodeURIComponent(clean.slice(cut + 1))}&subfolder=${encodeURIComponent(cut < 0 ? "" : clean.slice(0, cut))}&type=${type}`) || "";
  }
  clipRow() {
    const from = this.acting(), video = from === "video", motion = from === "motion", both = this.both(), T = this.whole(), s = +this.val("start_at") || 0, n = +this.val("seconds") || 4;
    this.uses.hidden = !both; this.uses.pick(this.val("use")); this.uses.children[0].textContent = this.linked("video") ? "Video" : "Motion"; this.uses.children[2].textContent = this.linked("video") ? "Photo's face + video's acting" : "Photo's face + motion";
    this.useText.textContent = both ? "" : from === "video" ? "Face and acting from your video" : from === "photo" ? "Face and expression from your photo" : from === "motion" ? "Continues with the connected motion" : "Nothing connected. Connect a photo or a video, or start from this head.";
    this.clip.hidden = motion; this.lStart.hidden = this.lRate.hidden = !video; this.bRead.hidden = !this.live(); const read = video ? (both && this.val("use") === "Both" ? "Read both" : "Read video") : "Read photo"; this.bRead.textContent = read;
    if (document.activeElement !== this.iStart) this.iStart.value = r3(s); if (document.activeElement !== this.iLen) this.iLen.value = r3(n); this.iRate.value = this.val("video_fps");
    const old = this.range.hidden; this.range.hidden = !(video && T); if (old !== this.range.hidden) this.fields();
    if (!this.range.hidden) { this.win.style.left = clamp((100 * s) / T, 0, 99) + "%"; this.win.style.width = clamp((100 * Math.min(n, T - s)) / T, 1, 100) + "%"; }
    const rate = this.iRate.value === "Same as video" ? this.info?.base && this.info.read?.[2] === "Same as video" ? this.info.fps : 0 : +this.iRate.value, real = T ? Math.max(0, Math.min(n, T - s)) : n;
    this.count.textContent = video ? [rate ? `${Math.max(1, Math.round(real * rate))} frames` : "", T ? `of ${T.toFixed(1)} s` : ""].filter(Boolean).join(" ") : "";
    const want = [video ? s : 0, video ? n : 0, video ? this.val("video_fps") : "", both ? this.val("use") : ""], got = this.info?.read && [video ? this.info.read[0] : 0, video ? this.info.read[1] : 0, video ? this.info.read[2] : "", both ? this.info.read[3] : ""], stale = !motion && this.info?.base && JSON.stringify(got) !== JSON.stringify(want), waiting = this.live() && !this.info?.base;
    this.bRead.classList.toggle("on", !!(stale || waiting));
    if (this.busy) this.say(this.oMsg, el("p", { textContent: "Reading the face ..." }));
    else if (waiting) this.say(this.oMsg, el("p", { textContent: video ? "Choose the part of the video above, then read it." : from === "photo" ? "Read the photo to see it here." : "Read the motion to see it here." }), btn(motion ? "Read motion" : read, "", () => this.runMe(), "on"));
    else if (stale) this.say(this.oMsg, el("p", { textContent: "You changed the input. Read it again to update." }), btn(read, "", () => this.runMe(), "on"));
    else this.say(this.oMsg);
  }
  trim(e) {
    const T = this.whole(), W = this.range.clientWidth, z = this.range.getBoundingClientRect().width / W, s = +this.val("start_at") || 0, n = Math.min(+this.val("seconds") || 4, T - s), r = this.win.getBoundingClientRect(), x = e.clientX, part = x < r.left - 2 || x > r.right + 2 ? "jump" : x < r.left + 9 ? "a" : x > r.right - 9 ? "b" : "all";
    const put = (a, b) => { this.set("start_at", r3(Math.round(a * 10) / 10)); this.set("seconds", r3(Math.max(0.1, Math.round(b * 10) / 10))); this.clipRow(); };
    if (part === "jump") put(clamp(((x - this.range.getBoundingClientRect().left) / z / W) * T - n / 2, 0, T - n), n);
    const s0 = +this.val("start_at"); dragging(this.range, e, (dx) => { const d = ((dx / z) * T) / W; if (part === "a") { const a = clamp(s0 + d, 0, s0 + n - 0.1); put(a, s0 + n - a); } else if (part === "b") put(s0, clamp(n + d, 0.1, T - s0)); else put(clamp(s0 + d, 0, T - n), n); }, () => this.poll());
  }
  async runMe() {
    this.busy = true; this.clipRow(); clearTimeout(this.bt); this.bt = setTimeout(() => this.idle(), 600000);
    try { if ((await app.queuePrompt(0, 1, [String(this.node.id)])) === false) this.idle(); } catch (e) { this.idle(); this.words(e.message); }
  }
  idle() { this.busy = false; this.clipRow(); }

  // ---- sizes
  layout() {
    if (!this.view) return; const d = clamp((devicePixelRatio || 1) * (app.canvas?.ds?.scale || 1), 1, 2); this.dpr = d;
    for (const c of [this.gl, this.over, this.orig]) { const w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } }
    this.paint();
  }

  // ---- ComfyUI's fields are watched instead of hooked: this works in every interface
  poll() {
    if (!this.view) return; this.look();
    const now = JSON.stringify([this.linked("script") ? null : this.val("script") || "", ...["seconds", "face", "face_seed", "size", "framing", "style", "background", "width", "height", "start_at", "video_fps", "original_strength", "use", "longest_side", "natural_movement", "fps"].map((n) => this.val(n)), this.linked("image"), this.linked("video"), this.linked("motion")]);
    if (now === this.seen) return;
    const n = JSON.parse(now), old = this.seen ? JSON.parse(this.seen) : []; this.seen = now;
    if (!this.live() && this.info) { this.info = this.base = null; }
    if (String(n.slice(-3)) !== String(old.slice(-3)) && old.length) { this.info = this.base = null; this.faceBox.hidden = true; }
    if (n[0] !== old[0] || n[1] !== old[1]) this.readScript();
    if (n[2] !== old[2] || n[3] !== old[3]) this.face();
    this.left.hidden = !this.live();
    this.settings(); this.fields(!old.length); this.clipRow(); this.resultRow(); this.words(); this.layout(); this.marks(); this.selected();
  }
  words(extra) { const t = extra || (this.missed.length ? `Not understood in the script: "${this.missed.join('", "')}"` : ""); if (t !== this.note.textContent) { this.note.textContent = t; this.note.hidden = !t; this.fields(); } }
  readScript() {
    clearTimeout(this.st);
    this.st = setTimeout(async () => {
      if (this.linked("script")) return; const text = this.val("script") || "";
      if (!text.trim()) this.script = this.labels = this.missed = [];
      else try { const d = await (await get("/script", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, seconds: this.length() }) })).json(); this.script = d.keys || []; this.missed = d.missed || []; this.labels = d.labels || []; } catch { return; }
      this.words(); this.marks(); this.paint();
    }, 350);
  }
  async face() {
    const s = this.val("face") === "Random" ? this.val("face_seed") : null, v = this.view;
    v.person = s == null ? { base: v.m.base, joints: v.m.joints } : await readBlob("/face/" + s).catch(() => v.person); this.paint();
  }
  moving() { return !!(this.info?.base && this.info.moving); }
  length() { const n = +this.val("seconds") || 4, T = this.acting() === "video" ? this.whole() : 0; return this.moving() ? this.info.length : T ? Math.max(0.1, Math.min(n, T - (+this.val("start_at") || 0))) : n; }
  fps() { return this.info?.base ? this.info.fps : +this.val("fps") || 24; }

  // ---- after a run: the captured movement
  async ran(info) {
    const same = JSON.stringify(info); if (same === this.last && this.info?.base && !this.busy) return; this.last = same;
    this.busy = false; this.missed = info.missed || []; this.frames.clear(); this.pics.clear(); this.base = this.lastBase = null; this.info = info;
    if (info.base) await this.fetch(0).catch((e) => { this.info = null; this.words(e.message); }); else this.info = null;
    this.faceBox.hidden = !info.photo; if (info.photo) get(`/picture/${info.photo}/0`).then((x) => (x.ok ? x.blob() : null)).then((x) => { if (x) this.faceImg.src = URL.createObjectURL(x); }).catch(() => {});
    this.clipRow(); this.resultRow(); this.words(); this.readScript(); this.layout(); this.marks(); this.selected();
  }
  async fetch(i) {
    const key = this.info?.base, a = Math.floor(i / 24) * 24; if (!key || this.frames.has(a)) return; this.frames.set(a, null);
    const d = await readBlob(`/motion/${key}?from=${a}&count=24`).catch((e) => { this.frames.delete(a); throw e; }); if (this.info?.base !== key) return;
    const N3 = d.base.length, person = this.base?.person || { base: d.base, joints: d.joints };
    this.base = { person, size: d.info.size, focal: d.info.focal, frames: d.info.frames };
    this.frames.set(a, [...d.offset_scale].map((scale, n) => ({ person, scale, offset: d.offset.subarray(n * N3, (n + 1) * N3), rotations: [0, 1, 2, 3].map((j) => Array.from(d.rotations.subarray(n * 36 + j * 9, n * 36 + j * 9 + 9))), move: d.translation ? Array.from(d.translation.subarray(n * 3, n * 3 + 3)) : null, size: d.info.size, focal: d.info.focal })));
    this.paint();
  }
  index(t) { return this.base ? clamp(Math.round(t * this.info.fps), 0, this.base.frames - 1) : 0; }
  baseAt(t) {
    if (!this.info?.base || !this.base) return null;
    const i = this.index(t), a = Math.floor(i / 24) * 24; this.fetch(i).catch(() => {}); if (a + 24 < this.base.frames) this.fetch(a + 24).catch(() => {});
    const f = this.frames.get(a)?.[i - a]; if (f) this.lastBase = f; return f || this.lastBase || null;
  }
  photo(t) { // the original frame as a picture
    const n = this.info?.pictures; if (!n) return null; const i = Math.min(this.index(t), n - 1);
    for (const k of [i, i + 1, i + 2, i + 3, i + 4]) if (k < n && !this.pics.has(k)) { const im = new Image(); this.pics.set(k, im); im.onload = () => { if (!this.playing) this.paint(); }; get(`/picture/${this.info.base}/${k}`).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) im.src = URL.createObjectURL(b); }).catch(() => {}); }
    const im = this.pics.get(i); if (im?.complete && im.naturalWidth) this.lastPic = im; return this.lastPic || null;
  }

  // ---- blocks
  save() { const w = this.w("poses"); if (w) w.value = JSON.stringify(this.state); }
  restore() {
    let s = {}; try { s = JSON.parse(this.val("poses") || "{}") || {}; } catch {}
    let B = Array.isArray(s.blocks) ? s.blocks : [];
    if (!B.length && Array.isArray(s.keys) && s.keys.length) { const k = s.keys, L = +this.val("seconds") || 4; B = k.map((x, i) => ({ ...x, name: "Pose " + (i + 1), mode: "add", start: i ? (k[i - 1].t + x.t) / 2 : 0, end: i + 1 < k.length ? (x.t + k[i + 1].t) / 2 : Math.max(L, x.t + 0.1) })); } // from version 0.1
    this.state = { v: 2, playhead: +s.playhead || 0, blend: s.blend ?? 0.3, blocks: B.map((b) => ({ name: "Pose", strength: 1, mode: "add", ...b, ...{ face: b.face || {}, points: b.points || {}, head: { ...blank().head, ...b.head }, eyes: { ...blank().eyes, ...b.eyes } } })) };
    this.open = {}; if (this.val("script")?.trim()) this.open.script = true; this.tall = this.node.size[1]; this.undo = []; this.redo = []; this.seen = ""; this.poll(); this.changed(true);
  }
  edit(f) { const before = JSON.stringify(this.state.blocks); f(); this.keepUndo(before); this.changed(); }
  keepUndo(before) { if (JSON.stringify(this.state.blocks) !== before) { this.undo.push(before); if (this.undo.length > 100) this.undo.shift(); this.redo = []; } }
  step(from, to) { if (!from.length) return; to.push(JSON.stringify(this.state.blocks)); this.state.blocks = JSON.parse(from.pop()); this.changed(); }
  changed(quiet) { if (!quiet) this.save(); this.marks(); this.selected(); this.values(); this.paint(); }
  cur(t = this.state.playhead) { const B = this.state.blocks; return B.find((b) => b.start - 1e-6 <= t && t < b.end - 1e-6); }
  gap(t) { let a = 0, b = this.length(); for (const x of this.state.blocks) { if (x.end <= t + 1e-6) a = Math.max(a, x.end); if (x.start > t) b = Math.min(b, x.start); } return [a, b]; }
  block(name, mode) { // the block at the white line, or a new one of one second around it
    let b = this.cur(); if (b) return b;
    const t = this.state.playhead, [lo, hi] = this.gap(t), s = clamp(t - 0.5, lo, Math.max(lo, hi - 1)), e = Math.min(hi, s + 1);
    b = { name, start: r3(s), end: r3(e), strength: 1, mode, ...blank() }; this.state.blocks.push(b); this.state.blocks.sort((x, y) => x.start - y.start); return b;
  }
  full(b) { // while changing a block, look at a moment where it counts fully
    const B = this.state.blocks, L = this.length(), w = () => weights(B, this.state.playhead, L, this.state.blend)[B.indexOf(b)]; if (w() < 0.98) { this.seek((b.start + b.end) / 2); this.marks(); }
  }
  at(t) { // everything together at one moment
    const B = this.state.blocks, W = weights(B, t, this.length(), this.state.blend); let p = scriptAt(this.script, t), keep = 1;
    B.forEach((b, i) => { if (b.mode === "replace") keep *= 1 - W[i]; });
    if (keep < 1) p = { ...p, face: Object.fromEntries(Object.entries(p.face).map(([n, v]) => [n, v * keep])), points: Object.fromEntries(Object.entries(p.points).map(([n, v]) => [n, v.map((x) => x * keep)])) };
    B.forEach((b, i) => { const k = W[i] * b.strength; if (k) p = mix(p, b, (x, y) => x + y * k); });
    return [p, keep * (this.info?.base ? +(this.val("original_strength") ?? 1) : 1)];
  }

  // ---- buttons and sliders
  menu() {
    const I = this.view.info;
    this.chips.replaceChildren(...Object.entries(I.presets).map(([id, [label, set]]) => btn(label, `Add "${label}" at the white line`, () => this.edit(() => { const b = this.block(label, "replace"); b.name = label; b.mode = this.live() ? "replace" : "add"; b.points = {}; b.face = { ...set }; this.full(b); }))));
    const names = [...new Set(Object.values(I.expressions).map((e) => e[1])), "Head + eyes"], all = names.map((n) => btn(n, "", () => { this.tab = n; this.fill(all); }));
    this.bMirror = btn("Drag both sides", "Dragging a dot moves the left and right side together", () => { this.mirror = !this.mirror; this.bMirror.classList.toggle("on", this.mirror); });
    const soft_ = el("input", { type: "range", min: 0, max: 1, step: 0.05, title: "How long the change from one expression to the next takes" }); this.iSoft = soft_; soft_.oninput = () => { this.state.blend = +soft_.value; this.save(); this.paint(); };
    this.tabs.replaceChildren(...all, el("span", { className: "grow" }), el("label", { title: soft_.title }, "Soft change", soft_), this.bMirror); soft_.style.width = "80px"; this.fill(all);
  }
  fill(buttons) {
    buttons.forEach((b) => b.classList.toggle("on", b.textContent === this.tab)); const I = this.view.info;
    const rows = this.tab === "Head + eyes" ? Object.entries(HEAD).map(([n, [l, m, g]]) => [n, l, g, m, 1]) : Object.entries(I.expressions).filter(([, e]) => e[1] === this.tab).map(([n, e]) => [n, e[0], "face", I.limit, 0.01]);
    this.rows = rows.map(([n, label, g, max, step]) => {
      const inp = el("input", { type: "range", max, step }), out = el("output"); let before;
      inp.oninput = () => { before ??= JSON.stringify(this.state.blocks); const v = +inp.value, b = this.block("My face", "add"); b[g][n] = v; this.full(b); this.save(); this.marks(); this.selected(); inp.value = v; out.textContent = this.show(g, v); this.paint(); };
      inp.onchange = () => { if (before) this.keepUndo(before); before = null; this.changed(); };
      return { n, g, inp, out, max, dom: el("label", { title: label + " (double-click = 0)", ondblclick: () => this.cur() && this.edit(() => { this.cur()[g][n] = 0; }) }, el("b", { textContent: label }), inp, out) };
    });
    this.sl.replaceChildren(...this.rows.map((r) => r.dom)); this.values();
  }
  show(g, v) { return g === "face" ? Math.round(v * 100) + "%" : Math.round(v) + "°"; }
  values() {
    this.bUndo.disabled = !this.undo.length; this.bRedo.disabled = !this.redo.length; if (!this.rows) return; const b = this.cur();
    if (this.iSoft) this.iSoft.value = this.state.blend;
    for (const r of this.rows) { r.inp.min = r.g === "face" && !(this.live() && b?.mode !== "replace") ? 0 : -r.max; const v = b?.[r.g][r.n] || 0; r.inp.value = v; r.out.textContent = this.show(r.g, v); }
  }
  selected() { // one line about the block at the white line
    const b = this.cur(), key = b ? JSON.stringify([b.name, b.start, b.end, b.mode, this.live()]) : "none" + this.live(); if (this.selKey === key) { if (b && document.activeElement !== this.iStr) { this.iStr.value = b.strength; this.oStr.textContent = Math.round(b.strength * 100) + "%"; } return; } this.selKey = key;
    if (!b) { this.sel.replaceChildren(el("span", { className: "dim", textContent: this.live() ? "This moment is unchanged. Click a face above to change it, or drag the head." : "Click a face above to add it at the white line, or drag the head." })); return; }
    let before; this.iStr = el("input", { type: "range", min: 0, max: 1.5, step: 0.05, value: b.strength, title: "Strength" }); this.oStr = el("span", { className: "time", textContent: Math.round(b.strength * 100) + "%" });
    this.iStr.oninput = () => { before ??= JSON.stringify(this.state.blocks); const c = this.cur(); if (!c) return; c.strength = +this.iStr.value; this.oStr.textContent = Math.round(c.strength * 100) + "%"; this.full(c); this.save(); this.paint(); }; this.iStr.onchange = () => { if (before) this.keepUndo(before); before = null; this.changed(); };
    const mode = el("select", { title: "Replace: only this face counts here. Add: it is put on top of the original expression.", onchange: () => this.edit(() => { this.cur().mode = mode.value; }) }, el("option", { value: "replace", textContent: "Replace original" }), el("option", { value: "add", textContent: "Add to original" })); mode.value = b.mode;
    this.sel.replaceChildren(el("b", { textContent: b.name }), el("span", { className: "time", textContent: `${b.start.toFixed(1)} to ${b.end.toFixed(1)} s` }), el("label", {}, "Strength", this.iStr, this.oStr), ...(this.live() ? [mode] : []), el("span", { className: "grow" }),
      btn("Whole clip", "Make this block as long as possible", () => this.edit(() => { const c = this.cur(), o = this.state.blocks.filter((x) => x !== c); c.start = Math.max(0, ...o.filter((x) => x.end <= c.start + 1e-6).map((x) => x.end)); c.end = Math.min(this.length(), ...o.filter((x) => x.start >= c.end - 1e-6).map((x) => x.start)); })), btn("Delete", "Delete this block", () => this.edit(() => { const c = this.cur(); this.state.blocks = this.state.blocks.filter((x) => x !== c); })));
  }

  // ---- timeline
  marks() {
    const L = this.length(), pc = (t) => clamp((100 * t) / L, 0, 100), now = this.cur(); this.state.playhead = clamp(this.state.playhead, 0, Math.max(0, L - 1 / this.fps()));
    const place = (d, a, b) => { d.style.left = pc(a) + "%"; d.style.width = pc(b) - pc(a) + "%"; return d; }, S = this.labels.filter((s) => s[0] < L), B = this.state.blocks.filter((b) => b.start < L);
    this.now = el("div", { className: "now" }); this.now.style.left = pc(this.state.playhead) + "%"; if (this.track.classList.contains("two") !== !!S.length) { this.track.classList.toggle("two", !!S.length); this.fields(); }
    this.track.replaceChildren(...S.map((s, i) => place(el("div", { className: "s", textContent: s[1] }), s[0], S[i + 1]?.[0] ?? L)), ...B.map((b) => { const d = place(el("div", { className: "b" + (b === now ? " on" : ""), textContent: b.name }), b.start, b.end); d.block = b; return d; }), ...(B.length ? [] : [el("div", { className: "empty", textContent: "No changes yet" })]), this.now);
    this.clock();
  }
  clock() { const t = this.state.playhead, c = this.cur(); this.time.textContent = `${t.toFixed(2)} / ${this.length().toFixed(1)} s`; this.where_.textContent = c ? "" : this.live() && this.info?.base ? "original, unchanged here" : ""; }
  seek(t) { const f = this.fps(), L = this.length(); this.state.playhead = clamp(Math.round(t * f) / f, 0, Math.max(0, L - 1 / f)); }
  timeline(e) {
    this.play(false); const b = e.target.block, L = this.length(), r = this.track.getBoundingClientRect(), sec = (x) => (x / r.width) * L, before = JSON.stringify(this.state.blocks), go = (x) => { this.seek(sec(x - r.left)); this.marks(); this.selected(); this.values(); this.paint(); };
    if (!b) { go(e.clientX); return dragging(this.track, e, (dx) => go(e.clientX + dx), () => this.save()); }
    const q = e.target.getBoundingClientRect(), wide = q.width > 24, part = wide && e.clientX < q.left + 9 ? "a" : wide && e.clientX > q.right - 9 ? "b" : "all", o = this.state.blocks.filter((x) => x !== b), { start, end } = b;
    const lo = Math.max(0, ...o.filter((x) => x.end <= start + 1e-6).map((x) => x.end)), hi = Math.min(L, ...o.filter((x) => x.start >= end - 1e-6).map((x) => x.start)), snap = (t) => { const f = this.fps(); return r3(Math.round(t * f) / f); }, min = Math.max(0.1, 2 / this.fps());
    dragging(this.track, e, (dx) => {
      const d = sec(dx); if (part === "a") b.start = clamp(snap(start + d), lo, end - min); else if (part === "b") b.end = clamp(snap(end + d), start + min, hi); else { const n = end - start; b.start = r3(clamp(snap(start + d), lo, hi - n)); b.end = r3(b.start + n); }
      if (!this.cur() || this.cur() !== b) this.seek((b.start + b.end) / 2); this.marks(); this.selected(); this.values(); this.paint();
    }, (moved) => { if (moved) { this.keepUndo(before); this.changed(); } else { go(e.clientX); this.save(); } });
  }
  play(on) {
    if (this.playing === on) return; this.playing = on; this.bPlay.textContent = on ? "Stop" : "Play"; this.bPlay.classList.toggle("on", on);
    if (!on) { this.seek(this.state.playhead); this.changed(); return; } let last = performance.now();
    const tick = (now) => { if (!this.playing) return; this.state.playhead = (this.state.playhead + (now - last) / 1000) % this.length(); last = now; this.now.style.left = (100 * this.state.playhead) / this.length() + "%"; this.clock(); this.render(true); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  // ---- drawing
  paint() { if (!this.waiting) { this.waiting = true; requestAnimationFrame(() => { this.waiting = false; if (!this.playing) this.render(false); }); } }
  original(t, base) { // always as it was filmed, whatever the result looks like
    const c = this.orig.getContext("2d"), v = this.view, w = this.orig.width, h = this.orig.height, im = this.show3d ? null : this.photo(t); c.clearRect(0, 0, w, h); if (!base) return;
    if (im && !(this.close && base.focal)) { const k = Math.min(w / im.naturalWidth, h / im.naturalHeight), x = im.naturalWidth * k, y = im.naturalHeight * k; c.drawImage(im, (w - x) / 2, (h - y) / 2, x, y); return; }
    v.camera(base.focal ? "Same as input" : "Head", ...(base.focal ? base.size : [768, 768]), base); v.pose(blank(), base); v.look(this.close);
    if (im) { const [l, a, r, b] = v.frameBox(); c.drawImage(im, l * w, a * h, (r - l) * w, (b - a) * h); } else { v.draw(this.val("style"), this.val("background")); c.drawImage(this.gl, 0, 0, w, h); }
  }
  render(playing) {
    const v = this.view; if (!v || !this.gl.width) return;
    const [W, H] = this.picture(), t = this.state.playhead, base = this.baseAt(t); let [p, keep] = this.at(t);
    if (playing && this.val("natural_movement") && !this.moving()) { const a = alive(t); p = mix(p, a.p, (x, y) => x + y); const c = Math.max(p.face.blink || 0, p.face.wink_left || 0, p.face.wink_right || 0, 0); p.face.blink = (p.face.blink || 0) + a.blink * Math.max(0, 1 - c); }
    this.b3d.hidden = !this.info?.pictures; if (!this.left.hidden) this.original(t, base); v.camera(this.framing(), W, H, base);
    v.pose(p, base, keep); v.look(this.close); v.draw(this.val("style"), this.val("background"));
    const c = this.over.getContext("2d"), w = this.over.width, h = this.over.height, k = this.dpr; c.clearRect(0, 0, w, h); this.spots = [];
    if (!this.close) { const [l, a, r, b] = v.frameBox(); c.fillStyle = "#2b2b31"; c.fillRect(0, 0, l * w, h); c.fillRect(r * w, 0, w, h); c.fillRect(0, 0, w, a * h); c.fillRect(0, b * h, w, h); }
    if (playing) { this.hint.textContent = ""; return; }
    const on = this.inside || this.drag;
    const dot = (id, kind, pt, r, ring) => {
      let [x, y] = v.project(pt); const hot = this.hot === id;
      if (id.startsWith("lid")) y += ((id.endsWith("up") ? -9 : 9) * k) / h; // beside the eye, so the pupil stays free
      if (kind === "tilt") y = Math.max(y, (46 * k) / h);
      this.spots.push({ id, kind, x: x * w, y: y * h }); if (!on) return;
      c.beginPath(); c.arc(x * w, y * h, (hot ? r + 2 : r) * k, 0, 7); c.lineWidth = 1.5 * k; c.strokeStyle = ring ? (hot ? "#fff" : "#ff8a3d") : "#0009"; if (!ring) { c.fillStyle = hot ? "#fff" : "#ff8a3d"; c.fill(); } c.stroke();
    };
    for (const n in v.info.handles) dot(n, "point", v.handle(n), 3.6);
    dot("eye2", "eye", v.eye(2), 6.5, true); dot("eye3", "eye", v.eye(3), 6.5, true); dot("tilt", "tilt", v.top(), 6, true);
    const id = this.hot, name = !id ? "" : id === "tilt" ? "Drag sideways to tilt the head" : id.startsWith("eye") ? "Drag to change where the eyes look" : id === "head" ? "" : `Drag to move the ${PART[id.split("_")[0]]}`;
    this.hint.textContent = this.drag ? "" : name || (on ? "Drag a dot to change the face, drag the head to turn it" : "");
  }

  // ---- dragging on the canvas
  where(e) { const r = this.over.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * this.over.width, ((e.clientY - r.top) / r.height) * this.over.height]; }
  pick(e) { const [x, y] = this.where(e); let best = null, d = 13 * this.dpr; for (const s of this.spots || []) { const q = Math.hypot(s.x - x, s.y - y) + (s.kind === "eye" ? 3 * this.dpr : 0); if (q < d) { d = q; best = s; } } return best; }
  hover(e) { if (this.drag || this.playing) return; const id = this.pick(e)?.id || null; if (id !== this.hot) { this.hot = id; this.over.style.cursor = id ? "pointer" : "grab"; this.paint(); } }
  grab(e) {
    if (e.button || !this.view) return; if (this.playing) { this.play(false); this.render(false); }
    const s = this.pick(e), id = s?.id || "head", v = this.view, before = JSON.stringify(this.state.blocks), w = this.over.width, h = this.over.height, scale = w / this.over.getBoundingClientRect().width, other = /_L(_|$)/.test(id) ? id.replace("_L", "_R") : id.replace("_R", "_L"); let k = null, start, reach, mm, force;
    const ready = () => { // the first real movement: take or make the block, and look at a moment where it counts fully
      k = this.block("My face", "add"); this.full(k); start = copy(k); force = Math.max(0.2, k.strength); const base = this.baseAt(this.state.playhead), [p, keep] = this.at(this.state.playhead);
      v.camera(this.framing(), ...this.picture(), base); v.pose(p, base, keep); v.look(this.close); reach = s?.kind === "point" ? v.reach(id) : null; mm = s?.kind === "eye" ? (v.zoom.k * v.cam.focal * 0.0125) / -v.eye(2)[2] : 1;
    };
    this.drag = true; this.hot = id; this.over.style.cursor = "grabbing";
    dragging(this.over, e, (px, py, ev) => {
      if (!k) ready(); const dx = (px * scale) / w / force, dy = (py * scale) / h / force;
      if (reach) {
        const [a, b] = reach, det = a[0] * b[1] - a[1] * b[0], max = id.startsWith("chin") ? 32 : id.startsWith("lid") ? 14 : 20, p = start.points[id] || [0, 0]; if (Math.abs(det) < 1e-9) return;
        const m = [(dx * b[1] - dy * b[0]) / det, (dy * a[0] - dx * a[1]) / det], set = (n, q) => (k.points[n] = q.map((z, i) => { const l = id.startsWith("lid") && !i ? 3 : max; return r3(clamp(z, -l, l)); }));
        set(id, [p[0] + m[0], p[1] + m[1]]); if (this.mirror && other !== id) { const o = start.points[other] || [0, 0]; set(other, [o[0] - m[0], o[1] + m[1]]); }
      } else {
        const put = (g, n, d, max) => (k[g][n] = +clamp((start[g][n] || 0) + d, -max, max).toFixed(2)), u = (px * scale) / this.dpr / force, q = (py * scale) / this.dpr / force; // css pixels
        if (s?.kind === "eye") { put("eyes", "side", ((dx * w) / mm) * 57, 35); put("eyes", "up", ((-dy * h) / mm) * 57, 25); }
        else if (s?.kind === "tilt" || ev.shiftKey) put("head", "tilt", u * 0.3, 45);
        else { put("head", "turn", u * 0.4, 75); put("head", "nod", -q * 0.32, 45); }
      }
      this.save(); this.values(); this.selected(); this.paint();
    }, () => { this.drag = false; this.over.style.cursor = "grab"; this.keepUndo(before); this.changed(); });
  }
}

app.registerExtension({
  name: "PixelEasel.GNMStudio",
  setup() {
    document.head.append(el("style", { textContent: css }));
    const api = window.comfyAPI?.api?.api, stop = () => { for (const n of Studio.all) if (n.busy) n.idle(); };
    // answers from ComfyUI's cache come so fast that node.onExecuted is skipped, so listen here too
    api?.addEventListener?.("executed", (e) => { const d = e.detail, id = String(d?.display_node ?? d?.node ?? ""), info = d?.output?.gnm?.[0]; if (info) for (const s of Studio.all) if (id === String(s.node.id) || id.endsWith(":" + s.node.id)) s.ran(info); });
    for (const e of ["execution_error", "execution_interrupted"]) api?.addEventListener?.(e, stop);
  },
  nodeCreated(node) {
    if (node.comfyClass !== "PixelEaselGNMStudio") return;
    const poses = node.widgets?.find((w) => w.name === "poses");
    if (poses) { poses.hidden = true; (poses.options ??= {}).hidden = true; poses.computeSize = () => [0, -4]; if (poses.element) poses.element.style.display = "none"; }
    const s = (node.gnmStudio = new Studio(node)); Studio.all.add(s);
    node.addDOMWidget("studio", "GNM_STUDIO", s.root, { serialize: false, hideOnZoom: false, getMinHeight: () => s.height(), getValue: () => "", setValue: () => {} });
    node.widgets.unshift(node.widgets.pop()); // the canvas comes first
    s.fields(true); s.tall = Math.max(node.computeSize()[1], 860); node.setSize([Math.max(node.size[0], 720), s.tall]);
    const configure = node.onConfigure; node.onConfigure = function () { const r = configure?.apply(this, arguments); s.restore(); return r; };
    const resized = node.onResize; node.onResize = function (z) { s.tall = z?.[1] ?? s.tall; return resized?.apply(this, arguments); };
    const executed = node.onExecuted; node.onExecuted = function (o) { executed?.apply(this, arguments); if (o?.gnm?.[0]) s.ran(o.gnm[0]); };
    const removed = node.onRemoved; node.onRemoved = function () { s.destroy(); Studio.all.delete(s); return removed?.apply(this, arguments); };
  },
});
Studio.all = new Set();
