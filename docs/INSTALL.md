# Install

You need:

- ComfyUI with **Python 3.11 or newer**. The version is in the first lines of the ComfyUI window when it starts.
- Windows, Linux, or a Mac with an Apple chip. The part that reads faces, `ai-edge-litert`, is not made for older Intel Macs.
- About 90 MB for the models. *Accurate* face reading needs 1.6 GB more.

A graphics card is not required, but it is much faster.

## 1. Get the files

**With git**

```
cd ComfyUI/custom_nodes
git clone https://github.com/pixel-easel/ComfyUI-PixelEasel
```

**Without git:** press **Code → Download ZIP** on GitHub and unpack it into `ComfyUI/custom_nodes`. The folder must be `custom_nodes/ComfyUI-PixelEasel`, with `__init__.py` directly inside it. Rename it if it ends with `-main`.

## 2. Install the requirement

There is only one: `ai-edge-litert`. It reads faces from photos and video. Use the Python that ComfyUI uses.

**Windows portable:** open a terminal in the folder with `run_nvidia_gpu.bat`

```
python_embeded\python.exe -m pip install -r ComfyUI\custom_nodes\ComfyUI-PixelEasel\requirements.txt
```

**Your own venv:** activate it first, then

```
cd ComfyUI/custom_nodes/ComfyUI-PixelEasel
pip install -r requirements.txt
```

**ComfyUI desktop app:** open its terminal (**View → Terminal**), go to the folder of this pack, then

```
pip install -r requirements.txt
```

Without this step you can still make a performance by hand or with a script. Only photos and video don't work.

## 3. Restart ComfyUI

Refresh the browser too. Double-click the canvas and type **GNM Studio**.

## 4. The models

They download by themselves into `ComfyUI/models/gnm`:

| File | When | Size | Link |
|---|---|---|---|
| `gnm_head_v4.npz` | when you press the button in the node | 54 MB | [download](https://huggingface.co/google/gnm-v4/resolve/main/v4_0/gnm_head.npz) |
| `glr_head_small/model.tflite` | first photo or video | 33 MB | [download](https://huggingface.co/google/glr-v4/resolve/main/v4_0/tflite/glr_head_small/model.tflite) |
| `glr_head_small/metadata.json` | first photo or video | small | [download](https://huggingface.co/google/glr-v4/resolve/main/v4_0/tflite/glr_head_small/metadata.json) |
| `glr_head_large/model.tflite` | only with *Accurate* | 1.6 GB | [download](https://huggingface.co/google/glr-v4/resolve/main/v4_0/tflite/glr_head_large/model.tflite) |
| `glr_head_large/metadata.json` | only with *Accurate* | small | [download](https://huggingface.co/google/glr-v4/resolve/main/v4_0/tflite/glr_head_large/metadata.json) |

No internet on that computer? Download them elsewhere and save them with exactly these names. Note that `gnm_head.npz` must be renamed to `gnm_head_v4.npz`.

## Update

```
cd ComfyUI/custom_nodes/ComfyUI-PixelEasel
git pull
```

Restart ComfyUI and refresh the browser with Ctrl+F5.

## Remove

Delete `custom_nodes/ComfyUI-PixelEasel` and `models/gnm`.
