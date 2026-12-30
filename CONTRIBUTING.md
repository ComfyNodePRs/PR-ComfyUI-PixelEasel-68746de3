# Contributing

Bug reports and ideas are welcome, please open an issue.

**How the code is organised**

- `packs/<name>/` is one pack with its own nodes. Add the name to `PACKS` in `__init__.py`. If a pack can't start, the others still work.
- `web/<name>/` holds the browser part, `web/docs/<NodeName>.md` the help page of a node.
- `packs/gnm`: `model` (the head), `controls` (expressions), `motion` (blocks and time), `script` (words), `capture` (reading faces), `render` (pictures and maps), `nodes` (what ComfyUI sees).

**Tests**

```
pip install numpy torch
python tests/test_gnm.py                       # without the model
python tests/test_gnm.py path/to/gnm_head.npz  # also tests the head
```

**Please**

- Add new inputs of a node at the end, so saved workflows keep working.
- Only add code and data with a license that fits Apache 2.0, and name it in `THIRD_PARTY_LICENSES.md`. No GPL code.
