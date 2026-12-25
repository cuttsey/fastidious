# scene-stage

**Job.** Parallax worlds, scroll-scrubbed film, 3D objects and shaders on one canvas and one scroll clock, in any combination, with shader changes between scenes. It is the engine for a page's showpiece.

| Field | Value |
|---|---|
| Beat intents | `depth`, `manipulate`, `reveal`, `hold` |
| Rung | 3 and 4 (scrubbed video, three.js and WebGL 2) |
| Role | `signature` |
| Cost band | High: 31 KB module (unminified) and three.js (about 180 KB compressed, shared), plus the scenes' own media |
| Licence | MIT, original to Fastidious. three.js is MIT and is not bundled |

## Layers

A chapter is a stack of layers, back to front. The head of `src/scene-stage.js` and the note above each function list every option.

| Layer | What it draws |
|---|---|
| `depth` | Pictures standing at real distances, with haze, sway and a moving camera; or one photograph with a depth map. `pin` keeps horizons level in any window. `keep` holds the subject on a phone |
| `film` | Footage tied to the scroll, whole or seen `through` a word or shape that the visitor flies into |
| `object` | A glTF model or code-built geometry, lit by softboxes, turned by scroll, by hand and by buttons. `refract` lets its glass bend the layers behind it |
| `shade` | Any fragment shader, given the time, the pointer, noise and the picture behind it |

Changes between chapters: `lens`, `tide`, `ink`, `rush`, `fade`.

`mountStage` returns `{ live, ready, go, turn, settled, destroy }`. Leave out `at` and `len`, and each chapter lasts as long as its section with the same `data-chapter`.

## Making media

- Film: `render-engineer/scripts/make_scrub.sh`. `media/make-sea.html` is a film drawn entirely in code.
- Planes: `media/night-light.js` paints eight with a canvas. Photographs cut into layers work the same way.

## Cost (measured)

The example's film is 2.1 MB on a desktop and 0.5 MB on a phone. Frame rate has **not** been measured on a real graphics card: the build machine draws in software. The stage lowers its own sharpness when frames run long. Test on a mid-range phone before shipping.

## Fallbacks

- **Reduced motion:** each chapter holds its `still` moment and fades to the next. No drift, grain or pointer movement.
- **No WebGL 2, or it is lost:** `stage-static` on `<html>`; the page shows a still for each chapter.
- **No JavaScript:** all the words are in the HTML.
- **Keyboard:** `turn()` gives buttons the same reach as dragging.
- **Touch:** upright swipes always scroll the page.

## Provenance

Written for Fastidious, December 2026. No outside code. The example's place is invented, and all its artwork is made by the scripts beside it.
