"""PixelEasel nodes for ComfyUI.

Every folder in packs/ is one pack. A pack that cannot load prints why and the others keep working.
"""
import importlib
import traceback

PACKS = ["gnm"]
NODE_CLASS_MAPPINGS, NODE_DISPLAY_NAME_MAPPINGS = {}, {}
WEB_DIRECTORY = "./web"

for _name in PACKS:
    try:
        _pack = importlib.import_module(f".packs.{_name}", __name__)
        NODE_CLASS_MAPPINGS.update(_pack.NODE_CLASS_MAPPINGS)
        NODE_DISPLAY_NAME_MAPPINGS.update(_pack.NODE_DISPLAY_NAME_MAPPINGS)
    except Exception:
        print(f"[PixelEasel] The pack '{_name}' could not start. The other packs still work. Reason:")
        traceback.print_exc()

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]
