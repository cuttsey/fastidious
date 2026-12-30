# Changelog

All notable changes to this repository. Versions follow [Semantic Versioning](https://semver.org/).

## Fastidious 1.10.0: 2026-12-29

### Added

- `fastidious/references/every-stage.md`: all 36 stages of a one-page job with the skill that owns each, and `scripts/stages.py`, which writes them into `STAGES.md` and fails while any has no result. "Not needed" must give a reason about the work, never about time or tokens.
- `fastidious/references/give-back.md`: the last step of every route. Recipes, references, wanted parts, new tells and one lesson carry forward, and `kin.py` keeps the next page from looking like this one.
- `fastidious/scripts/outcomes.py`: a hand-over asks one to three questions only the world can answer, and a later job asks the person what happened. What held is offered first next time; what did not is changed or retired.
- A brand book now sends each gap back to the skill that owns the decision, a Blender render goes through the world bible's series critic, and `supermock` asks how the work was received. Every skill now sits in at least one loop.

### Changed

- The README groups the skills as the website does.
- The build card runs every stage. It no longer condenses the specialists or limits a build to five more skill files, so a build reads more than it did in 1.9.0; the saving measured in `benchmark/results/practice-2.md` no longer applies to it.
- The quick route now includes the enhance loop, on the signature moment and the main task, and one fresh critic. It covers fewer things and finishes each.
- `studio-conductor` calls `recipe-compiler`, `parts-librarian`, `brand-book`, `supermock`, `iconography`, `blender-build`, `font-registry`, `option-ledger` and `model-switcher`, which its phase map had left out.

### Fixed

- Recipes were saved only inside the project that made them, so the next project never found them. They are now shelved in `~/.claude/fastidious/recipes/`, where every route looks first.
- Parts admitted during a job were lost to the next one, or to a plugin update. They now go on the person's own shelf in `~/.claude/fastidious/parts/`, which `motion-choreographer` checks beside the shipped library.
- `studio-conductor` and `frame-shifter` no longer name six skills that were never built. Their jobs go to skills that exist, and the experiment step is now `outcomes.py`.
- New tells are kept in `~/.claude/fastidious/tells.md`, where a plugin update cannot erase them.
- `standard-check.js` could say a logo was never seen again when a heavy scene was slow to draw. It now waits for the page to draw after each scroll before it looks.

## Fastidious 1.9.0: 2026-12-26

### Added

- `fastidious/scripts/kin.py`, and a `kin` gate in `gates.py`: Fastidious now remembers how earlier pages looked and fails a new one that shares their colours, faces or layout. `avoid` lists what is spent before designing, `remember` adds a page at hand-over, and `--given` lets a client's existing brand repeat. The shipped examples are the first entries, and they show why it was needed: before the restyling below, a yellow was loud or on the buttons in seven of the last ten.
- Tells T-31, the marigold button that models choose once purple is banned (eight of nine builds in the first blind test, by three makers), and T-32, the family resemblance.
- Menhir, Lump and The slow bus were restyled to pass the `kin` gate: new type, action colour, buttons and layout for each, drawn from its own subject, over the same pictures. `scripts/check_examples.sh` now holds each of them to it.
- One logo: a mark drawn on the first screen is now also the mark in the header and footer. `standard-check.js` fails a page whose header types the name, repeats the logo at the same moment or never shows it again; it is point 5 of the standard, a house rule, tell T-33, and a test in `identity-director`. `parts/homing-mark` shrinks the large logo into the header. Menhir, Lump, The slow bus and Jjan follow it.
- `legibility-check.js --motion`, and so the `motion` gate, now also measures the words part way through every scene that is held still while the page scrolls. Menhir's part names had been lost against passing armour on wide screens; they now sit on a strip across the foot, as they did on phones.
- The build card's shortlist of typefaces and the starter page's built-in look are gone. Drafts start grey, in a face and palette chosen for the sentence. `catalogue.py` and `direct.py` pass over faces and button colours already used.
- `cast-director`: decides whether a brand needs a character or a hero object, which kind and in what style, then fixes it on a model sheet.
- Three pinned skills join the crew: Antialgorithm, Visualize and see-through.
- The standard is now carried by the plugin and measured. `fastidious/references/showpieces.md` has pictures of the five pages that set it and how each was made; `standard-check.js`, a new gate in `gates.py`, measures the first screen, its answer to a hand, picture sharpness, colour, lettering, the reach of a choice, repeated sections, the task, and what is left without JavaScript or WebGL. `--plain` leaves it out for working tools and documents.
- `asset-director/references/picture-recipes.md`: the prompts behind the showpieces.
- `asset-director/scripts/pictures.py`: makes a shot list's pictures through OpenRouter, stops before the agreed limit, never pays twice and keeps every cost. `cutout.py` cuts sheets, poses, turnarounds and labels, and finds backdrop colour left on an edge. A shot or a whole plan can set quality, background and file format.
- `parts/printed-can`: a 3D can to turn, wipe and open, with any label. `parts/sound-kit`: seven materials' sounds made in code.
- `scripts/check_install.sh`, and a CI job that runs it: installs into an empty folder and uses the copy as a new person would.
- `legibility-check.js --keep` saves pictures of any screen that fails, and CI keeps them.
- `assets/fastidious-intro.mp4`: an 87-second silent tour with captions, and its poster frame. It covers what Fastidious is, the problem it solves, why it starts from great taste, what it works with, examples of output, the prompt builder, sources, where to get it and how to start.
- `examples/kiln-and-co`: an invented pottery school, as a one-page site and a fifteen-section brand book (version 2.0). Its people and pictures are AI-generated through the Higgsfield connector, and the example says so.
- `interface-director`: a skill for screens people do something with. It settles the task, the worst-case data and every state, chooses between a form, a table and a chart, and carries the brand into the working parts. Its `interface-check.js` uses the rendered page with a keyboard, an empty form, a hurried click and a 320-pixel window, and checks fields, tables, tap targets and chart colours.
- The quick route, `/fastidious quick ...`: one set of questions, three directions, one checked first version. The gates still run, and the full route can take it up later.
- `benchmark`: a blind test of Fastidious against other design skills and against plain Claude, with six briefs, pinned entries and rules for what may be claimed. It has a voting page for judges. One practice run is complete, which supports no claims.
- `examples/tide-boat`: a booking screen for an invented ferry, with the tide curve as its timetable.
- `scripts/check_examples.sh`, and a CI job that runs it: every example's text contrast is measured on every screen, in both Kiln & Co. themes and with the showcases' menus open.
- `fastidious/references/build-card.md`: the full route for one page or one screen on one card, with named triggers for opening a specialist skill. The first practice run showed each build reading 270,000 to 370,000 characters of instructions before designing. With the card, three builds used 44% fewer new tokens (`benchmark/results/practice-2.md`).
- `fastidious/references/the-standard.md`: nine points every page that sells or shows something should meet without being asked, taken from `examples/jjan`.
- `parts/scene-stage`: parallax worlds, scroll-scrubbed film, 3D objects and shaders on one canvas and one scroll clock, in any combination, with five shader changes between scenes.
- `fastidious/scripts/direct.py`: one sentence in, three scene directions out, and a page that already moves with `--start`.
- `render-engineer/scripts/make_scrub.sh`: encodes film that follows the scroll without stutter, with a sharp upright crop for phones.
- `colour-director/scripts/picture.py`: the page and its pictures share one set of colours. It reads a palette from a picture, regrades a picture or film into a palette, and checks that the two agree.
- `fastidious/scripts/catalogue.py` and its page: one sentence finds three mixes of 62 styles, 45 Coolors palettes and 54 open type pairings. The page picks one of 23 photographs to suit the sentence and draws each mix on it, full screen; each style remakes the photograph (ink, thread, stained glass, cut paper, chrome). The palette can lead or the picture can, including a picture of your own.
- `examples/jjan-brand-book`: a brand book that behaves like an album. Its logo tester, lettering maker, member turntables, poster maker and zip packer all use the rules they explain. `make/logo.py` traces a drawn mark into clean outlines.
- `examples/ibid`: a website for an AI company that shows its sources, with a fall through fourteen works of art, science and history, each inside a full stop in the one before; four works that turn into films of a possible future; and light and dark modes.
- `examples/exposure`: a balcony solar chooser with real kits, prices and rules. A sun print the visitor makes is the calculation, and the page prints deep, middling or pale to match. `make/check-sums.mjs` tests its sums against published figures.
- `examples/menhir`: a robot maker's website with a suit cut from photographs into hinged parts, on a small WebGL2 program. Any part can be swapped, repainted, drawn as anime or lifted off its frame. It has three filmed heads that follow the pointer, two films that follow the scroll, a configurator with real limits and a two-key order.
- `examples/slow-bus`: a hand-inked day driven by scrolling, on a small WebGL engine with five layers, hills the bus follows, line that wobbles as if drawn by hand, four seasons, two films that follow the scroll and a postcard to keep.
- `examples/lump`: a clay toy shop with a live 3D lump to pull, colour and give a face, a slab of clay that prints your label, a parallax walk, and two films that follow the scroll.
- `examples/purl`: a knitwear website drawn stitch by stitch from photographed wool, with a jumper that takes the visitor's word, a film that follows a thread and an order form with a drawing chart. `make/knit.py` finds every stitch in a photograph of knitting.
- `examples/jjan`: a soda website with a live 3D can, a cast of five characters, a song the visitor mixes and a six-pack to build.
- `examples/kestle-tern`: a sports car website with film, a photographic view of its parts, a colour chooser and a booking form.
- `render-engineer/scripts/loop_film.py`, `part_masks.py` and `repaint.py`: endless tracking shots, parts of a photograph people can point at, and new paint under the same light.
- `render-engineer/references/photographed-worlds.md` and `scripts/cut_layers.sh`: turn one generated or real photograph into a world with depth, living water, a film and a 3D object that reflects it.
- `fastidious/references/stacks.md` and `formats.md`: fitting a build to React, Vue, Svelte, Astro, Angular, site builders and native apps; and decks, banners, social posts, app screens and charts.
- `fastidious/references/enhance-loop.md`: the loop at the heart of Fastidious. It goes over every hover, click, edge and wait until the page passes a stop test, never for a set number of rounds.
- `fastidious/scripts/filmstrip.js`: photographs every control as it is hovered, pressed, dragged and released, and names those where nothing happens.
- `fastidious/scripts/gates.py`: serves a site, runs every automatic gate at once, saves pictures and prints only what needs a decision.

### Removed

- `assets/fastidious-film.mp4` and `assets/fastidious-teaser.gif`: the 56-second film is replaced by the tour as the README hero.

### Changed

- `fastidious` now answers any request for a website, page or screen, whether or not it is named. `build-sequencer` no longer claims to be the way in.
- No skill pins a model. The pins sent showpiece work to cheaper models without anyone deciding to, and `model-switcher` now keeps everything people will see on the model the person chose.
- The build card makes the pictures before the page. The quick route narrows the number of sections, never the finish.
- `examples/purl`: the sheep and the headland film's still are sharper.
- `render-engineer` starts from the richest scene the subject deserves. It no longer begins by asking whether it is needed.
- `detail-craft`: its recipes and immersive tier are now separate reference files, which nearly halves what a build reads.
- `interface-check.js` checks its widths side by side and takes about half the time.
- README: a tour section, and an Examples section that gathers Kiln & Co., Hollow Lane and the two parts showcases.

### Fixed

- `examples/purl` was missing its two films, because the ignore rules skipped them.
- `legibility-check.js` counted the edge of a solid ring drawn round a bar (a box shadow or outline) as text of its own, which failed the brand book on one phone size. It also misread colours written with `color-mix()` or `oklch()`.
- `examples/jjan-brand-book`: with reduced motion the 3D can and the liquid colours were redrawn on every frame although nothing moved. They now draw only when something changes, and on a slow computer the page rests between frames.
- `legibility-check.js` stopped with an error when a screen took over two minutes to picture. It now fails that screen by name.
- `install.sh` left out the parts library that `direct.py`, `render-engineer` and others need. It now installs it beside the skills.
- `supermock` could not start unless another skill sat beside it, nor inside a container. It now carries its own browser helper.
- Five skills, `render-engineer` among them, had descriptions that strict YAML readers reject, which can hide a skill completely. `validate.py` now checks this, model pins, and that every path a skill names is in an installed copy.
- `interface-check.js` now fails a control whose spoken name leaves out the words it shows (WCAG 2.5.3). The benchmark's first practice run found nine such controls that it had missed.
- The number of reference sources was given as 85, 97 and 110 in different places. It is 116, and `validate.py` now checks it.
- `examples/kiln-and-co`: text over pictures now meets WCAG 2.2 AA contrast. The hero's shade belongs to the copy and follows it at every size, the header is solid behind its own links as the page scrolls, photo captions sit on a deeper shade, and the throwing steps keep their words off the wheel. The preview and brand book hero shots are retaken.
- `examples/kiln-and-co`: with reduced motion, the 3D scene was redrawn on every frame though nothing moved. It is now drawn only when the scroll, window or theme changes, which looks the same and frees slower devices.
- `examples/kiln-and-co`: in upright windows, such as a portrait tablet, the hero uses the phone layout, so the copy and buttons no longer cover the teacher's face. The sound button keeps its name for screen readers when its label is hidden.
- `examples/parts-showcase-mallow-fenn` and `examples/parts-showcase-tidewater`: small numbers, hero copy, the header, Tidewater's conditions board and its focused menu links now meet WCAG 2.2 AA contrast. Mallow Fenn's header no longer uses a difference blend, which hid its Menu button over mid-tones.
- `legibility-check.js`: text passing under one piece of a fixed bar with click-through gaps is no longer reported; text in the gaps still is.
- `legibility-check.js` measures a failing screen a second time once it has settled, so a fade in progress is not reported, and skips text clipped away for screen readers only.
- `legibility-check.js` skipped text in a partly transparent colour, so a faded link or caption over a picture was never measured. It now mixes the colour with its real backdrop and measures the result. Pages that passed before may now fail.
- `accessibility-performance-auditor`: its copy of `legibility-check.js` had fallen behind, without `--motion` and with an old fault that passed text over full-screen backdrops. It matches the script again, and a test keeps the two identical.

## Fastidious 1.8.0: 2026-12-03

### Added

- `default-detector`, a new skill: finds the tells that mark work as a model's default house style and gates them before anything is shown as finished. `references/tells.md` catalogues 30 tells with permanent T- numbers, each with its source, whether it is hard or soft, and what to do instead. It starts from Benjamin Williams' seven (the one-sided border, the pulsing dot, the dash eyebrow, emoji doing an icon's job, the one fancy word, "01 / 02" in the header or footer, and Bebas Neue with Instrument Serif) and adds cream grounds, framework purples, glows, glass, gradient text, soft serif display, mono for every number, pills, icons in tinted tiles, centred heroes, cards for everything, stock people, invented proof, hedged copy and Jakub Antalík's point that default agents stop at layout and leave states to snap. It also sets out when a tell is the right call, from two portfolios that use them on purpose. `scripts/tells.py` scans HTML and CSS for the 19 tells that can be found in source, runs the copy lint on the visible text and fails on hard tells. A fresh critic then looks at the rendered work, lists every mismatch and answers whether Claude made it, for at most four rounds.
- `fastidious/references/character-portfolios.md`: six portfolios with real character, each studied in a browser, and what they teach (one idea carried everywhere; the interface taken from the person's own world; a concept can redeem a default; one hidden reward; personal life as evidence; a sober frame for the serious work; saying how it was made). Case-study rules from Lena Kul and Marija Đurđević: two or three case studies chosen for the role, one structure, trade-offs over iterations, the role exact, a prototype over ten screens, titles that say what changed, never an invented metric. Showing where AI helped, after Eugene Trofimov, and keeping a portfolio current, after Melissa Withorn.
- The six portfolios in `source-registry.json` as `character_portfolio` entries, L-115 to L-120.

### Changed

- House rules: rule 9, never the default house style (`default-detector` before the studio test), and rule 10, portfolios carry one person's world.
- `studio-conductor`: a new working rule to read the tells before the first option, and `default-detector` joins the Assure phase and its exit gate.
- `build-sequencer`: marker 7, no AI defaults, now passes only when `default-detector` does.
- `font-registry`: a seventh rule against the default type pairings; Bebas Neue is never a default display face. Rule 3 now covers pages published as Claude artifacts, whose security policy blocks jsDelivr and Fontshare: use Google Fonts or embed the face from its official package.

### Known gaps

- Eugene Trofimov's 75-minute session on presenting AI work has not been watched; the AI attribution rules stand in until it is.

## Fastidious 1.7.0: 2026-12-02

### Added

- The studio benchmark, `fastidious/references/studio-benchmark.md`: thirteen studios (Holographik, Twenty Nine, Porto Rocha, Bakken & Bæck, Phantom, Verve, HOW+HOW, ToyFight, Analogue, Ragged Edge, Studio Dumbar, Bleed and Koto) define the quality expected from every output. The benchmark is their client work, never their own websites. It sets out the studio test, the standards the work holds and which works to compare for each kind of output.
- `fastidious/references/benchmark-works.md` and `benchmark-works.json`: an inventory of 507 works from the thirteen portfolios, each with a permanent `B-` ID, type and case study link. ToyFight and Holographik are only partly listed, as their indexes load in script.
- `fastidious/references/great-websites.md`: what makes the greatest websites, distilled from 20 benchmark works across all thirteen studios, each studied in a browser: fifteen principles with `B-` evidence, observed type settings, what to avoid and the studio test as ten questions. The twenty works are annotated under "Studied works" in `benchmark-works.md`.
- `fastidious/references/execution-field-guide.md`: how nine benchmark works are built, used by hand and probed in a browser: the rendering ladder they actually use, house easing curves with measured values, scroll mechanics (sticky CSS plus ScrollTrigger, scrub settings), 3D craft (compression, HDRI, pixel-ratio caps, covering the load), controls and sound, and where their accessibility falls short. `motion-choreographer` and `render-engineer` now start from it.
- The thirteen studios in `source-registry.json` as `benchmark_studio` entries, L-102 to L-114.
- Seven component libraries in `parts-librarian`, sorted by licence: Magic UI, Motion Primitives, Cult UI and affectUI (MIT, parts shelf candidates); Animate UI, React Bits and Aceternity UI (install only, as their licences forbid redistributing source).

### Changed

- House rules: a new first rule, studio-portfolio quality for every output, from a whole site to a single hover.
- `studio-conductor`: the studio test joins the Assure phase and its exit gate.
- `build-sequencer`: the premium bar gains a tenth marker, studio-portfolio quality.
- `reference-curator`: names the comparison studios and case studies on `REFERENCE-BOARD.md` before anything is made.
- `taste-library`: the benchmark sets the floor for what the personal library keeps; ID ranges updated.
- `parts-librarian`: gate 1 rejects licences that forbid redistributing source; a build stacks at most one outside animated library.
- `motion-choreographer`: a composition rule allowing one outside library per build.

## Fastidious 1.6.0: 2026-11-22

### Added

- The parts library, `plugins/fastidious/parts`: 21 vetted interaction and experience parts in 25 modules, among them `travelling-object`, `hero-slideshow`, `process-curve`, `live-status`, `grain-light`, `drifting-words`, `endless-loop`, `text-repeat`, `context-aware-fixed`, `page-transition`, the `text-emphasis` concept (`marker-sweep`, `char-rise`, `scramble`, `axis-ramp`), `index-to-detail` (`echo-trail`, `flip`, `push`) and `view-change` (`type-curtain`, `pixel-cover`). Each part is one framework-neutral module with its tokens, measured costs, fallbacks for reduced motion and assistive technology, licence and provenance in `PART.md`, and an example restyled for a made-up brand. Sources are Codrops demos (MIT) and originals; `INTAKE-LOG.md` records every verdict, `WANTED.md` the techniques still missing, and `HUB-SURVEY.md` the queue through the 555 demos on the Codrops Creative Hub.
- `parts-librarian`: finds, vets (licence, craft, clean room, performance and access, best in class), normalises and admits parts. Resemblance to effects on other sites is never a reason to reject one: a site is memorable for its combination of parts.
- `recipe-compiler`: compiles a build that has passed sign-off into a tested, replayable recipe.
- `font-registry`: every typeface comes from a registry drawn from the Awwwards free fonts collection, loaded by reference (jsDelivr for open fonts, the Fontshare API for Fontshare fonts). No font files are kept, and no basic or generic face is ever used. `parts/fonts/CATALOGUE.md` lists all 287 entries with their licence status.
- Two composition tests in `examples/`: Mallow & Fenn and Tidewater, two different sites built from the same parts.

### Changed

- `build-sequencer`: a facts intake before stage 1, recipes as starting points, and a premium bar of nine markers checked after sign-off, including "registry type only".
- `motion-choreographer`: chooses parts from the library for each beat, with composition rules (one signature part, no collage, a motion budget); variable-font axes are the one allowed exception to animating only transform and opacity.
- `asset-director`: keeps an asset pack with a manifest; fonts are referenced from `font-registry`, never copied.
- `type-director`: shortlists only faces in `font-registry`; its catalogue still informs genre and fit.
- `validate.py`: the credential pattern for `sk-` keys now needs a digit, so a font named SK-Modernist no longer trips it.

## Fastidious 1.5.1: 2026-11-15

### Fixed

- `legibility-check.js` skips text inside any ancestor at zero opacity, such as a card's hidden back or a closed panel. It used to measure that text against the colour beneath it and report false failures.

## Fastidious 1.5.0: 2026-11-13

### Added

- `identity-director`: designs an identity that fits the business. It reads what customers have at stake to set a register (trust, warm or expressive), audits the category's colour code, mines one idea from the name, verb, promise, customer's world or an outside reference, draws it as a mark that works at 16 pixels, grows a motif from it, and proves the system on at least six applications, two of them objects only that brand would make. Writes `IDENTITY.md`.
- `identity-director/references/primary-portfolio.md` and `precedents.json`: Primary's fourteen startup identities, studied on 2026-11-13, with each one's register, idea source, mark, palette structure, measured colours, type, material and verdict, including the weaker cases. `precedents.py` searches them.
- `palette.py fit`: names a palette's structure (deep ground, warm light and one signal; one hue across everything; a gradient with a meaning; a colour kit; a picture palette), breaks a palette that is too loud or too quiet for its register, fails a signal within 25 degrees of a competitor's hue, notes pure-white lights and hueless darks, and lists precedents in the same register.
- `type-director`: a register-to-role table from the same study, and Martina Plantijn, Matter and Sequel Sans in the commercial list.

### Changed

- `studio-conductor` runs `identity-director` first in phase 4 and gives it the lead on the identity; `colour-director`, `type-director` and `brand-book` read `IDENTITY.md`.

## Fastidious 1.4.0: 2026-11-06

### Added

- `type-director`: chooses typography from meaning, then by looking. A curated catalogue of about eighty faces on Google Fonts and Fontshare with genre, lineage, voice, features, pairings, cautions and an overuse rating, plus commercial suggestions; `type_lookup.py` searches it and confirms any face live against Google Fonts metadata (or the google-font-metadata package offline); `specimen.py` downloads the real font files from Fontsource and sets three pairings with the project's own copy at desktop and phone sizes on its own colours.
- `colour-director`: sources palettes instead of picking colours. `palette.py` extracts the colours of the subject's world from photographs and frames in OKLab, searches the 348 combinations of Sanzo Wada's *A Dictionary of Color Combinations* for sets near chosen anchors, builds OKLCH tonal ramps, and checks contrast, value range, chroma and the palettes every template uses (cream with terracotta, near-black with an acid pop, purple-to-blue, teal and orange, pure greys, one muddy temperature).
- Hollow Lane is redesigned with both: the Fell types with Source Serif 4, and a palette after Wada's combination 243 (raw sienna, ivory buff, olive green and slate), which gives the orchard's warm, low-chroma world a cool counterweight. The old palette fails the new check as one muddy temperature.

### Changed

- `brand-system-architect` runs `colour-director` and `type-director` before setting colour and type tokens, and builds ramps in OKLCH; `studio-conductor` gives each the lead on its choice.

## Fastidious 1.3.1: 2026-11-06

### Fixed

- `legibility-check.js` treated full-screen fixed backdrops (a WebGL canvas, a scrim) as covering bars and skipped every glyph over them, so it passed dark text on a dark film. It now counts a fixed element as covering only where it is on top, renders WebGL with software GL, and gains `--motion` to measure a scroll film frame by frame.
- `scroll-film.js` chooses frame width from the screen's real pixel density, so dense phones get sharp frames.
- Hollow Lane: text colour set on `body`, a darker scrim behind the text column (worst frame now 7.7:1), darker labels on paper, visible focus rings on paper, `scroll-padding-top`, copy visible at rest, unique region names, posters kept for screen readers, errors tied to fields, the page language kept, and no ambient grain.

### Changed

- `accessibility-performance-auditor` adds checks for text colour on `body`, contrast against real backdrops with and without motion, copy visible at rest, focus rings on every surface, unique region names and errors tied to fields.

## Fastidious 1.3.0: 2026-11-06

### Added

- `render-engineer` gains a scroll-film kit for rung 3. `scripts/make_sequence.py` turns a film or a folder of rendered frames into WebP sequences at two widths with a poster and a manifest. `assets/scroll-film.js` plays them on one WebGL canvas: frames blend so short sequences glide, scenes change through an iris, a grain dissolve, a push, a fade or a cut, scenes can develop from grey into colour or arrive as halftone, and frames load nearest the playhead first. It reads the native scroll position and never intercepts it, falls back to posters and copy without WebGL, and shows still posters with fades for reduced motion.
- `examples/hollow-lane`: an invented cider maker built end to end with `copy-director`, `world-bible` and the scroll-film kit, with its imagery rendered in code with Blender, two rounds of series review and contact sheets of the finished page.
- Tests for the kit's timeline, its loading order and its promise not to intercept scrolling.

## Fastidious 1.2.0: 2026-11-06

### Added

- `copy-director`: writes and edits every line of a site, film or brand book. It turns the positioning, beats and voice into a spine line, three-beat claims, terms stated early, disclosure asides, a fit statement that names who the work is not for, an FAQ ordered as a sceptic's objections and all the microcopy, with every factual line tied to its evidence. It writes `COPY-DECK.md`, and `scripts/copy_lint.py` fails copy on em dashes, the "not X, it's Y" shape and a shared cliche list.
- `world-bible`: builds one pictorial world for the imagery (medium, palette, light, lens, materials, cast, props and overlaid devices), stages the idea as a sequence of acts in that world, locks three anchor frames, and runs a series critic over the whole set. It writes `WORLD-BIBLE.md` and `SERIES-REVIEW.md`, and `scripts/series_check.py` measures palette share, key, contrast, chroma, warmth and light side across a series and draws a contact sheet.
- Both were prompted by the study of pear.no, the twelfth exemplar.

### Changed

- `studio-conductor` runs `world-bible` and `copy-director` in phase 4, and gives each the lead in its precedence table.
- `sign-system-architect` mines the name itself for signs; `narrative-architect` can write beats as acts in an allegory; `asset-director`, `motion-director` and `frame-critic` follow `WORLD-BIBLE.md` when there is one.
- fastidious-motion 0.2.2: `motion-director` takes its look, cast and shot list from `WORLD-BIBLE.md` when there is one, and `frame-critic` checks continuity against its anchor frames.
- `accessibility-performance-auditor` adds three checks: native scrolling kept, DOM order matching visual order, and a still poster and copy in the HTML for every chapter told on a canvas, with labelled form fields.

## Fastidious 1.1.1: 2026-11-06

### Added

- A twelfth exemplar, pear.no, studied in a real browser: a whole page as one allegory drawn from the company's name, played as a scroll-scrubbed painted film through a single WebGL compositor under a fixed typographic frame. Its annotation in `detail-craft/references/exemplars.md` covers what to borrow and what to reject, and it is registered as `L-101` in `reference-curator`.
- An eighteenth shared lesson in the exemplars: a page can be one allegory, with each claim staged as a labour in that world.

## Fastidious 1.1.0: 2026-11-04

### Added

- A personal reference library that follows the designer across projects: `~/.claude/fastidious/REFERENCES.md`, with images in `references/` beside it (or wherever `FASTIDIOUS_LIBRARY` points). `taste-library` proposes its entries first on every project, keeps their numbers, and offers to add each project's best finds back.
- `taste-library/scripts/library.py` (`init`, `check`, `list`, `path`) and a starter `templates/REFERENCES.md`.
- "Bring your own taste" in the README; the film "One shot at greatness" leads the README.
- `PRFAQ.md`: the press release, who it is for and not for, the FAQ and the rude FAQs.

### Changed

- `taste-library` and `reference-curator` no longer refer to an unpublished references page; a pasted references table is adopted as it is.

## Fastidious 1.0.0 and fastidious-motion 0.2.1: 2026-11-04

First public release, under the MIT Licence.

### Added

- The repository is a Claude Code plugin marketplace with two plugins: `fastidious` (27 skills) and `fastidious-motion` (3 skills, a command line and a `/film` command).
- `crew_stack.py` and `crew.lock.json` install the 19 third-party skills Fastidious works alongside at pinned commits, instead of bundling copies. Folders it did not install are never overwritten without `--force`.
- `showreel-director` and `promo_stack.py` for promotional film, with a pinned stack (HyperFrames, motionmaxxing, business-motion-film, ElevenLabs) and a smoke test that renders a three-second film and runs the motion gates on it.
- `taste-library`, `option-ledger` and `model-switcher` join the spine.
- `legibility-check.js` measures every line of text against the pixels actually behind it; `mobile-auditor`, `scroll-verifier` and `accessibility-performance-auditor` run it.
- `reference-curator` gives every source and design system a permanent ID (`L-005` to `L-100`, `DS-001` to `DS-235`), and starts from the person's own references.
- `fastidious-motion`: gpt-image-2 styleframes, Seedance 2.0 and Kling motion, blind review strips, a ledger of every option, and flash and loudness checks on every cut.
- Continuous integration runs both test suites and a repository validator without network access or keys.

### Changed

- The build-stage entry point is now `build-sequencer`.
- `install.sh` installs the crew from its lock, and `--force` backs up any older bundled copies first.

### Removed

- Bundled copies of third-party skills, and the private promotional page.
