---
name: detail-craft
description: The detail layer that separates a competent site from a premium one, learned from studied award-level sites. A catalogue of signature moments (scroll-built illustrations, pinned and horizontal scenes, preloaders, scrubbed reveals, depth layers, texture, masks, brand-shape systems, lazy video) plus the ambient details around them, and an immersive tier (entry rituals, sound systems, cinematic video, four routes to hero 3D (rendered sequences, light real-time, shader objects, full models), transitions between views), each tied to the site's idea, with recipes, budgets and fallbacks. Use after the sign system and brand tokens exist and before or during build, whenever a site risks reading as "basic", or when someone asks to make a site feel premium, crafted, award-level or worth £100k.
---

# Detail craft

A basic site and a £100k site often share the same layout. The difference is the detail layer: dozens of small, consistent decisions, plus one to three signature moments where the page does something only this subject could justify. The effects are not the value. **The value is that each effect acts out the site's idea.** The same scroll-built illustration is a gimmick on one site and the whole argument on another.

## The governing principle: the personality is the product

Every effect, gesture, line of copy and sound on a premium site is the personality made tangible. What people remember and pay for is not the technique but *who* the site feels like. So:

- **Name the personality before choosing any effect.** Three to five traits, each with what it permits and what it rules out (take them from `BRAND-SYSTEM.md`'s voice and `SIGN-SYSTEM.md`'s myth; if they're missing, stop and get them).
- **Every detail must sound like that personality,** including the ones nobody briefs: hover gestures, loaders, empty states, errors, the 404, the footer sign-off, alt text, the cookie notice, the email confirmation.
- **The swap test applies to behaviour, not just copy.** If a hover, transition or microcopy line could move unchanged to a competitor's site, it isn't personality yet.
- **Personality is not jokes.** A precise, evidence-led person has a personality too: it shows as rigour, exact figures and calm motion. Match the register, don't default to playful.
- **Technique serves personality, never the reverse.** Pick the cheapest technique that expresses the personality fully; spectacle without personality is a template with a bigger budget.

This skill holds what was learned from studying premium sites (see `references/exemplars.md`) and turns it into a method: choose signature moments from the idea, surround them with a consistent ambient layer, and prove every effect against budgets and fallbacks.

## Where it sits

- **Reads:** `FRAME.md`, `POSITIONING.md`, `SIGN-SYSTEM.md` (above all its myth and motion meanings), `BRAND-SYSTEM.md` (motion vocabulary, colour, shape), `BEAT-MAP.md` or `INTERACTION-BASELINE.md`.
- **Writes:** `DETAIL-PLAN.md`: the signature moments, the ambient layer, budgets and fallbacks; and, when the build is done, `DESIGN-RATIONALE-DETAILS.md`: the six-register rationale for every detail (Stage F).
- **Works with:** `interaction-minimum-designer` (conventional builds: this adds the layer above its floor), `motion-choreographer` and `gsap-scrolltrigger` (implementation of pinned and scrubbed moments), `render-engineer` (only for true 3D or scrubbed video), `emil-design-eng` (micro-interaction polish), `accessibility-performance-auditor` (final gate).
- Upstream files outrank this one. If `SIGN-SYSTEM.md` says stillness carries the meaning, a signature moment must still honour that (a slow, heavy move, not a flourish).

## The eight lessons

1. **One idea, performed.** Every signature moment is the site's idea made physical. A lab that builds products shows a structure being built, stage by stage, as you scroll. A film series opens with a loading screen, title card and credits, then plays as a horizontal reel. Test: describe the moment without the subject's name. If it fits any site, it's decoration.
2. **A world, not a theme.** Premium sites commit to a material world (papyrus and carved wood, a film reel, a social feed) and render every surface in it: backgrounds, dividers, icons, illustrations, loaders. Half-commitment reads as template.
3. **Texture breaks the screen's flatness.** Film grain, paper fibre, contour lines and wood grain sit on fixed or full-bleed layers at very low contrast. Flat colour reads as digital and cheap; a little texture reads as made.
4. **Edges are designed.** Sections don't just stack. They tear (masked paper edges), cut (polygon corners), fade (mask gradients) or change the whole field colour. Look at every transition between sections.
5. **One shape, everywhere.** A brand shape (a cut corner, a hexagon crop) repeats across buttons, image crops, cards and badges. Repetition makes it a signature instead of an accident.
6. **Depth without 3D.** Most "3D" on these sites is layered illustration, isometric drawing, lighting rays and parallax between foreground UI cards and background. True WebGL is the exception and must earn its cost.
7. **The interface speaks the story's units.** Premium sites give the UI itself a role in the world (a *diegetic* device: part of the story, not commentary on it). A scroll indicator becomes the distance to an asteroid, a progress bar becomes the brand's racing stripe, a loader counts in the subject's own measure. The reader feels the idea through a control they'd otherwise ignore.
8. **Pacing has rests.** Signature moments are separated by calm, readable sections. A site that is all spectacle is as forgettable as one that is all template.

## Stage C0: the version-one baseline (always, from the first build)

Three details ship in **version 1 of every site**, designed in `DETAIL-PLAN.md` before any build and never deferred to a polish pass. Each comes from the subject's world, and each gets its six-register entry in Stage F.

1. **A custom cursor.** A tool from the subject's world, not a generic dot-and-ring (a banknote checker's loupe for finance, a pen nib for an author, a viewfinder for a photographer).
   - A precise dot that tracks exactly, plus a follower that eases behind it, critically damped (no overshoot unless the personality is playful).
   - **Labels that say what a click will do** ("Check", "Read case", "Email", "Download"), and states that remember (e.g. "Checked").
   - `mix-blend-mode: difference` on the dot and follower (white, placed directly on `<body>` with no stacking wrapper) so it reads on every ground; state classes live on `<html>`.
   - Only when `(hover: hover) and (pointer: fine)`; touch, pens and script failure keep the native cursor. No lag under reduced motion. Never hide the pointer entirely, even over a hero object (step the follower aside, keep the dot).
2. **A custom scrollbar.** The brand's tokens on the scrollbar, in both themes: a thumb in ink (or the accent) on a paper track, a hover or active state in the accent, rounded to the brand's radius.
   - `scrollbar-color` and `scrollbar-width` for Firefox; `::-webkit-scrollbar`, `-thumb`, `-track` for Blink and WebKit.
   - At least 10px wide on desktop (thin enough to be quiet, wide enough to grab); leave phones and overlay scrollbars to the system.
   - Under `forced-colors: active`, defer to system colours. Never hide the scrollbar.
3. **Hover effects as a brand gesture.** One gesture from the subject's world (a marker swipe, a ledger rule, a brush, a stamp) for every interactive surface: buttons, nav, inline links, cards.
   - On work or product tiles, the hover **reveals new content** (a second image, a detail) rather than only lifting or scaling.
   - Arrows and CTAs get their own small move in the same voice.
   - Expressive in, fast out; identical on `:focus-visible`; gated behind `(hover: hover)`; a reduced-motion fallback (cross-fade or instant state).

A version 1 without all three is not finished.

## Stage A: find the moments in the idea

From `SIGN-SYSTEM.md`'s myth and `FRAME.md`'s frame, list what the subject *does*, *makes* or *proves*. For each, ask which device performs it:

| If the idea is about… | the moment could be… |
| --- | --- |
| building, process, stages | a structure assembling layer by layer on scroll (scrubbed, reversible) |
| time, history, a career | a timeline that draws itself; a ruler or tick track that moves with scroll |
| proof, evidence, verification | a claim that resolves from blur to sharp; a figure whose receipt unfolds; a counter that never animates (proof shouldn't perform) |
| volume, community, reach | a dense wall of real clips or faces that keeps moving |
| film, story, character | a preloader, title card, credits, a horizontal reel, chapter cards |
| transformation, before and after | a pinned scene that scrubs from one state to the other |
| place, material | the material as the ground (texture, light, grain), and one view that opens to full screen |
| services, a process, a journey | one line that draws itself down the page as you scroll, winding through each stop (a service, a phase), with the stop's label, a small icon and a note pinned where the line passes |
| the people behind it | the founders as illustrated characters in the hero (carrying the name, with their pets), whose style shifts as you scroll (collage to line drawing) so the page moves from "show" to "explain" |
| money, business case, outcomes | the product object at the centre with the exact figures arranged around it ("in exact figures"), each with its qualifier; options as stacked cards with identical metric sets |

Choose **one showpiece** and one or two signature moments in the same world. More big scenes dilute them; small responses never do, and every one deserves the same care. Write each as: *"On this page, [the subject's own thing] becomes [the device]."* Apply the competitor test: if a direct competitor could use the same sentence, keep looking.

### Diegetic devices and the stakes arc

Two patterns that need no 3D and almost no budget, and often beat it:

- **A diegetic meter.** Find the quantity the subject's story is measured in (distance, time left, altitude, depth, temperature, money saved, risk) and bind it to scroll progress. Show it small and persistent in the navigation from the first screen, so it quietly changes while people read, then enlarge it into the climax scene. Rules: the number must be true to the world (real or the fiction's own facts); it moves monotonically with scroll; it uses tabular figures so it doesn't jitter; it has a text equivalent and doesn't announce every change to screen readers.
- **The stakes arc.** Order the page like a story rather than a brochure: calm proof and action first (so people who only want to act can act), rising tension through the middle (premise, manifesto, testimony), a single pinned climax near the end where the meter reaches its limit, then a deliberate silence (an empty field of the world's colour) before the resolution (the series title, the next work, the sign-up). The climax earns the call to action that follows it.
- **A manifesto with a turn.** A short run of very large lines in which the last line changes colour or weight, marking the turn (for example: two lines in white, the third in the accent).
- **Proof in the hero.** Put the strongest independent evidence in a strip along the bottom of the first screen (rankings, ratings, "for fans of"), in small labelled pairs. Premium sites don't save proof for a testimonials section.

## Stage B: specify each signature moment

For each moment, record in `DETAIL-PLAN.md`:

- **Meaning:** which sign or claim it performs (cite `SIGN-SYSTEM.md`).
- **Trigger:** load, scroll scrub (tied to progress, reversible), scroll enter (plays once), hover or pointer, or time.
- **Mechanics:** pin length (in viewport heights), what moves, which properties (transform, opacity, clip-path, mask-position only), easing from `BRAND-SYSTEM.md`.
- **Assets:** layered SVG or PNG, video, shader. Who makes them (`asset-director` if needed).
- **Static reading:** the single frame shown under `prefers-reduced-motion`, without JavaScript and on low-power devices. It must still carry the meaning: usually the finished state, not the first frame.
- **Phone version:** its own composition, usually shorter pins or none, with the end state shown.
- **Budget:** see Stage D.

## Stage C: the ambient layer

These are small details applied consistently across the whole site. Pick those that fit the world; each needs a reason.

- **Texture overlay:** a fixed, pointer-events-none grain or fibre layer (2–6% opacity, `mix-blend-mode: multiply` on light, `screen` on dark). Cheapest: a tiled noise PNG or SVG `feTurbulence` rendered once; avoid per-frame canvas noise unless the world needs it.
- **Section transitions:** torn or cut edges via `mask-image` (an SVG edge) or `clip-path: polygon()`; full-field colour changes at section boundaries; never a hairline.
- **Text reveals:** blur-to-sharp (`filter: blur(8px)` → 0 with opacity) for statements, line-by-line rise for headlines, colour fill on scroll for a single manifesto line. One method per text role, used everywhere.
- **Brand shape:** one `clip-path` polygon (cut corner, chamfer, hex) applied to buttons, image crops, tags and the nav action.
- **Navigation:** a fixed bar that stays minimal; a scroll progress indicator for long or horizontal pages; a menu that opens as a designed full-screen moment, not a dropdown.
- **Preloader:** only when the page genuinely loads heavy assets. Honest progress (real asset loading), brand mark, under ~2s typical; it must never block content longer than the load does.
- **Framed images fill their frame, on the focal point (always):**
  - **Plan A:** cover the tile (`object-fit: cover`) and position the crop on the picture's focal point (faces, hands, the action, the mark), with `object-position` set per image (for example `style="--focus: 50% 12%"`). Run `scripts/focus.py <image> --ratio 4:3 --preview crop.jpg` for a suggestion, then **look at the crop and decide**. The script finds detail; a designer decides what matters.
  - **Plan B, only when Plan A isn't viable:** the crop would cut text a reader needs (posters, covers, notices, templates), the whole object must show (products, documents), it's a transparent cut-out, or less than about 45% of the picture would remain and the crop no longer tells the story. Then fit the image and let `assets/matte.js` paint the frame in the picture's own edge colour. Cut-outs stay on the designed ground.
  - **Never** put a fixed white or brand-colour box behind an opaque picture.
- **Media behaviour:** muted, looping, `playsinline` video that plays only when on screen (IntersectionObserver) with `preload="metadata"` and a poster; images that subtly scale or drift; captions written like credits.
- **Hover as a brand gesture:** choose one gesture from the brand's world (a brush stroke, a stamp, a scan line, a fold) and make it the hover language for every interactive surface: buttons, nav links, cards. On cards, the gesture reveals a *second image* (the work in use, a detail, the result), so hovering rewards curiosity with new content, not just movement. Make the in-motion expressive and the out-motion fast.
- **Card entrance as an aperture:** work cards enter by opening from a small rounded window (clip-path inset to full, corners squaring off) while the card inside settles from a slight overscale and alternating 3D tilt to flat. It reads as the work being unveiled, not slid in.
- **Micro-interactions:** hover states that move (arrow nudge, underline draw, image scale inside a fixed frame), press feedback, focus rings in the brand colour.
- **Voice as a detail layer:** personality lives in microcopy as much as in visuals. Give every seam a line in the brand's voice: section labels, the link to more work ("We could keep going, but there's a whole page for that"), FAQ questions people actually think ("Can you start yesterday?"), the footer sign-off ("Okay, that's enough website"). Keep it to one consistent register, and keep the factual parts plain.
- **Marginalia stickers:** small tilted pills (a few degrees, in the accent colour) used as asides: notes on a headline, adjectives beside a paragraph, captions on the route of a line. They pop in with a slight overshoot as the reader reaches them. One shape, one size, used everywhere: they become a brand device.
- **Reading fill:** for one statement paragraph, scrub each character's colour from pale to full ink as the reader scrolls, with a short band of accent colour at the leading edge, so the text reads like it's being highlighted in time with the reader. Use it once per page.
- **Iconography and motifs (use the `iconography` skill):** run its need test before drawing any icon. Words first, conventions with labels, encoded marks for comparison, and two or three motifs from the subject's sign inventory, all drawn in the brand's stroke and grid, audited and specimened.
- **Icons inside words:** replace a space or letter in a display heading with a tiny icon of the thing (a palette in "Art direction", a box in "Packaging design"). Use sparingly, only where the icon is instantly readable.
- **Shopfront details:** small real-world facts in the chrome (opening hours, local time, city, "currently booking for March") make a studio feel like a place you could walk into.
- **Type roles that carry voice:** give each face one job and keep it. A bold display face for brand moments, a neutral text face, and, where the subject is a contract, terms or evidence, a typewriter or mono face for the "document" voice (honest figures, terms, labels). The face signals the register before the words are read.
- **Stacked option cards:** comparable options (formats, plans, tiers) as full-height cards that pin and stack over each other on scroll, numbered as a set (01/03), each with the same metric set in the same order.
- **Typographic events:** one oversized display moment (name, title) that bleeds or scales; vertical or rotated type for names and labels; a second display face only if the world demands it.
- **Smooth scroll:** Lenis or similar only when scrubbed scenes need it; never on text-heavy reading pages; always disabled under reduced motion.

## Stage C2: the immersive tier (audio, cinema, 3D, views)

Only when `narrative-architect`'s fit test passes, or the site is a pitch, launch or campaign that people are invited to. Then read `references/immersive-tier.md`: entry rituals, a sound system, cinematic video, four routes to a hero in 3D, and moving between views. One small sound or 3D object inside a signature moment needs only its own section of that file.

## Stage D: budgets and fallbacks

A £100k site that stutters on a mid-range phone is worth less than a still one.

- **Animate only** transform, opacity, clip-path and mask-position. No layout properties, no animated `filter` on large areas except short blur reveals on text.
- **Frame budget:** scrubbed scenes hold 60fps on a 2021 mid-range Android; test it, don't assume.
- **Weight:** hero media ≤ 300 KB above the fold; lazy-load everything below; video ≤ 2 MB per loop, with a poster; total JS for effects ≤ 120 KB gzipped unless 3D is justified.
- **3D gate:** use true WebGL or three.js only when layered illustration, CSS 3D transforms, footage or pre-rendered frames can't carry the idea (`render-engineer` decides).
- **Immersive tier total:** first view interactive within 3s on 4G; total page weight under ~25 MB even for a campaign site (studied award sites have shipped ~78 MB, which is a cost, not a target); audio ≤ 1.5 MB; models ≤ 5 MB.
- **Reduced motion:** every moment has its static reading; smooth scroll and parallax are off; pinned scenes become stacked, finished states.
- **No JavaScript:** content is visible; nothing waits on a script to appear.
- **Keyboard and screen reader:** pinned and horizontal scenes keep reading order; decorative layers are `aria-hidden`; the preloader never traps focus.
- **Mobile:** each moment has a phone composition; horizontal scroll becomes vertical unless it's the core idea.

## Stage E: the detail audit

Before sign-off, walk the site and score each row 0 (absent), 1 (present but generic), 2 (present and of this world):

| Area | What to check |
| --- | --- |
| Personality | Could you name the personality from the site alone, and does every row below express it? (Score this first; a 0 here fails the audit.) |
| Idea | Do the signature moments perform the idea, and pass the competitor test? |
| World | Do all surfaces belong to one material world? |
| Taste (taste-lessons.md) | One colour temperature with a tinted dark? One face shouting, one accent word at most? Three devices or fewer, used everywhere? Every colour pairing passes contrast? |
| Texture | Is there a deliberate surface quality, not flat default colour? |
| Edges | Are section transitions designed? |
| Shape | Does one brand shape recur across components? |
| Type | Is there one unforgettable typographic event? |
| Motion grammar | Do all moves share one easing and duration vocabulary? |
| Media | Is video lazy, muted, looping and captioned; are images treated consistently? |
| Interaction | Does every control move on hover, press and focus, using one gesture from the brand's world? Do work cards reveal something new on hover? |
| Cursor (v1) | Is there a custom cursor from the subject's world, with action labels, visible on every ground, native on touch and on failure? |
| Scrollbar (v1) | Is the scrollbar styled in the brand's tokens in both themes, in both engines, at a usable width, with forced-colours respected? |
| Pacing | Are there rests between signature moments, and does the page build to one climax? |
| Diegetic UI | Does at least one interface element (progress, loader, cursor, counter) speak in the subject's own units? |
| Voice | Does every seam (labels, transitions, FAQ, footer) carry a line in the brand's voice, with the facts kept plain? |
| Sound (if used) | Is there a gesture-started sound map, a persistent toggle and text for every voice? |
| Views (if used) | Do view changes feel continuous, and are they reachable by URL, keyboard and Escape? |
| Fallbacks | Do reduced motion, no-JS and phone each carry the meaning? |
| Performance | Do scenes hold 60fps and meet the weight budget? |

Score only the rows that apply. A site scoring below two-thirds of its possible total is not premium yet; fix the lowest rows first. A site with idea or fallbacks at 0 fails regardless of total. Passing this audit starts `fastidious/references/enhance-loop.md`; it does not end the work.

## Stage F: the detail rationale (required)

Every finished design ships with a rationale for **every detail**, written with `references/rationale-template.md`, in six registers plus three tags:

1. **Personality:** what the choice is (with exact values) and how it presents the product's personality. For motion, name the feeling it creates in the viewer (the joy of an overshoot, the confidence of an expo-out, the gravity of a slow, small move) and why that feeling belongs to this subject.
2. **Behavioural science and persuasion architecture:** why it works as a business asset (attention, trust, memory, action), the principle behind it, and the strength of the evidence.
3. **Routes deprioritised:** the alternatives considered and why each ranked lower on the way to the best possible product, with the condition that would bring each back.
4. **Proof:** a falsifiable hypothesis, the metric it moves, the instrument that would test it, and the result that would make us change it.
5. **Inclusion:** who it works for and who it fails (reduced motion, keyboard and screen reader, low-end devices, contrast, cognitive load, language), and the fallback that keeps the meaning.
6. **Craft and cost:** how it's built, what it weighs and costs at runtime, its dependencies, and who can maintain it.

Tags: **Meaning** (how insider, curious and sceptic read it), **Journey** (where it sits in the arc), **Ethics** (honest-persuasion check), and **Source** (what it draws on).

Signature moments get every register in full; small details answer registers 4–6 in a line each, but none are skipped. Close with a summary, a measurement plan (rolling the register-4 hypotheses into the few tests that matter, feeding the studio's Learn phase), an inclusion summary and a cost summary.

Write it as `DESIGN-RATIONALE-DETAILS.md` in the project, grouped by layer (concept, composition, motion, interaction, sound, words, fallbacks), and publish it as a page when it's for others. Do this at the end of every design or build without being asked. A design without its rationale is not finished.

## Recipes

Tested code is in `references/recipes.md`. Read only the one you need: scroll-built illustration (layers assembling); horizontal reel; blur-to-sharp statement; torn or cut section edge; grain overlay; reading fill with a leading edge; brush-stroke hover reveal (two coats); aperture card entrance; a line that draws through the stops; diegetic scroll meter; scroll-scrubbed image sequence (route A); turnable product (route B); shader object refracting the headline (route D), in outline; custom cursor (labelled, difference-blended); custom scrollbar; marker-swipe hover (buttons, nav); lazy video; scroll progress bar.

## Anti-patterns

- Effects chosen from a showreel, not from the idea.
- Every section animated the same way, or every section a different trick.
- A preloader with fake progress, or one longer than the load.
- Counters that count up to prove a number.
- Parallax on text people need to read.
- Smooth scroll on a reading page.
- WebGL for something an SVG stack could do.
- A signature moment with no static reading.
- Texture so strong it lowers text contrast below AA.
- Sound that starts without a gesture, or has no toggle; voice with no text.
- Shipping tens of megabytes of video because the footage is beautiful.
- Calling footage "3D" in a plan, then budgeting for a real-time model nobody needs.
- Shipping version 1 with the system cursor, the default scrollbar or default hovers (Stage C0 is not optional).
- Hover effects that only scale or lift a card (the category default) when a brand gesture could reveal new content.
- Lorem ipsum, "Learn more" and "Get in touch" at the seams where a line in the brand's voice belongs.
- A progress bar, loader or counter in generic units when the subject has its own measure.
- A beautiful 3D hero that says nothing about the subject (a generic floating blob, a stock render).
- A turnable object with a blank back, or an image sequence with no poster frame.

## References

- `references/recipes.md`: tested code for the moments and details. Open one recipe at a time.
- `references/immersive-tier.md`: sound, cinema, 3D and views, for builds that pass the Stage C2 gate.
- `references/exemplars.md`: annotated observations of the studied sites (what each does, how, and what to borrow or reject).
- `references/taste-lessons.md`: generalised taste principles (palette as one temperature, type roles, three repeated devices, qualified proof, layout varies but the system doesn't), each with how it fails.
- `references/rationale-template.md`: the six-register rationale template and tags, the motion-and-feeling table, persuasion principles with evidence levels, the ethics line, proof instruments, the inclusion checklist, craft-and-cost fields, and the criteria for ranking routes.
