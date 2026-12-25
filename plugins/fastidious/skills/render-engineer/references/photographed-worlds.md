# Photographed worlds: generated pictures as depth and film

Scenery drawn by a script looks like clip art. When the subject is a real place, material or thing, build the scene from photographs: the client's own first, otherwise generated. This is the method behind `parts/scene-stage/example.html`.

## Before you spend

1. See which image and video generators are connected, what they charge and what balance is left. Tell the person the likely total and get a yes before the first paid call. Never use up the last of a balance.
2. If nothing is connected, say so plainly and ask for photographs or a generator. Script-drawn scenery is a stand-in, never the finish.
3. Check that this machine can download from the generator's host.

As a guide from December 2026: the example took three trial pictures, five edits and mattes and one six-second film at 1080p, for about US$1.40.

## 1. One master picture

- Take the palette from the subject at a particular place, season and hour, and name four or five colours by their source ("thrift pink, lichen yellow, sea-glass green, pearl"). State what to avoid: orange and teal grading, navy and gold, purple dusk.
- Brief it like a photographer: camera height, near thing, middle thing, far thing, light, and the height of the horizon as a per cent. Ask for a large calm area where the headline goes.
- Try the same brief on two models at the largest size, 3840 pixels wide or more. Choose at full size, by its worst detail.

## 2. Cut it into layers

Ask an editing model for changes to the master, "framing exactly as it is, pixel for pixel":

1. **The back plate:** near and middle things removed, sea or ground continued.
2. **The middle plate:** only the near things removed.
3. **A matte for each cut:** "pure white over X, pure black over everything else". Then `scripts/cut_layers.sh` cuts the original picture, so visible pixels stay at full quality. Give `shore` when land meets water.
4. **One extra near thing,** out of focus, on a transparent ground. It gives the biggest feeling of depth for the least work.

Look at every cut on a loud flat colour before using it, then lay them all together: it should match the master.

## 3. Set it in `depth()`

Give all cuts the same `width`, `pin` and `cover: true`, so the opening view is the picture itself and depth appears on moving. Then bring it alive: `water` below the horizon, `breeze` on plants, `pulse` on a lamp.

## 4. A 3D object that belongs

Pass the same photograph to `object({ around })`, so metal and glass reflect the real scene. Add softboxes, and black cards beside the camera: on a bright day metal needs something dark to reflect. Real brass is pale (`#cfae6c`), never orange.

## 5. Film

Make a still that matches the master's light and colours, and animate it: one unbroken slow shot, camera moving forward, no cuts. Ask for 1080p without sound. Generated clips drift in colour, so compare the first and last frames and grade the difference out. Encode with `make_scrub.sh`, giving the subject's position so phones get a sharp upright crop.

## 6. Products: film, inside view and colours

`examples/kestle-tern` in the Fastidious repository shows all of these on one website.

1. **One design picture first.** Generate the product alone, whole, on a plain ground. Every later picture is an edit of it, so the product stays the same.
2. **A shot that never ends.** For a car, runner or boat, make a tracking still, then a film with that still as both first and last frame. The subject holds its place while the world moves. The ends stiffen, so cut them off with `scripts/loop_film.py`. Tie `playbackRate` to something people can hold.
3. **Opening it up.** Ask for the same picture with the covers removed, "same place, size and camera, a real finished machine". Then make a film from the closed picture to the open one, and tie it to the scroll. Finish on the still, at full size.
4. **A parts map from the photograph.** Ask for a flat colour map of the open picture, one named colour a part, and run `scripts/part_masks.py`. Each part can then be pointed at, lit on its own outline and zoomed into. Give the same parts as a row of buttons, for keyboards and thumbs. Write about what the part does for the person, with two or three facts. Lines, grids and labels turn a website into a blueprint: leave them out.
5. **Every colour from one photograph.** `scripts/repaint.py` keeps the real reflections and costs nothing. Carry the choice through to the form and the footer.

Fetch a scrubbed film whole (`fetch`, then an object URL). Some servers do not allow jumping about in a file, and the film then stands still.

As a guide, the car site took nine pictures and three films at 2560 pixels, for about US$3.

## 7. Colour of the page

Take the text, ground and controls from the picture too: the darkest natural tone for words, one flower or signal colour for the single loud moment. Check words against the picture behind them at both widths.

Record prompts, models and costs in `assets/MANIFEST.md`. Say on the page, or in the credits, when a place or person is invented.
