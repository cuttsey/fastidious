# The immersive tier

Read by `detail-craft` only when its Stage C2 gate passes. Stage letters refer to `../SKILL.md`.

Some award-level sites go further: they behave less like pages and more like an experience you enter. Use this tier only when `narrative-architect`'s fit test passes, or when the site is a pitch, launch or campaign that people are invited to (not one they search for answers in). Every element below still has to perform the idea.

**Entry ritual.** A first screen that asks for one deliberate action drawn from the subject's world (a car's start button, a film's play, a key turned). It earns the user gesture browsers require before audio can play, sets expectations, and lets heavy assets load behind it. Rules: one action, labelled in words; a visible "skip" or "enter without sound" path; never a gate on a page people need for information; the gate itself must be quick to get past (under 2s of motion after the press).

**Sound as a system, not a soundtrack.** Design a small sound map and keep it consistent:
| Layer | Purpose | Level |
| --- | --- | --- |
| Entry sound | confirms the ritual (an engine catching, a projector starting) | full, once |
| Ambient bed | sets the world; loops seamlessly | about 10% volume |
| Transitions | marks a chapter or view change | short, quiet |
| UI ticks | confirms controls (arrows, tabs) | very short, quiet |
| Voice | real people speaking: testimony, a founder's note | full, user-started only |
Rules: no sound before a user gesture; a persistent, always-visible sound toggle that remembers the choice; voice is always user-started, with a transcript or the quote in text beside it; total audio under ~1.5 MB (compressed, not WAV); nothing essential is carried by sound alone.

**Cinematic video.** Treat video as footage, not decoration: full-bleed or framed in a brand-shaped panel, colour-graded to the palette, cut to a rhythm. Patterns: a hero loop under the title, a "watch the film" action that opens a proper player, a scroll-scrubbed clip (pre-encoded with frequent keyframes) for one signature moment, short UI-prototype clips that show a product working. Budget: hero loop ≤ 3 MB, each section clip ≤ 2 MB, a separate lighter mobile loop, `preload="metadata"` and posters everywhere, and play only when on screen.

**3D, honestly.** Decide which kind the idea needs:
1. *Filmed or rendered footage* of the object (cheapest, most cinematic; often what "3D" sites really use).
2. *Line or wireframe geometry on a canvas* that morphs with the story (one line → five orbits → a sphere), drawn in 2D or with light WebGL.
3. *A real-time model* (glTF with Draco or Meshopt compression, KTX2 textures, ≤ 5 MB total) only when the reader must turn, configure or explore the object. Hand this to `render-engineer`.
A real-time model must have a poster image fallback and a reduced-motion still, and it must not block the first screen.

**Hero 3D assets: choose the production route.** The high-resolution 3D product heroes on award sites are made in one of three ways. Pick by what the visitor does with the object:

| Route | What it is | Best when | Cost and limits |
| --- | --- | --- | --- |
| **A. Pre-rendered image sequence** | A 3D scene rendered offline (Blender, Cinema 4D, Octane) to 120–200 frames, played on a canvas by scroll position | The object should *perform* a transformation on scroll (tip back, spill, open, explode, assemble) with film-quality light, materials, liquids and hair | ~1280×720 WebP at 15–30 KB a frame (dark or plain grounds compress well): about 3–5 MB per sequence. No interaction beyond scrubbing. |
| **B. Light real-time 3D** | three.js with simple geometry (boxes, planes, extruded shapes) wrapped in crisp, high-resolution *label art*, lit simply | The visitor should *handle* the object: drag to spin, turn it over to read the back, pick variants, play with it | ~100 KB JS for the scene plus textures (each face ~560×880 or larger); total 2–4 MB. Quality comes from the artwork and lighting, not polygons. |
| **D. Procedural shader object** | One WebGL2 fragment shader that draws the object as signed distance functions (blob, lens, prism, gem), lit and refracting the page's own headline (drawn to a 2D canvas and passed in as a texture) | The subject is a *material, phenomenon or abstract quality* (light, glass, liquid, data, trust), and the object should respond to the pointer and morph between states on scroll | No asset files: one inline script of ~25 KB. Needs real shader skill; tune quality per device (pixel ratio 1.5 on touch, 2 on desktop). |
| **C. Full model (glTF)** | A modelled, textured asset (Draco or Meshopt geometry, KTX2 textures, HDR environment) | The object's real form matters and it must be configured or explored freely (a car, a device, furniture) | 3–10 MB; needs `render-engineer`; heavier on phones. |

Rules for every route:
- **The figure is the idea.** The hero object is a character from the subject's world doing something that states the promise (a figure on a giant Enter key whose bowl spills as you scroll: ideas escaping into reality; a claw machine holding the product: pick the one you want).
- **Design every face.** A turnable object needs a real back, sides and details (ingredients, barcode, small jokes). An empty back breaks the spell the moment someone spins it.
- **One guide object, many chapters.** A single hero object can stay with the reader through the page (pinned near the centre while sections pass around it), changing state per chapter: turning to show a new face, taking on each section's ground colour, passing behind giant type, multiplying into a stack when the story turns to scale. It gives a long page continuity and turns sections into scenes.
- **Mix routes per moment.** One site can use a light real-time model for the guide (a ~400 KB glTF) and a pre-rendered sequence for the one moment real-time can't do well (many objects, complex light). Choose the route per moment, not per site.
- **Refract the page, not a picture.** The most integrated 3D heroes bend the site's own typography through the object (route D), so 3D and layout read as one surface instead of a canvas pasted on top.
- **Let the object teach.** When the subject is technical, each scroll chapter can change one real property of the object (the material, the value, the state) with a live readout of the numbers in a corner, like an instrument. The motion is the explanation.
- **Layer type and object.** Set giant display type behind the object and supporting copy beside it, so the object reads as standing in front of the words. As the object moves, step the headline back (dim, blur or scale) to hand attention over.
- **Show the first frame instantly.** Render frame one as a normal image (or the poster) so the hero is complete before anything else loads; then load the sequence progressively (every eighth frame, then fill the gaps).
- **Respect the device:** cap the canvas pixel ratio at 2, draw with "cover" fitting, pause rendering when off screen, and use a shorter sequence or a single still on phones.
- **Static reading:** under reduced motion, show the most meaningful single frame (often the end state), not the first.
- **Make the interaction legible:** label it in plain words ("Scroll to flip the bag", "Drag to spin"), give it keyboard controls (arrows to move, Enter to act) and buttons with real names, and add a little idle motion (a gentle sway) so it reads as alive before anyone touches it.

**Moving between views.** Award sites make changes of view feel continuous:
- a camera move into an element (zoom through the start button into the hero);
- a stage that opens over the page, with previous and next to move between items without closing it;
- shared-element transitions (the thumbnail becomes the stage) using the View Transitions API (`document.startViewTransition`, `view-transition-name`) with a plain swap fallback;
- a floating dock navigation of chapters that appears after the opening, with the current chapter marked.
Every view is reachable by URL or keyboard, focus moves into the new view and back out, and Escape closes it.

**Explaining in layers.** Pair what the user sees with what happens underneath, each in its own colour from the brand's palette (for example, red for the customer's view, blue for the system's). It suits products and services with an invisible engine.

