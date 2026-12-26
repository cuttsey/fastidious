# Production routes

Each style option names one route. The route decides what the cast can do (turn, open, explain itself, animate), what it costs and what has to be installed. Choose the route for what the cast must do on the page, not for the look alone.

Routes marked **crew** are installed at a pinned commit by `scripts/crew_stack.py` (see `fastidious/CREW.md`). Routes marked **optional** are not installed by Fastidious. If the person chooses one, they install it themselves from its author's repository, and you record the commit they used in `CAST.md`.

| Route | Makes | Choose it when | Needs | Source and licence |
| --- | --- | --- | --- | --- |
| **A. Drawn vector, with Rive for states** | An SVG character or object, with a Rive state machine for idle, hover and job poses | A character in an interface, with states to show, at small sizes and at speed | Hand-drawn or scripted SVG; the Rive editor and its MIT web runtime for states | In-house, drawn in the same hand as `iconography` |
| **B. Generated character sheet** | A painted, photographic or illustrated character, consistent across scenes | The cast appears in a series of pictures or films | `fastidious-motion` or the Higgsfield connector; the prompt core from `CAST.md` | In-house via `asset-director` and `world-bible` |
| **C. Blender model** | A realistic object or figure: stills, a turntable, an image sequence for scroll, a GLB for the web | The object must look real, turn, or be filmed | Blender, headless | In-house via `blender-build` |
| **D. Clear-case 3D gadget** | A small gadget as a live 3D object in one HTML file, in a clear plastic case, that comes apart | The hero object is a device and seeing inside it is the point | three.js from jsDelivr; no keys | Crew: `see-through` by Maria Showalter, MIT |
| **E. Explained cutaway** | An interactive, step-through 3D or 2D explainer of how the object works, checked against a running model, with optional offline voice | The hero object is a mechanism and the page's job is to explain it | Node.js 24 or later, Chrome or Chromium | Crew: `visualize` by Aaryan, MIT |
| **F. Pixel sprite stack** | A fake-3D pixel-art object that turns, from four flat views | The chosen style really is pixel art (a game, a retro register) | Node.js 22.20 or later, Python 3 | Optional: [sprite-stacking](https://github.com/danielwh2/sprite-stacking) by Daniel White, MIT |
| **G. Image to 3D** | A textured 3D model from one drawing, or from front, side and back views | A drawn character must become a 3D one without remodelling it | A local graphics card for Pixal3D or TRELLIS.2, or the paid Tripo service | Optional: [just-add-z](https://github.com/lurkar/just-add-z) by lurkar, MIT |

## What each route cannot do

- **A** cannot look photographic. Keep it to the register it suits.
- **B** drifts. Use it only with the model sheet as an image reference and the series critic after every batch.
- **C** is slow to iterate. Fix the model sheet first and model once.
- **D** has one look by design, the clear case. Choose it only when that look signifies something in `SIGN-SYSTEM.md`, and keep real brands and logos off the object, as its author asks.
- **E** makes an explainer page with its own interface. Embed it as one beat. Run `mobile-auditor` on it, because the interface can crowd a phone screen.
- **F** is pixel art only.
- **G** gives a mesh that still needs checking in Blender before it goes on a page.

## Considered and not used

- **Claude Shorts** (fahniazz/claude-shorts-skills, MIT): code-rendered vertical cartoon shorts, with 2D figures in a 3D world. The technique is sound, but its look was developed by studying one creator's channel, and its figures read as a single recognisable house style. That breaks working rule 6 and the swap test. It also renders with Remotion, which needs a paid company licence once a company has more than three people. Make films through `showreel-director` instead.
- **Scrolltide AI Studio** (scrolltide/ai-studio-skill): the skill is MIT, but its library builds and the assets they download are under a separate, non-permissive licence, so the package cannot be pinned. It also brings its own house style.
