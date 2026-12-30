"""Quick checks without ComfyUI:  python tests/test_gnm.py path/to/gnm_head.npz"""
import sys
import types
from pathlib import Path

import numpy as np
import torch

pack = types.ModuleType("gnm")
pack.__path__ = [str(Path(__file__).resolve().parents[1] / "packs" / "gnm")]
sys.modules["gnm"] = pack
from gnm import capture, controls, model, motion, render, script  # noqa: E402


def test_script():
    k, missed = script.parse("0s neutral, looks left\n1s surprised\n2.5s big smile, winks left", 4)
    assert not missed and k[0]["eyes"]["side"] < 0
    assert any(x["face"].get("wink_left") for x in k) and max(x["face"].get("smile", 0) for x in k) > 1
    assert script.parse("dancing", 4)[1] == ["dancing"] and script.parse("", 4) == ([], [])
    k, _ = script.parse("smile; then sad", 4)
    assert k[0]["t"] == 0 and k[-1]["t"] >= 2
    for bad in ("{", '{"keys": 3}', "[]", "null"):
        assert motion.read_edit(bad)[0] == []


def test_keys():
    k = [motion.clean_key({"t": 1, "head": {"turn": 10}})]
    assert motion.pose_at(k, 0)["head"]["turn"] == 0 and motion.pose_at(k, .5)["head"]["turn"] == 5 and motion.pose_at(k, 9)["head"]["turn"] == 10


def test_blocks():
    e = motion.read_edit('{"blocks":[{"start":1,"end":2,"face":{"smile":1},"mode":"replace"},{"start":2,"end":3,"face":{"kiss":1}}],"playhead":1.5}', 4)
    w = lambda t: motion.weights(e[0], t, 4, e[2])
    assert w(.8) == [0, 0] and w(1.5) == [1, 0] and w(2.5) == [0, 1] and w(3.2) == [0, 0]     # nothing changes outside
    assert abs(sum(w(2.05)) - 1) < 1e-9 and 0 < w(2.05)[0] < .5                               # touching blocks blend
    whole = motion.read_edit('{"blocks":[{"start":0,"end":4,"face":{"smile":1}}]}', 4)[0]
    assert motion.weights(whole, 0, 4) == [1] and motion.weights(whole, 3.99, 4) == [1]
    old = motion.read_edit('{"v":1,"keys":[{"t":0,"face":{}},{"t":2,"face":{"smile":1}}]}', 4)[0]
    assert [(b["start"], b["end"]) for b in old] == [(0, 1), (1, 4)]


def test_head(path):
    h = model.load(path)
    c = controls.Controls(h)
    r = render.Renderer(h)
    T = 12
    e = torch.tensor(np.stack([c.vector({"smile": i / T}, {"chin": [0, -i]}) for i in range(T)]))
    R = np.tile(np.eye(3, dtype=np.float32), (T, 4, 1, 1))
    R[:, 1] = model.angles_to_matrix(np.linspace(-20, 20, T), np.zeros(T), np.zeros(T))
    move = torch.tensor(-np.array(model.FACE_CENTRE) - [0, 0, 1.0], dtype=torch.float32).expand(T, 3)
    v = h.pose(*h.shape(), e, torch.tensor(R), move)
    f = r.frame(v[0], 900, (160, 160), 320, 320)
    assert .1 < float(f["alpha"].mean()) < .9 and all(torch.isfinite(x.float()).all() for x in f.values())
    ix = np.random.default_rng(0).choice(np.flatnonzero(h.groups["hockey_mask"]), 700, False)
    P = torch.stack([160 - 900 * v[:, ix, 0] / v[:, ix, 2], 160 + 900 * v[:, ix, 1] / v[:, ix, 2]], -1).numpy()
    with torch.inference_mode():                    # like ComfyUI
        m = capture.fit(h, ix, P, np.full(P.shape[:2], .5, np.float32), np.ones(T, bool), (320, 320))
    yaw = lambda R: np.degrees(np.arctan2(R[:, 1, 0, 2], R[:, 1, 2, 2]))
    assert m.extra["error_px"] < 1.5 and np.abs(yaw(m.rotations) - yaw(R)).mean() < 3, (m.extra, yaw(m.rotations))


if __name__ == "__main__":
    test_script()
    test_keys()
    test_blocks()
    if len(sys.argv) > 1:
        test_head(sys.argv[1])
    else:
        print("(give the path of gnm_head.npz to test the head too)")
    print("All good.")
