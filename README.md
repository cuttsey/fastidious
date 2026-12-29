<p align="center">
  <a href="https://code.claude.com/docs/en/plugins"><img src="https://img.shields.io/badge/Claude_Code-plugin-171717?style=flat-square&logo=claude&logoColor=white" alt="Claude Code plugin"></a>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skills-compatible-171717?style=flat-square" alt="Agent Skills compatible"></a>
  <a href="#install"><img src="https://img.shields.io/badge/runs_on-Python_3_%C2%B7_Node_22-171717?style=flat-square&logo=python&logoColor=white" alt="Runs on Python 3 and Node 22"></a>
  <a href="https://github.com/cuttsey/fastidious/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/cuttsey/fastidious/ci.yml?branch=main&style=flat-square&label=CI&color=171717" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-171717?style=flat-square" alt="MIT licence"></a>
</p>

<p align="center"><a href="assets/fastidious-showreel.mp4"><img src="assets/fastidious-showreel.webp" alt="The Fastidious showreel, playing on a loop. Nine businesses ask AI for a website and all get the same page. Then 38 design skills, sorted into six jobs, turn one default Shop now button into the Open the can button on Jjan, a soda site. Your references form a loop, where the weakest drop out and better ones take their place. Three jobs each leave something for the next: a recipe, a part and a lesson. A map shows all 38 skills joined by 16 loops, five that compound and eleven that hold the line. The 13 tools and 17 places Fastidious looks follow, then its logo on white." width="480"></a></p>

<p align="center"><a href="assets/fastidious-showreel.mp4"><b>Watch the showreel with sound</b></a> &middot; <a href="https://jamieacutt.com/fastidious/"><b>Visit the site</b></a> &middot; <a href="PRFAQ.md"><b>Read the press release and FAQ</b></a></p>

<p align="center">Fastidious is free and <a href="LICENSE">MIT licensed</a>, so it is ready for you to improve. It is still improving daily. <a href="CONTRIBUTING.md">Here is how to join in</a>.</p>

# Fastidious

**Skills that learn.** Design skills for Claude Code that learn your taste and keep improving the craft.

The best designers are always dissatisfied. They know the work could be better, and they keep going until it is. They are fastidious. This is Fastidious.

**It learns your taste.** Share the work you admire and Fastidious keeps it as your own reference library. As better examples arrive, it offers to retire the weakest, and you decide what stays.

**It improves the craft.** A signed-off job can leave a tested recipe, a reusable part and a lesson. The next job looks there before it starts, so it begins further along. Fastidious also remembers the colours, typefaces and layouts it has used, and steers the next job away from them, so better craft does not settle into one house look.

What it learns sits in plain files on your own machine, in `~/.claude/fastidious/`, where you can read, edit or delete it. Carrying it from job to job arrived in version 1.10.0. The loops are built and tested; how much each job gains from the last has not been measured yet.

Any designer can build a strong harness for Claude Code: good prompts, good skills, good tools. Getting great output from it consistently takes something more, a system of context: what the work is for, what it should mean, whose taste it follows, and which decisions were made and why. Fastidious is that system. It gathers the context a senior designer carries in their head, writes it down in plain files and works from it at every step, so great output becomes the norm, and it aims to get there from one brief, in one shot.

Fastidious is a set of design skills for Claude Code that takes a brief to finished, presented work. It questions the brief, decides what the work should mean and how it should feel, builds it, measures it in a real browser, looks at its own screenshots, writes down why every detail is as it is, and then puts the work out in the world so people can judge it. It asks you at every fork. You drive; it holds the bar high.

It holds the highest standards on purpose. A first impression is the one shot a site gets, and visitors forgive a site that is merely good by forgetting it. The distance between good and great is made of dozens of small decisions that are easy to skip when a deadline is close, so Fastidious is designed to refuse to skip them.

## Four disciplines, held to the highest standard

Most AI design tools are strong at one thing, usually the build. Fastidious covers the four places where good work becomes great work, and each is grounded in published practice rather than taste alone.

| Discipline | What it settles | Skills | Grounded in |
| --- | --- | --- | --- |
| **Purpose** | Why the work exists, who it is for, and the one idea it defends | `frame-shifter`, `positioning-strategist`, `analogy-scout`, `narrative-architect` | Problem framing (Rittel and Webber, 1973; Schön, 1983; Dorst, 2015) and analogical transfer (Gentner, 1983) |
| **Identity** | What the work signifies, its mark and personality, the world its pictures live in, the words it speaks, and the tokens that hold it | `sign-system-architect`, `identity-director`, `brand-system-architect`, `world-bible`, `copy-director`, `type-director`, `font-registry`, `colour-director`, `brand-book`, `iconography`, `taste-library`, `reference-curator` | Semiotics (Barthes, 1977; Chandler, 2017; Kress and van Leeuwen, 2021), iconology (Panofsky, 1939), distinctive brand assets (Romaniuk, 2018) and rhetoric, with fourteen startup identities studied for fit, 235 production design systems and 116 ranked sources on file |
| **Craft** | The dozens of small loops that move a product from good to great | `detail-craft`, `interaction-minimum-designer`, `interface-director`, `component-librarian`, `parts-librarian`, `motion-choreographer`, `render-engineer`, `asset-director`, `blender-build`, then `default-detector`, `mobile-auditor`, `scroll-verifier` and `accessibility-performance-auditor` | Exemplar sites taken apart in a real browser, and [WCAG 2.2](https://www.w3.org/TR/WCAG22/) measured against rendered pixels |
| **Presentation** | Showing the work as it will live: in place, in motion, in public | `supermock`, `showreel-director`, and the separate `fastidious-motion` plugin | Frame-exact capture, an independent critic for every film, and a [WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) flash screen |

A spine of five skills runs through all four. `fastidious` holds the house rules, `studio-conductor` sequences the work through the [Design Council's double diamond](https://www.designcouncil.org.uk/our-resources/framework-for-innovation/) and logs every decision with its options and criteria (MacLean et al., 1991), `build-sequencer` runs the build stages, `option-ledger` gives every option and decision a permanent ID, and `model-switcher` keeps each step on the cheapest model that does it well.

### Selection with a bias towards distinction

Every phase opens wide and then narrows, and you choose. Options are scored against the frame and the positioning, the weakest are pruned, and the strongest are combined (Pugh, 1991). The bias is deliberate: anything that could sit unchanged on a competitor's site is rejected, however polished. The personality is the product, so every effect, word and transition is checked against it.

## What you stop letting slide

- **Every brief gets questioned first.** You see alternative frames before anyone opens a colour picker, and you choose.
- **Every page gets checked in a real browser.** Pages are measured at phone, tablet and desktop widths, and every line of text is tested against the pixels actually behind it.
- **Every site starts with its own details.** Cursor, scrollbar and hover gesture ship in version 1, drawn from the subject's world.
- **Every detail comes with its reason.** The rationale covers six registers: personality, persuasion, routes dropped, proof, inclusion, and craft and cost.
- **Every line of copy earns its place.** Terms stated early, who it is not for, objections answered in the order a sceptic raises them, every claim tied to its evidence, and a lint that fails the cliches.
- **Every identity fits the business it serves.** What customers have at stake sets how loud the brand may be; one idea from the name, verb or promise becomes the mark, the motif and the system; the palette must own a hue no competitor uses; and the identity is proven on real objects, not only on a logo on white.
- **Every typeface and colour is looked up, not remembered.** Faces are found by the history they carry, checked against live Google Fonts data and judged in specimens set with the real copy; palettes come from the subject's own world and Sanzo Wada's historic combinations, and fail if they match the palettes every template uses.
- **Every picture belongs to one world.** A bible fixes the medium, light, palette and cast before anything is generated, and a series critic judges the set as one story.
- **Every decision gets written down.** A numbered log records what was chosen, what was given up and what would reopen it.
- **Every piece of work gets presented.** Mock-ups in place, animated display ads and a film, so the work is judged as people will meet it.

## See it in 87 seconds

<p align="center"><a href="assets/fastidious-intro.mp4"><img src="assets/fastidious-intro-poster.jpg" alt="The Fastidious tour, on the scene that shows the Kiln and Co. brand book as an example of great output." width="100%"></a></p>

This longer film is a silent tour, with captions: what Fastidious is, the problem it solves, why it starts from great taste (the best work is the baseline, not the ceiling), what it works with, examples of its output, the prompt builder, the sources, where to get it and how to start. Kiln and Co. in the film is an invented business, and its people and images are AI-generated.

Prefer to browse? The [Fastidious site](https://jamieacutt.com/fastidious/) carries the same tour with chapters, the style inventory (60 named styles, and growing, each with a live example and a phrase to paste into a brief) and a prompt builder that crosses your chosen styles with Coolors palettes.

## Install

You need Claude Code, git, Python 3, Node 22 or later and Chrome. `blender-build` also needs Blender, and `supermock` and the film work need ffmpeg.

### As a plugin

```text
/plugin marketplace add cuttsey/fastidious
/plugin install fastidious@fastidious
/plugin install fastidious-motion@fastidious
```

`fastidious-motion` is optional. On the first run, the `fastidious` skill checks for the third-party skills it works alongside and offers to install them at their pinned commits.

### As plain skills

```bash
git clone https://github.com/cuttsey/fastidious.git
cd fastidious
./install.sh
```

The installer copies the Fastidious skills into `~/.claude/skills`, then installs the third-party crew at the exact commits in [`crew.lock.json`](plugins/fastidious/skills/fastidious/crew.lock.json). It never overwrites a skill you already have; `./install.sh --force` replaces them after moving yours to a backup. Add `--with-film` for the pinned promotional film stack. Restart Claude Code afterwards.

## The standard

Every page that sells or shows something is held to nine points without anyone asking: an idea that changes the layout, the product large and in the hand, sharp pictures made for the page, one set of colours, lettering that belongs, a choice that changes the world, sections that differ, a real task at the end, and the same care on phones and without scripts. [The standard](plugins/fastidious/skills/fastidious/references/the-standard.md) travels inside the plugin with pictures of the five pages that set it and [how each was made](plugins/fastidious/skills/fastidious/references/showpieces.md).

`gates.py` measures what can be measured of it, and a clean but dull page fails. Two things decide how close a build gets: the model you run it on, and whether it can make pictures. Connect an image tool, or set `OPENROUTER_API_KEY` in your environment; Fastidious asks for a spending limit first, and its picture maker refuses to go past it. The gates need Node, Playwright with Chromium, and `pngjs`; cutting pictures out needs Python with numpy, scipy and Pillow.

## Use it

Start in an empty folder:

```text
/fastidious a site for a small ferry between two islands that only runs when the tide allows
```

As a plugin, the same command is `/fastidious:fastidious`. It asks you to choose at each fork and writes its working files into the project as it goes. Run it again in the same folder to resume from `STUDIO-STATE.md`.

For a checked first version in one sitting, ask for the quick route. It asks one set of questions, offers three directions, builds the one you choose and still runs the gates:

```text
/fastidious quick, a booking page for a small ferry that only runs when the tide allows
```

For one job, call a specialist directly:

```text
/impeccable critique this page
/detail-craft plan the signature moments for this site
/interface-director design the booking form and the timetable
/supermock put this site on a phone and a billboard
/showreel-director a 30-second launch film for this product
```

A full project runs many stages and can use a good part of your Claude allowance, so try it on a real brief when you have time to engage with it.

## Bring your own taste

Fastidious starts from your references, not a house style. Keep the sites you admire and the images you learn from in a personal library, and every project begins there before it looks anywhere else.

```bash
python3 plugins/fastidious/skills/taste-library/scripts/library.py init
```

That creates `~/.claude/fastidious/REFERENCES.md`, with a `references/` folder beside it for screenshots, photographs and scans named by ID (`R-003.png`). Or skip the file and hand them over in Claude Code:

```text
/fastidious:taste-library add these to my library: https://example.com, https://example.org and the three screenshots attached. For each, note what to borrow and what to reject.
```

Every reference gets a permanent number and two notes: what to borrow and what to reject. A link without both is not yet a reference. On each project, `taste-library` proposes the entries that fit the brief, copies the ones you choose into the project with their numbers unchanged, and `reference-curator` builds the reference board from them first, reaching into the 235 design systems and 116 ranked sources only to fill the gaps. At the end it offers to add the project's best finds back to your library, and only you decide what goes in. `library.py check` confirms every entry has its notes and every image is where its number says.

Images you want used in the work itself, such as a logo, photography or product shots, belong in the project's assets, where `asset-director` handles them. The library is for learning from.

## What you get back

Alongside the work, a full run leaves the reasoning in the project:

| File | What it holds |
| --- | --- |
| `FRAME.md` | The problem, the frames considered and the one chosen |
| `POSITIONING.md` | One specific person, their pain and a promise a competitor could not copy |
| `SIGN-SYSTEM.md` | What the work should signify, and the personality behind it |
| `BRAND-SYSTEM.md` | Tokens for colour, type, spacing and motion, plus voice |
| `COPY-DECK.md` | Every line of copy by key, with its job, its device and the evidence behind it |
| `WORLD-BIBLE.md` | The one pictorial world the imagery lives in, its scenes and anchor frames, when the work needs a series of pictures |
| `REFERENCE-BOARD.md` | Annotated references, each stating what was borrowed and what was rejected |
| `DETAIL-PLAN.md` | Signature moments, cursor, scrollbar, hover, budgets and fallbacks |
| `DESIGN-RATIONALE.md` | The numbered decision log |
| `DESIGN-RATIONALE-DETAILS.md` | The six-register reason for every detail |
| `VERIFICATION-LOG.md` | What was checked, at which widths and in which states |
| `STUDIO-STATE.md` | Where the project stands and what is next |

## What is inside

This repository is a Claude Code plugin marketplace with two plugins.

**`plugins/fastidious`**: 38 skills.

| Group | Skills |
| --- | --- |
| Questions the brief | `studio-conductor`, `frame-shifter`, `positioning-strategist`, `narrative-architect`, `analogy-scout` |
| Gives it a meaning | `sign-system-architect`, `identity-director`, `brand-system-architect`, `brand-book`, `copy-director`, `colour-director`, `type-director`, `font-registry`, `iconography` |
| Builds the world | `world-bible`, `cast-director`, `asset-director`, `render-engineer`, `blender-build`, `supermock`, `showreel-director` |
| Makes it feel real | `fastidious`, `detail-craft`, `motion-choreographer`, `interface-director`, `interaction-minimum-designer`, `parts-librarian`, `component-librarian` |
| Marks its own work | `default-detector`, `accessibility-performance-auditor`, `mobile-auditor`, `scroll-verifier` |
| Remembers | `taste-library`, `reference-curator`, `option-ledger`, `recipe-compiler`, `build-sequencer`, `model-switcher` |

**The parts library** ([`plugins/fastidious/parts`](plugins/fastidious/parts/INDEX.md)): 25 vetted interaction and experience parts in 29 modules (`scene-stage` for parallax, scrubbed film, 3D and shaders in one scene; scroll effects, text effects, index-to-detail moves, view and page transitions), each normalised to tokens, measured, licence-checked and proven on a made-up brand, with two whole sites built from them as composition tests in [`examples`](examples). `parts-librarian` admits parts; `motion-choreographer` chooses them. The [font registry](plugins/fastidious/parts/fonts/README.md) catalogues the Awwwards free fonts collection; every build takes its type from it by reference, and never uses a basic or generic face.

**`plugins/fastidious-motion`**: generated stills and film through image and video model APIs (gpt-image-2 for frames, Seedance 2.0 or Kling for motion), driven by the Fastidious artefacts. It adds `motion-director`, `shot-writer` and `frame-critic`, a standard-library command line and a `/film` command. API keys are read from the environment only. See its [README](plugins/fastidious-motion/README.md).

**The crew**: 22 skills by other people, installed at pinned commits and never edited. See [CREW.md](plugins/fastidious/skills/fastidious/CREW.md).

| Package | Skills |
| --- | --- |
| [Impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus | `impeccable` |
| [Taste](https://github.com/leonxlnx/taste-skill) by Leonxlnx | `design-taste-frontend` |
| [Emil Kowalski's skills](https://github.com/emilkowalski/skills) | `emil-design-eng`, `animate`, `animate-expo`, `animation-performance`, `animation-vocabulary`, `apple-design`, `ask-sonner`, `break-ui`, `find-animation-opportunities`, `improve-animations`, `mobile-native`, `pick-ui-library`, `prototype`, `review-animations` |
| [GSAP skills](https://github.com/greensock/gsap-skills) by GreenSock | `gsap-core`, `gsap-scrolltrigger` |
| [Anatomy](https://github.com/wheresryan22/anatomy) by Ryan | `anatomy` |
| [Antialgorithm](https://github.com/mankidev/antialgorithm) by mankidev | `antialgorithm` |
| [Visualize](https://github.com/Aaryan1524/Visualize) by Aaryan | `visualize` |
| [see-through](https://github.com/Mariaareadne1/see-through) by Maria Showalter | `see-through` |

**The promotional film stack** (optional): HyperFrames, motionmaxxing, business-motion-film and ElevenLabs' skills, pinned the same way and directed by `showreel-director`. See [PROMO-STACK.md](plugins/fastidious/skills/fastidious/PROMO-STACK.md).

## Scripts

| Script | What it does | Needs |
| --- | --- | --- |
| `crew_stack.py` | Installs and checks the crew at its pinned commits | git |
| `promo_stack.py` | Installs, checks and smoke-tests the film stack | git, Node 22, ffmpeg |
| `catalogue.py` | One sentence in, three looks out. Searches 62 styles, 45 Coolors palettes and 54 open type pairings, prints the CSS, and makes a full-screen, picture-led page with `--page` | Python 3 |
| `legibility-check.js` | Renders each screen with text forced black, forced white and transparent, then measures WCAG contrast against the real backdrop. Exit code 1 on failure, so it can gate a hook or CI | `playwright`, `pngjs` |
| `reel-capture.js` | Films a live page frame by frame by taking over its clock, so scroll reveals and animation are captured without dropped frames | `playwright`, `ffmpeg` |
| `flash-check.py` | Screens a rendered video against WCAG 2.3.1. A screening check, not a certified test | `numpy`, `ffmpeg` |

They live in [`plugins/fastidious/skills/fastidious/scripts`](plugins/fastidious/skills/fastidious/scripts).

Five more travel with the skills that use them:

| Script | What it does | Needs |
| --- | --- | --- |
| `colour-director/scripts/picture.py` | Keeps page and picture in one set of colours: reads a palette from a picture, regrades a picture or film into a palette, and fails a page whose colours are nowhere in its picture | `ffmpeg` |
| `copy-director/scripts/copy_lint.py` | Fails copy on em dashes, the "not X, it's Y" shape and a shared cliche list; warns on long sentences and Title Case | Python 3 |
| `interface-director/scripts/interface-check.js` | Uses a page as a person would: tabs through it to see whether focus shows, sends empty forms, clicks submit straight after a mistake, narrows the window to 320 pixels, and checks fields, tables, tap targets and chart colours. Exit code 1 on a WCAG 2.2 A or AA fault | `playwright` |
| `world-bible/scripts/series_check.py` | Measures a series of images and films against the world bible and each other, and draws a contact sheet | `ffmpeg` |
| `render-engineer/scripts/make_sequence.py` and `assets/scroll-film.js` | Turn a film or rendered frames into WebP sequences, then play them on one WebGL canvas as the page scrolls, with an iris, grain dissolve, push, fade or cut between scenes. Native scrolling is never intercepted | `ffmpeg` with libwebp |

## Examples

Every brand here is invented. None is a real business, and nothing in them is for sale. Exposure compares real products from other sellers and earns nothing from them.

| Example | What it proves |
| --- | --- |
| [Kiln & Co.](examples/kiln-and-co) | One brief taken to a one-page site and a fifteen-section brand book for an invented pottery school. The second version put a teacher, Tamsin Hext, at the centre in place of a product showcase. Its people and pictures are AI-generated, through the Higgsfield connector |
| [Hollow Lane](examples/hollow-lane) | An invented cider maker, built end to end to prove the copy director, the world bible and the scroll film together. Its imagery is a miniature orchard rendered in code with Blender, and its page plays the world as a film while keeping native scrolling, posters and copy in the HTML, and a still version for reduced motion |
| [Tidewater](examples/parts-showcase-tidewater) and [Mallow Fenn](examples/parts-showcase-mallow-fenn) | Two whole sites built from the parts library as composition tests, each under its own sign system |
| [The Oda boat](examples/tide-boat) | A working product screen: a form, a table and a chart for a ferry that crosses only when the tide allows, with the tide curve as the timetable |
| [Kestle Tern](examples/kestle-tern) | A website for an invented sports car. It drives while you hold the throttle, its bodywork lifts away as you scroll, eight parts open up when you point at them, and one photograph gives five paint colours. Its pictures and films are AI-generated |
| [How to be Jjan](examples/jjan-brand-book) | The brand book for that soda, unpacked like a debut album. Fourteen tracks of rules you can try: stick the logo, turn the members round, make a poster and see it on a street screen, then pack a real zip of files. Its pictures are AI-generated |
| [Purl](examples/purl) | A website for an invented Cornish knitwear maker, itself one piece of knitting. Type a word and it is knitted into a jumper you can stretch, turn and unravel; choosing a yarn knits the page again. Its pictures and film are AI-generated |
| [Ibid.](examples/ibid) | A website for an invented superintelligence company that shows its sources. Each full stop is a round picture of the work behind the sentence, and you can fall through fourteen of them, from a painted cave to a black hole. Four works of art turn into a possible future as you scroll. Light and dark. The works are real; the futures are AI-generated |
| [Exposure](examples/exposure) | A chooser for plug-in balcony solar, made as a sun print. You lay your neighbours' rooftops across the sun's paths and the whole page prints deeper or paler with the sun you have. A paper flat fills with colour as far as the panel can run it, and the answer can be "Don't buy one". It ends with a letter asking your landlord. The brand is invented; the nine kits, their prices and the rules are real and dated. Its pictures are AI-generated |
| [Menhir](examples/menhir) | A maker of fifteen-metre piloted robots. A filmed head turns to watch you, a lens shows the frame or the drawing beneath the armour, and a photographed suit comes apart as you scroll. Four questions suggest a suit, then parts, paint, name and temper are yours to change within real limits of weight and power, and two keys place a pretend order. Its pictures and films are AI-generated |
| [The slow bus](examples/slow-bus) | A hand-inked parallax day. You drive a small blue bus by scrolling, from the breakfast table through a crooked town, rain, snow and a sunset to a camp fire. Six odd passengers can be picked up, four seasons repaint the land, more than 70 things answer a press, and it ends with a postcard to write. Its pictures and films are AI-generated |
| [Lump](examples/lump) | A shop for an invented tub of soft clay, made of what it sells. You squash a live 3D lump, choose its clay and face, and it walks through the page and into the tub you order. Each clay repaints the valley, six tools print your label, and six grumpy residents can be cheered up. Its pictures and films are AI-generated |
| [Jjan](examples/jjan) | A website for an invented Korean fruit soda sold as a pop group. A live 3D can spins, opens and loses its condensation where you stroke it; two cans clink; five members dance to a song you mix. Its pictures are AI-generated |
| [Somewhere, a light](plugins/fastidious/parts/scene-stage/example.html) | One generated photograph turned into a world: a cliff cut into parallax layers, a glass lens in 3D that bends and reflects it, and a wave film that follows the scroll. To see it, run the server below with `--directory plugins/fastidious/parts/scene-stage` and open `/example.html` |

<p>
  <a href="examples/kiln-and-co"><img src="examples/kiln-and-co/preview-site.jpg" alt="The Kiln and Co. site, with Tamsin Hext at the wheel." width="49%"></a>
  <a href="examples/kiln-and-co"><img src="examples/kiln-and-co/preview-brand-book.jpg" alt="The Kiln and Co. brand book 2.0." width="49%"></a>
</p>

The examples are plain HTML. Clone the repository, run `python3 -m http.server --directory examples` and open `http://localhost:8000`, because GitHub shows the source of an HTML file, not the page. Tidewater and Mallow Fenn need the server: browsers block script modules on a page opened as a file. CI measures the text contrast of all five, and uses the booking screen as a person would, with [`scripts/check_examples.sh`](scripts/check_examples.sh).

## The benchmark

Fastidious means to be the best design harness there is, and that has to be tested where it can lose. [`benchmark`](benchmark/README.md) sets six fixed briefs, rivals pinned to exact versions (plain Claude with no skill among them), blind judging, and the results a claim would need. Two practice runs are complete, [the first against its rivals](benchmark/results/practice-1.md) and [the second against its own earlier version](benchmark/results/practice-2.md). No final run is, so there is no claim to make.

## Fair questions

The short version is below. The [press release and FAQ](PRFAQ.md) covers who Fastidious is for and who it is not for, and answers the rude questions too.


**Will it replace a designer?** No. It needs someone who can tell a good answer from a plausible one, and it leaves the last word with you.

**Can it be wrong?** Yes. Passing every check means nothing banned was measured; it does not mean the work is good. That is why it also critiques its own screenshots, and why you choose at every fork.

**Is it faster?** Much faster than doing it all by hand. Slower than a prompt box, because it stops and asks you things.

## Tell us how it went

Run it on a real brief, then [open a project report](../../issues/new?template=project-report.yml). "What still looked like AI made it?" is the question that matters most. Be fastidious about it.

## References

The skills carry their full reading lists. These are the works cited above.

- Barthes, R. (1977) 'Rhetoric of the image', in *Image, Music, Text*. Trans. S. Heath. London: Fontana, pp. 32 to 51.
- Chandler, D. (2017) *Semiotics: The Basics*. 3rd edn. London: Routledge.
- Design Council (2019) [*Framework for Innovation: Design Council's Evolved Double Diamond*](https://www.designcouncil.org.uk/our-resources/framework-for-innovation/). London: Design Council.
- Dorst, K. (2015) *Frame Innovation: Create New Thinking by Design*. Cambridge, MA: MIT Press.
- Gentner, D. (1983) ['Structure-mapping: a theoretical framework for analogy'](https://doi.org/10.1207/s15516709cog0702_3), *Cognitive Science*, 7(2), pp. 155 to 170.
- Kress, G. and van Leeuwen, T. (2021) [*Reading Images: The Grammar of Visual Design*](https://www.routledge.com/Reading-Images-The-Grammar-of-Visual-Design/Kress-vanLeeuwen/p/book/9780415672573). 3rd edn. London: Routledge.
- MacLean, A., Young, R. M., Bellotti, V. M. E. and Moran, T. P. (1991) ['Questions, options, and criteria: elements of design space analysis'](https://dblp.org/rec/journals/hhci/MacLeanYBM91.html), *Human-Computer Interaction*, 6(3 and 4), pp. 201 to 250.
- Panofsky, E. (1939) *Studies in Iconology: Humanistic Themes in the Art of the Renaissance*. New York: Oxford University Press.
- Pugh, S. (1991) *Total Design: Integrated Methods for Successful Product Engineering*. Wokingham: Addison-Wesley.
- Rittel, H. W. J. and Webber, M. M. (1973) ['Dilemmas in a general theory of planning'](https://doi.org/10.1007/BF01405730), *Policy Sciences*, 4(2), pp. 155 to 169.
- Romaniuk, J. (2018) *Building Distinctive Brand Assets*. Melbourne: Oxford University Press.
- Schön, D. A. (1983) *The Reflective Practitioner: How Professionals Think in Action*. New York: Basic Books.
- W3C (2023) [*Web Content Accessibility Guidelines (WCAG) 2.2*](https://www.w3.org/TR/WCAG22/). W3C Recommendation.

## Licence and credits

Fastidious is released under the [MIT Licence](LICENSE). The crew and the film stack are fetched from their authors' repositories at install time and stay under their own licences; none of those projects is affiliated with Fastidious or has endorsed it. See [NOTICE.md](NOTICE.md).
