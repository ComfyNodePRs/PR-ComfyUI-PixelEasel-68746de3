# GNM Render

Draws a **motion** from GNM Studio again, and makes maps for other models.

Outputs: `frames`, `video`, `depth`, `normal`, `mask`, `face_parts`, `landmarks`. Only the ones you connect are made.

- **Auto** in *framing* and *size* follows GNM Studio.
- **behind:** a picture or video frames that you want behind the head.
- **longest_side:** lower it if you run out of memory.
