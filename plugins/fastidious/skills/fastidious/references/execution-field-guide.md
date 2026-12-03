# Execution field guide

How the benchmark works are built: 3D, scroll, motion, controls and interaction, with the settings measured. Gathered on 2 December 2026 from nine works across seven studios, opened in Chrome, used by hand (scrolled, hovered, clicked through) and probed with a script that read the loaded assets, the libraries in the shipped code, every element's transition timing and easing, the scroll triggers, the canvases and the reduced-motion rules. Libraries were found by signature in the shipped code, so a renamed or private build may be missed. Use this with `great-websites.md`: that file says what to aim for, this one says how it is done.

## The rendering ladder, as the studios use it

The works climb only as high as the idea needs. Most of what looks like 3D or WebGL is not.

| Rung | What it is | Used for | Seen in |
|------|------------|----------|---------|
| 1 | DOM and CSS | Pixel dissolves, textures, sticky chapters, mode switches | Kalkbrenner's dissolve is 25 columns of DOM cells (B-005); Sanity's dither is a 6px SVG tile (B-438); Parallel's machine view is a markdown page (B-122) |
| 1b | Small canvases, hand-written loops | Pixel icons and animated texture at every scale | Sanity: 44 canvases, each at 2x its CSS size, no library (B-438) |
| 1c | Rive | Crisp, interactive vector diagrams of the product | Sui: one .riv file per capability, animating as each card arrives (B-004) |
| 2 | GSAP and ScrollTrigger | Reveals, scrubbed parallax, sequences | Sui: 38 triggers, 0 GSAP pins, 6 scrubbed (B-004); Kalkbrenner, Ink Games, Parallel, Granola |
| 3 | Video | Atmosphere, pre-rendered 3D, faces in product mocks | Meteoric's meteor is a 1080x1080 mp4 loop (B-256); Granola's call tiles are 512px clips (B-329); Sui and Parallel loop background films |
| 4 | Real-time 3D | Only where the visitor acts on the 3D | Home Truths (B-188), Club Vie (B-156), Ink Games' props (B-290) |

**Rule taken:** if the visitor does not act on the 3D, render it offline as video (rung 3). Real-time 3D earns its cost only when the visitor turns it, picks things in it or drives it.

## Motion: one house curve

Every well-made site in the sample runs on one dominant curve and two or three durations. You can feel it as a consistent hand.

| Work | House curve | Duration | Share |
|------|-------------|----------|-------|
| Kalkbrenner (B-005) | cubic-bezier(0.625, 0.05, 0, 1) | 0.3s | 378 elements |
| Parallel (B-122) | cubic-bezier(0.6, 0, 0.2, 1) | 0.4s | 366 elements |
| Ink Games (B-290) | cubic-bezier(0.175, 0.885, 0.32, 1.275), overshoot | 0.5s | 79 elements |
| Ink Games, reveals | cubic-bezier(0.2, 0.715, 0.205, 0.99) | 0.8s | 51 elements |
| Sui, big reveals (B-004) | cubic-bezier(0.51, 0, 0.08, 1) | | 27 elements |
| Sanity, Granola, Meteoric | cubic-bezier(0.4, 0, 0.2, 1) | 0.15 to 0.3s | most UI |

- **Fast-out, long-settle in-out curves** (Kalkbrenner, Parallel, Sui) read as premium and composed.
- **An overshoot (back-out) curve** reads as playful. Only Ink Games, a games brand, uses one.
- **The plain Material curve** is the quiet default for product-led sites.

**Rule taken:** choose one house curve to match the brand's personality, one duration for UI (0.15 to 0.4s) and one for reveals (0.8 to 1.2s), and use nothing else without a reason.

## Scroll

- **Smooth scrolling.** Lenis sits under GSAP on Ink Games, Sui and Kalkbrenner. The sites built on Next.js (Parallel, Granola, Sanity) use native scroll. Lenis must never be added to a rung 3b scroll film; see `render-engineer`.
- **Structure from CSS, motion from GSAP.** Sui pins nothing with GSAP. Its sticky sections are `position: sticky`, and GSAP only scrubs what moves inside them. Granola's chapter index is sticky CSS too. This is cheaper and more robust than GSAP pin spacing.
- **Most triggers fire once.** On Sui, 23 of 29 triggers simply play as a section arrives; only 6 are tied to the scrollbar. Scrubbing is reserved for things that should track the scroll: parallax, sequences and progress.
- **Scrub settings.** `scrub: true` locks motion to the scrollbar, for sequences and progress. `scrub: 0.3` to `0.8` adds a short catch-up lag that smooths parallax (Kalkbrenner's media use 0.3; one Sui block uses 0.8).
- **Chapter devices seen:**
  - Panels with rounded corners that slide over the next coloured chapter (Ink Games).
  - A photo that dissolves into DOM pixel blocks in a random stagger (Kalkbrenner).
  - A dotted spine with a travelling square marker and cards alternating either side (Sui).
  - A single scrubbed sequence over 2,450px (Sui).
  - Headings revealed line by line through masks (Ink Games).
  - Images that straighten from an angle as they arrive (Ink Games).
  - Auto and draggable marquees (Kalkbrenner).

## 3D craft

- **Compress everything.** Club Vie ships Draco-compressed geometry and KTX2 GPU textures (B-156).
- **Separate desktop and mobile models.** Home Truths loads `home-desktop.glb`, which implies a lighter mobile model (B-188).
- **Light with one small HDRI.** Home Truths uses a single 1k environment map (`lebombo_1k.hdr`) with soft shadows. It loads three images in total: the textures are baked into the model.
- **Many small models beat one big scene** when objects need to act alone. Ink Games loads fifteen separate props (coin, trophy, zeppelin, dice and more) that each float and turn towards the pointer (B-290).
- **Cap the pixel ratio.** Ink Games' canvas renders at about 2.25x; Home Truths at the device ratio. A cap near 2 keeps quality without wasting GPU.
- **Hide the load behind a choice or a film.** While its model loads, Home Truths asks "A house or an apartment?" in giant words. During loading the main thread was too busy to take a screenshot. Club Vie plays splash and login videos behind its gate.
- **Let the camera tell the story.** Home Truths flies in from straight overhead to an isometric view, then into each room as it is chosen.
- **Hotspots are pulsing rings with a centre dot.** Clicking one opens a frosted-glass panel (backdrop blur over the live scene) with one question, then one insight, with Back and Next.
- **Respond to the pointer.** Rotating props slightly towards the cursor makes 3D feel alive with no scroll at all.

## Controls

- **Sound is off by default, with a toggle always in view,** fixed in a corner. Seen in Home Truths, Kalkbrenner ("Sound OFF" beside "Now playing"), Club Vie (Mute) and Phantom's own case pages.
- **Make the sound specific.** Home Truths has a short clip per object type (coffee, fridge, fabric, laundry and so on). Club Vie uses howler.js.
- **Keep state across pages.** Kalkbrenner uses Barba.js page transitions, so the player and sound setting survive navigation.
- **Mode switches state their mode.** Parallel's Human and Machine are two buttons, each with a 6px status dot. AI Compass has one depth switch, foundational or advanced.
- **Choices can be the typography:** the selected option solid, the other ghosted (Home Truths).
- **Wayfinding inside an experience:** a round Home back button beside the room name set large; a fixed time-of-day marker (sun icon, "MORNING") as the day progresses (Home Truths).
- **A gate can be the ticket.** Club Vie's first interaction is connecting Spotify or Apple Music to get on the guest list (B-156).
- **Make demos type themselves.** Parallel and Granola type queries live in their product mocks.

## Access and performance: where Fastidious must beat the benchmark

Reduced-motion rules found in each site's CSS:

| Site | Rules |
|------|-------|
| Parallel | 18 |
| Sanity | 11 |
| Granola | 9 |
| Meteoric | 3 |
| Sui | 1, plus a JavaScript check |
| Kalkbrenner | JavaScript check only |
| Home Truths | JavaScript check only |
| Ink Games | 0 |

Home Truths blocked the main thread for several seconds while its model loaded, and Ink Games' 3D hero ignores reduced motion in its CSS. The craft is the bar; the care is not always there. Fastidious keeps its own gates (`accessibility-performance-auditor`): every effect has a reduced-motion state and a mobile state, and the main thread stays responsive while assets load.

## Defaults Fastidious takes from this

1. Climb the rendering ladder only as far as the idea needs. Pre-render 3D that is only watched.
2. One house curve, one UI duration and one reveal duration, recorded as tokens.
3. Sticky CSS for structure; GSAP for motion inside it. Scrub only what should track the scroll; everything else plays once on arrival.
4. For real-time 3D: compressed assets (Draco, KTX2), one model per device class, one small HDRI, a pixel-ratio cap near 2, and a question or film to cover the load.
5. Sound off by default, with a visible toggle that persists across pages.
6. Vector diagrams that move: Rive. Textures at every scale: a tiny SVG tile or small canvases, not WebGL.
7. Exceed the benchmark on reduced motion and on load responsiveness.

## Limits

- Desktop only: the window could not be resized to phone width in this session, so mobile behaviour is still to be checked.
- Club Vie was seen up to its gate; entering needs the visitor's own Spotify or Apple account.
- The Vitra Panton site has been retired and now redirects to vitra.com.
- Phantom's AI Compass has no live link on its case page.

## Teardowns

### B-188 Home Truths (Phantom): hometruths.lombardodier.ft.com
- Stack: three.js (raw, no R3F detected), Web Audio, a raycaster for picking objects, GLSL; JS checks prefers-reduced-motion; View Transitions API present. Next.js build (51 JS files).
- 3D assets: one model, home-desktop.glb (a separate desktop file implies a lighter mobile model), lit by a single small HDRI (lebombo_1k.hdr, 1k) for image-based lighting, plus soft shadows. No textures loaded as separate images (3 images total): everything is baked into the one model.
- Sound: one short mp3 per hotspot category (coffee, fridge, fabric, clothes, furniture, laundry, soap, travel). Audio is off by default behind a "Sound" toggle fixed bottom right.
- Flow: blurred photographic poster with a serif title and one "Begin" pill > the poster sharpens and asks a question as giant words ("A HOUSE" solid / "AN APARTMENT" ghosted outline) with a Continue pill > camera flies in from straight overhead, tilting to an isometric three-quarter view > "GOOD MORNING!" with one instruction > pulsing ring hotspot (white ring, inner dot) on the first object.
- Each hotspot: camera eases into the room (room name set large in serif, bottom left, with a round Home back button) > a frosted-glass panel (backdrop blur over the live 3D) asks one question with 2 to 3 answers > an Insight panel gives one fact with Back / Next pills. Time of day is a fixed vertical indicator top right (sun icon, "MORNING"), so light changes as the day advances.
- Canvas rendered at device pixel ratio (1670x833 for a 1670x834 viewport here); the main thread is busy for several seconds while the model loads (the page would not even screenshot): the poster and the house-type question cover that load.
- Lessons: choices before the scene loads hide the download; one model plus one 1k HDRI keeps it light; the camera does the storytelling (overhead to isometric to room); UI never covers the scene fully, it frosts it.

### B-156 Doja Cat: Club Vie (Phantom): vie.dojacat.com
- Stack: React Three Fiber (three.js), Draco-compressed geometry and KTX2 textures (GPU-compressed), howler.js for audio, a raycaster for clicking objects in the scene.
- Entry is a gate, and a promise: black screen, the condensed CLUB wordmark with "Vie" scrawled across it in red script, "Connect your music to get on the guestlist", then Connect with Spotify / Apple Music (or email). Listening data decides the queue. A looping splash-screen.mp4 and login-video.mp4 play while the 3D loads behind the gate. A Mute control is always available.
- Lesson: an account connection can be the first interaction if it is framed as the ticket into the world; video covers the heavy WebGL load; compressed formats (Draco, KTX2) are the norm for a full club scene.
- Not entered: the gate needs the visitor's own Spotify or Apple account.

### B-290 Ink Games (ToyFight): inkgames.com
- Stack: Next.js, three.js r174 on one full-screen canvas (rendered at about 2.25x device pixels: 3330x1856), GSAP with ScrollTrigger bundled, Lenis smooth scroll (html.lenis).
- 3D assets: fifteen small, separate GLB props (coin, trophy, zeppelin, bunny, card-light, card-dark, fuel tank, gem, ticket, plane, dice, half-stack, book, cactus character, "build"), each loaded and placed independently around the headline. Many small models, not one big scene: each can enter, float and react on its own.
- Pointer: every prop turns slightly towards the cursor (coins and the robot rotate as the pointer crosses the screen): a cheap way to make 3D feel alive without scroll.
- CSS motion vocabulary: 0.5s with an overshooting back-out curve cubic-bezier(0.175, 0.885, 0.32, 1.275) on 79 elements (buttons, cards: a game-like bounce), 0.8s with a soft expo-out cubic-bezier(0.2, 0.715, 0.205, 0.99) on 51 elements (reveals), 0.3s for small states. Two named curves cover almost everything.
- Scroll: chapters are rounded-corner panels that slide over the next coloured chapter (the dark panel lifts away to reveal violet); headings split into lines with SplitText-style wrappers; a long horizontal text track offset by -6720px for a marquee; game stills sit at angles and straighten as they arrive.
- Studio film is one looping mp4, not a heavy player.
- No prefers-reduced-motion rules found in its CSS.

### B-004 Sui (Holographik): sui.io
- Stack: Webflow, GSAP 3.15 with ScrollTrigger and SplitText, Lenis smooth scroll, Rive for the product illustrations (.riv files per capability: Data Storage, Data Security, Identity Management, Liquidity Management, Verifiable Off-Chain, Asset and Service), Lottie for small icons, autoplaying muted looping inline videos (preload metadata) for the light streaks. JS checks reduced motion; one reduced-motion CSS rule.
- ScrollTrigger census: 38 triggers, none pinned by GSAP; 6 scrubbed, 23 simple play-on-enter. Pinning is done with CSS position: sticky ("sticky_overlap") and GSAP only scrubs what happens inside: cheaper and more robust than pin-spacing.
- One "seqtrigger" scrubbed from top top to bottom bottom over 2,450px drives a sequence; one block uses scrub: 0.8 (a 0.8s catch-up lag that smooths the motion) while the rest use scrub: true (locked to the scrollbar).
- "The stack autonomous systems run on": a dotted vertical spine down the centre with a small square marker that travels as you scroll; numbered cards (mono "01 Policy-enforced execution", "02 Persistent data") alternate left and right of the spine; each card holds a Rive isometric line drawing with blue accents that animates as it arrives, and a footer naming the layer (Sui, Walrus) joined by a hairline tree connector.
- CSS curves: plain ease for most UI at 0.3s; a paired curve set cubic-bezier(0.25, 0.46, 0.45, 0.94) / cubic-bezier(0.215, 0.61, 0.355, 1) (easeOutQuad / easeOutCubic) for nav; cubic-bezier(0.51, 0, 0.08, 1) (a strong expo in-out) for big reveals.
- Lesson: Rive is the right tool for crisp, interactive, vector product diagrams (tiny files, state machines, no video blur); video for atmosphere; sticky CSS for structure, GSAP for the motion inside it.

### B-005 Paul Kalkbrenner (Holographik): paulkalkbrenner.net
- Stack: Webflow, GSAP with ScrollTrigger, SplitText and Flip, Lenis, Barba.js for page transitions without reloads (so the "Now playing" bar and sound state survive navigation). JS checks reduced motion. No WebGL, no video, no 3D: all DOM.
- One signature curve: cubic-bezier(0.625, 0.05, 0, 1) at 0.3s on 378 elements (a fast-out, long-settle expo in-out). One curve everywhere is why the site feels of a piece.
- The pixel transition is DOM, not a shader: a "pixelated-scroll-transition" panel of 25 columns (about 67px wide each) filled with square cells; cells switch on in a randomised stagger as the section scrolls, so the photo above appears to dissolve into blocks. Two panels (top and bottom of the photo). Cheap, crisp at any DPR, and easy to theme.
- Other scroll work: media scrubbed for parallax inside their frames (scrub: true on "media-inner", scrub: 0.3 on "media" for a little lag); an auto marquee plus a draggable marquee for streaming platforms; an overlay counter section.
- Hero: the name set huge with an inline photo slot between the words; a fixed "Now playing" readout with an equaliser glyph and a "Sound OFF" toggle at the bottom.

### B-438 Sanity (Bleed): sanity.io
- Stack: no animation library at all. Custom requestAnimationFrame loops draw the pixel animations on 44 small canvases, each sized at 2x its CSS box for crispness (a 96x37 CSS canvas is 192x74 pixels): button corners, icon glyphs, section bands (960x36, 960x192) and a hero field (1665x884). Many tiny canvases rather than one big WebGL scene.
- The dither texture is CSS: a 6x6px SVG data-URI tile ("bg-dots-hex-dense-sm") repeated as a background behind headlines and in stat cells. Practically free to render and infinitely reusable.
- Timing: Material's standard curve cubic-bezier(0.4, 0, 0.2, 1) at 0.15s for UI (74 elements); 1s linear for ambient loops. 11 prefers-reduced-motion rules in the CSS: the pixel animations stop for those who ask.
- Lesson: a signature texture can be a 6px SVG tile plus a few tiny canvases; no WebGL needed. Size canvases to the device pixel ratio.

### B-122 Parallel (Bakken & Bæck): parallel.ai
- Stack: Next.js, GSAP with ScrollTrigger, one shader canvas (GLSL) rendered at about 2.2x for the hero field, a compressed looping background video (autoplay, muted, loop, playsinline, preload metadata), typewriter demos where agent queries type themselves.
- The Human / Machine switch is real infrastructure, not a trick: the page declares a markdown alternate (link to parallel.ai/.md) and the switch (two buttons with data-switch-mode="human" / "machine", each with a 6px status dot) swaps the view to that markdown at /ai. The site is literally readable by agents.
- One curve: cubic-bezier(0.6, 0, 0.2, 1) at 0.4s on 366 elements; 0.15s for micro states. 18 prefers-reduced-motion rules.
- Lesson: a signature can be a product feature exposed honestly (a markdown version for agents), and one global curve plus one duration gives a whole site a consistent hand.

### B-329 Granola (Ragged Edge): granola.ai
- Stack: Next.js, GSAP with ScrollTrigger; CSS sticky (2 sticky elements) for the left chapter index beside scrolling demos.
- The video-call tiles inside the product mock are real faces from tiny 512px clips (sean-call-512.mp4, rob-call-512.mp4) drawn into 512x288 canvases displayed at 100 to 146px: believable, alive, and almost weightless. No stock screenshots of calls.
- Timing: Material standard curve cubic-bezier(0.4, 0, 0.2, 1) at 0.15s and 0.3s (96 elements); 9 reduced-motion rules.
- Texture: paper grain and scribbled letterforms are images, not shaders (16 images in total on load).
- Lesson: product demos feel alive with very small video assets inside the mock, rather than one big hero film.

### B-256 Meteoric (HOW+HOW): meteoric.energy
- The glowing 3D meteor is not real-time 3D: it is a pre-rendered 1080x1080 mp4 loop (Meteoric_LogoAnimation_Icon_Loader.mp4), autoplay, muted, loop, playsinline, on a warm background so the square edge disappears. The whole site ships one JS bundle.
- Timing: Material standard curve cubic-bezier(0.4, 0, 0.2, 1) at 0.15 to 0.2s; 3 reduced-motion rules.
- Lesson: when the 3D object does not need to respond to the visitor, render it offline and loop it as video. It looks as rich as WebGL at a fraction of the cost and risk.

### B-293 Vitra Panton 100 (Analogue)
- The campaign site (panton.vitra.com) now redirects to vitra.com: the vote has ended and the chair is on sale. Campaign sites are temporary by design; the case study is now the record. Lesson: plan the after-life (archive state, redirect, case film) of a campaign build.
