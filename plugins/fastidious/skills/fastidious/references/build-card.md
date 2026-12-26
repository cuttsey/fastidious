# The build card

The full route for one page or one screen, on one card. It gets you to a first build quickly, so that most of the work can go into `enhance-loop.md`, which is where the page becomes extraordinary. Read that file too, before you design. The specialists remain the authority: open one when a trigger below sends you there, and never "to be thorough".

Reading has a price. Every file opened stays in the session and is paid for again on each later turn.

## How to read

- This card, `the-standard.md`, `enhance-loop.md` and the brief, then design. Look at the pictures in `showpieces/` too. Open at most **five** more skill files in the whole build, each for a named trigger.
- One file per command, and only the section you need (`grep -n '^#' file`, then that range). Never read the whole skills folder.

| Open this | Only when |
| --- | --- |
| `interface-director/SKILL.md`, sections 2 to 5 | People enter, compare or decide something on the screen |
| `detail-craft/references/recipes.md`, one recipe | You have chosen a moment and want its tested code |
| `asset-director/references/picture-recipes.md` | The page needs pictures, which it almost always does |
| `fastidious/references/showpieces.md`, one entry | You want to see how a page like this one was made |
| `render-engineer/SKILL.md`, its first two sections | The page has a showpiece scene, which it usually should |
| `render-engineer/references/photographed-worlds.md` | The scene shows a real place, material or thing, and a generator or photographs are to hand |
| `fastidious/references/stacks.md`, one section | The project uses React, Vue, Svelte, a site builder or a native app |
| `fastidious/references/formats.md`, one section | The job is a deck, a banner, a social post or an app screen |
| `detail-craft/references/immersive-tier.md`, one section | The idea needs sound, film or real 3D |
| `identity-director/SKILL.md` | The job includes a logo or identity |
| `iconography/SKILL.md` | The page needs four or more icons or drawn motifs |
| `copy-director/references/devices.md` | The headline is still ordinary after three tries |
| `motion-choreographer/SKILL.md` with `gsap-scrolltrigger/SKILL.md` | More than half the sections are scroll scenes |
| `studio-conductor/SKILL.md` | The job is bigger than this card: a brand, a campaign, a film, several page types |

## 1. Frame it (a few minutes, half a page)

Write `BRIEF.md`. When you can ask the person, ask once, together with the working personality. When you cannot, decide and mark the assumption.

- **The real problem**, in one sentence. Question the brief: what would make this fail even if it looked lovely? What does the visitor doubt?
- **The person** arriving, where they are and in what light, and the one thing they should do.
- **The personality:** three to five traits, each with what it permits and what it rules out. This is the product.
- **Facts given, facts missing.** Never invent proof, prices, names, quotes or numbers. Mark sample data as sample data on the page.
- **The idea:** write six, from the subject's name, verb, promise, places, objects and rituals. Skip the first picture anyone would think of. Keep two that differ in idea, then choose. State it as "On this page, [the subject's own thing] becomes [the device]." If a competitor could say the same sentence, keep looking.

The strongest device is usually the subject's own thing doing the page's real job: a contents page that is the menu, a till receipt that is the price list.

## 2. Decide the look from the subject

**Search before you choose.** `python3 fastidious/scripts/catalogue.py "<the job in a sentence>"` offers three mixes of style, Coolors palette and type. `--use a/b/c` prints the CSS; `--page <folder>` lets the person choose on a full-screen picture.

**One set of colours.** The page takes its colours from the picture (`colour-director/scripts/picture.py read`) or the picture is regraded into the palette (`picture.py grade`). `picture.py agree` must pass. A style must change how the picture is made (ink, glass, cut paper), as well as the type beside it.

**Avoid the model's own house style.** Hard, never: glowing orbs, frosted glass, gradient headline text, one fancy italic or coloured word in a headline, emoji as icons, a centred hero with a pill button, the same rounded shadowed card for everything, dashboards of nested outlines, invented proof. Only with a written reason: cream grounds, terracotta, framework purple, near-black with one neon accent, tracked-out capitals over sections, mono for labels, pill shapes, coloured side borders, marquees, live dots, icons in tinted tiles, "01 / 02".

**Colour.** Take a set from the subject's own materials and light, never one favourite at a time. Every colour has a job: ground, surface, text, one accent for action, signals apart from it. Fill whole areas with it. One loud colour leads where the subject is calm; a joyful or edible one can carry five, each with its own job. Wide range of lightness, tinted lights, darks with a hue. Not the category's code. Stakes set the volume: quiet where people risk money or health, loud where they make things. Write `colour/tokens.json` as `{"colours": {...}, "pairs": [...]}` and run `python3 colour-director/scripts/palette.py check` on it once.

**Type.** One display face whose history fits the subject and one plain companion; a third only for a real job. Load only from the catalogue's pairings or this list (OFL, all on jsDelivr as `https://cdn.jsdelivr.net/npm/<package>@5.3.0/<file>.css`):

| Not in the catalogue | Package and file |
| --- | --- |
| Bagnard, Bagnard Sans: craft, inscription | `@fontsource/bagnard/400`, `@fontsource/bagnard-sans/400` |
| Aleo, Bitter: slab warmth, trade | `@fontsource-variable/aleo/wght`, `@fontsource-variable/bitter/wght` |
| Spectral, Libertinus Serif: long reading | `@fontsource/spectral/400`, `@fontsource/libertinus-serif/400` |
| Oranienbaum, Norwester: poster, railway sign | `@fontsource/oranienbaum/400`, `@fontsource/norwester/400` |

The version goes after the package name: `.../npm/@fontsource/bagnard@5.3.0/400.css`. More faces are in `font-registry`. Never a system face, never two display faces arguing. `font-synthesis: none`. Body at least 16px, 45 to 75 characters a line, `tabular-nums` for figures people compare. Use one unforgettable event in type, and break display lines by hand.

**Shape, edge, material.** One brand shape used everywhere, and every change from one section to the next designed.

**Pictures before page.** Follow `asset-director/references/picture-recipes.md`. Agree a spending limit, make the first design until it is right, make everything else from it with the palette's hex codes in the prompt, cut out with `asset-director/scripts/cutout.py`, and export at twice the size shown. `asset-director/scripts/pictures.py` keeps to the limit and records each cost. With no picture tool and no photographs, draw in code and say what a connected tool would add.

## 3. Write the words first

- One line a stranger could repeat opens the page; it returns, or is answered, at the close.
- Plain, specific, calm. Under 20 words a sentence. No em dash, no "not X, it's Y", no "elevate, unlock, seamless", no exclamation marks.
- Answer the visitor's doubts in the order they arise, before the ask. State price, limits and who it is not for early.
- Name the action for what happens ("Send the application"). Write the errors, empty states, confirmation and footer in the same voice, with the facts kept plain.

## 4. Choose the details

- **One showpiece, and the moments around it,** all in one world. Pace them so each lands. Each has a finished still state for reduced motion and no JavaScript, and its own phone composition.
- **Start it moving on day one.** `python3 fastidious/scripts/direct.py "<the job in a sentence>"` gives three scene combinations, and `--start site` writes a page that runs them with stand-in scenery. Choose for the subject, rename everything in its terms, and mix parallax, film, 3D and shaders freely within one world.
- **The showpiece** is an object or scene from the subject, large, on the first screen, finished to poster standard and there to be handled. Cut the words around it until nothing competes. In a tool used daily it is the working picture itself, responding as the real thing would.
- **Always, from the first version:** one hover gesture from the subject's world, mirrored on focus; a scrollbar in the brand's colours; and on brand pages with a fine pointer, a cursor from the subject's world that says what a click does. A working tool keeps the native cursor over fields, tables, charts and controls.
- One easing and one set of durations. Animate only transform, opacity, clip-path and mask. Nothing pops: selecting, opening, failing and succeeding all move.
- Sound starts only from a gesture, with a visible switch. Stop drawing loops when nothing changes or the scene is off screen.
- Weight: about 300 KB before the first picture and the main action appear. The showpiece may then stream in behind a composed still. Never cut its finish to save weight; compress, stage and step down by device.

For a page that sells or shows something, meet the nine points in `the-standard.md` without being asked. `parts/printed-can` puts a product in the hand and `parts/sound-kit` gives things their sound.

## 5. Build it whole, then enhance it

Write the page complete, with real copy, every state, both widths and the fallbacks, in one pass. Use separate files for structure, style and script. From here, work in small patches, one object at a time.

- Semantic HTML first. Real buttons, links, labels, headings in order, one `h1`.
- A control is announced by the words it shows. Add hidden words after them; do not replace them with an `aria-label`.
- Every form: labels above, `autocomplete` on personal details, submit always enabled, errors beside the field and announced, nothing typed is ever lost, no message that moves the button while it is being pressed.
- Targets 24 pixels at the very least and 44 for thumbs. No sideways scroll at 320 pixels. Text contrast 4.5:1, or 3:1 when large, on the pixels really behind it.

## 6. Look, then run the gates together

```bash
python3 fastidious/scripts/gates.py site/ --out .gates
```

It serves the folder, runs every automatic check at once, the standard included, in a minute or two, prints only what needs a decision, and saves the pictures. Do not run the checkers one by one, write your own server or screenshot script for this, or wait on one gate at a time.

1. **Look first.** Open the four pictures. Ask: does it perform the idea? Could it be any competitor's? Is anything ugly, crowded, empty or clipped? Would it be the weakest beside the pictures in `showpieces/`? List everything wrong, then mend it all in **one** patch.
2. **Use it** as the visitor: the whole task, on a phone width, with the keyboard, with a mistake, with the worst-case data.
3. **Mend the gates' FAILs** in the same patch. `standard` says which of the nine points is missing; build the thing, never explain it away. `--plain` leaves it out, for a working tool, document or wireframe only. Keep a warning only with a line in `DESIGN-RATIONALE.md`.
4. **Run the gates again** after the last change. Never hand over on an old run.

These steps clear faults and no more. Go on to `enhance-loop.md` and stay in it until its stop test passes; run the gates again at the end and whenever a round changes structure. If separate agents are available, give one fresh critic the pictures, the brief and `default-detector/references/tells.md`, and ask: does this look like a model made it, and what is weakest? If they are not, say the critic did not run.

## 7. Hand over

One file, `DESIGN-RATIONALE.md`, about a page: the idea and why it won; for each signature moment the personality it shows, what was rejected, how you would test it, who it might fail and its cost; warnings kept; assumptions to confirm; what was not done. Write `STUDIO-STATE.md` with `Route: card` so the work can grow into the full route.
