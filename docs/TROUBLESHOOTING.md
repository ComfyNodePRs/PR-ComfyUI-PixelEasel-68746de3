# Troubleshooting

**The nodes are not there.**
Look for `[PixelEasel]` in the ComfyUI window, the reason stands next to it. Check that the folder is `custom_nodes/ComfyUI-PixelEasel` with `__init__.py` directly inside, then restart.

**`No module named 'ai_edge_litert'`, or photos and videos are not read.**
The requirement went into another Python. Install it again with ComfyUI's own Python, see [INSTALL.md](INSTALL.md).

**`No matching distribution found for ai-edge-litert`.**
Your Python is older than 3.11, or it is an Intel Mac. The rest of the pack still works.

**The 3D head does not download.**
Download it by hand: [INSTALL.md, part 4](INSTALL.md#4-the-models).

**After an update the node looks strange or a button is missing.**
Refresh the browser with Ctrl+F5.

**"No face found", or the head jumps.**
The face must be clearly visible, one person, not too small. Choose a better part with the blue bar. If the head shakes, raise *Calmer movement* under *More settings*.

**The expression looks broken.**
The block is probably set to *Add to original*, so two faces fight for the same muscles. Use *Replace original* for a different emotion.

**A small movement is missing, like a wink.**
Raise *Original strength*, or put a block on that moment.

**Out of memory.**
Read a shorter part, use fewer frames per second, or a smaller *Longest side*. In GNM Render, connect only the maps you need.

**The head does not fit the picture of my video model.**
Use *Same as input* with *Shape: Same as input*. Then the head is exactly where the person is.

**The nodes carry the name of another pack.**
Some node packs change the labels of all other nodes. It is only the label, the nodes work.

Still stuck? Open an issue with your ComfyUI version, your Python version and the text from the ComfyUI window.
