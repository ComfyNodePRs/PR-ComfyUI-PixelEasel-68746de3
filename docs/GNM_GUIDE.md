# GNM guide

[GNM Studio](#gnm-studio) · [Script](#script) · [GNM Render](#gnm-render-video--maps) · [Save and load](#gnm-save-motion--gnm-load-motion) · [With a video model](#use-the-head-with-a-video-model)

## GNM Studio

Add **GNM Studio**. You can start right away, all inputs are optional.

The node reads from top to bottom.

![GNM Studio](images/gnm_studio.jpg)

### 1 Input

| You connect | What happens |
|---|---|
| nothing | You make the performance yourself |
| photo | Copies the face and its expression |
| video | Copies the face and the whole performance |
| photo and video | You choose: **Video**, **Photo**, or **Photo's face + video's acting** |
| motion | Continues with motion from another GNM node |

For a video, choose the part you want: drag the blue bar, or type *Start at* and *Length*. *Frames/s* reads fewer frames, which is faster. Then press **Read video**. Only this node runs, not your whole workflow.

![The video's acting on the photo's face](images/photo_face.jpg)

*Photo's face + video's acting: the shape of the head comes from the photo, the acting from the video.*

### 2 Edit

**ORIGINAL** is your photo or video. **RESULT** is exactly what comes out of the node. *Zoom in* helps while you work and does not change the result. *Show as 3D head* shows how the original was read, without your changes.

1. Click the timeline to pick a moment.
2. Click a face (Happy, Angry, Surprised ...). It becomes an orange **block**.
3. Drag the block to move it, drag its edges to make it longer or shorter. **Before and after the block nothing changes.** *Whole clip* stretches it over everything.

For each block you can set the *strength* and choose:

- **Replace original**: only this face counts, the original expression is ignored here.
- **Add to original**: your change is put on top of what the person already does.

![Shape the face by hand](images/by_hand.jpg)

You can also work directly on the head: drag a **dot** (eyebrow, eyelid, lip, jaw), drag the **head** to turn it, the **ring on the forehead** to tilt it, the **ring on an eye** to change where it looks. This makes a block too.

- **Fine tune**: sliders for every part of the face, the head and the eyes. *Soft change* sets how gently one expression turns into the next.
- **Script**: write the acting, see below.
- **Undo** and **Redo** work for everything on this page.

![Fine tune](images/fine_tune.jpg)

### 3 Result

| Choice | What you get |
|---|---|
| **Same as input** | The head exactly where the person is in your photo or video, in the same shape |
| **Full head** | The whole head, large and centred, in any shape |
| **Face** / **Shoulders** | The same, closer or wider |

*Shape* is the ratio (same as input, 1:1, 9:16, 16:9 ...), *Longest side* the size in pixels. **More settings** has the colours, the background, how strong the original performance is and how it is read.

Need both, for example a full head and the same shape as the input? Connect `motion` to **GNM Render** and choose the second one there. On *Auto* it follows GNM Studio.

### Script

![Script](images/script.jpg)

One line per moment, in plain English:

```
0s neutral, looks left
1s surprised, brows up
2.2s big smile, turns right slightly
3.2s winks left
```

- Without times, the lines are spread over the video.
- *slightly* and *very* change the strength.
- Every line is a complete pose. What you don't repeat goes back to neutral.
- Words it knows: happy, laughs, surprised, sad, angry, scared, disgusted, doubtful, sleepy, smile, soft smile, open mouth, shouts, kiss, frowns, shows teeth, blows, tongue out, wide eyes, squints, eyes closed, blinks, winks left / right, brows up / down, worried, wrinkles nose, turns / tilts / looks left / right, looks up / down, head up / down, nods, shakes head, holds.
- The script shows up in purple on the timeline. Words it doesn't know are listed under the canvas.

Left and right always mean the left and right side of the picture.

Have only a loose idea? **GNM Script Helper** turns it into a prompt for any LLM node. Connect the LLM's answer to `script`.

Order: photo or video first, then the script, then your blocks.

### Outputs

`image` (the moment at the white line), `video`, `frames`, `motion`.

## GNM Render (video + maps)

![Maps](images/maps.jpg)

Connect `motion`. Gives the head as frames and video, plus **depth, normal, mask, face_parts and landmarks**. Only connected outputs are made. Connect your original video's frames to `behind` to see the head on top of them.

## GNM Save Motion / GNM Load Motion

Keep a performance (`output/gnm`) and put it on another face later: connect **GNM Load Motion** to `motion` of GNM Studio, and a photo to `image`.

## Use the head with a video model

1. In GNM Studio choose **Same as input**, so the head stands where the person stands.
2. Save the video, or connect it directly.
3. Give the head video and one photo of the person to a model that takes a video as reference. The examples on the front page were made with MiniMax H3. That model is not part of this pack.
4. If the model wants a text, describe the muscles, not the emotion: "his lips push forward into a tight round pucker" instead of "he is in love".
