---
name: cast-director
description: Decides whether a site or brand needs a character or a hero object at all, which kind, and in what style, then fixes it on a model sheet so it stays the same everywhere. Derives three style options from the sign system and brand tokens (never from taste), picks a production route for each (drawn vector or Rive, a generated character sheet, a Blender model, a clear-case 3D gadget, an explained cutaway, a pixel sprite stack), and tests the chosen one for silhouette, small sizes, swap, motion and rights. Produces CAST.md. Use when someone asks for a mascot, a character, a guide figure, a hero object or a 3D hero, asks "should we have a mascot?" or "what style should it be?", or when a page needs one memorable thing at its centre.
---

# Cast director

Most generated sites have nothing at their centre. Where they do, it is the first character a model would draw for the category: the friendly robot for an AI tool, the rocket for a launch, the lightbulb for an idea, a glossy blob in the house purple. It looks finished and means nothing, and it changes shape from one page to the next because nobody fixed it.

A character or hero object earns its place when it carries the brand's one idea in a form people remember and can describe. Studios have long done this with a model sheet: one drawing that fixes the construction, proportions, expressions and colours before anyone animates, so every artist draws the same figure (Thomas and Johnston, 1981). Distinctive brand assets work the same way. They only pay back when they are used the same way for a long time (Romaniuk, 2018).

This skill decides whether the work needs a cast, chooses its kind and style from the brand's meaning, and writes the model sheet. It does not render anything itself. The production routes below do that, and `world-bible` keeps it consistent across a series.

## Where it sits in the pipeline

- **Runs:** in phase 4, after `identity-director` has set the register, idea and motif, and before `world-bible` writes its cast section. It also runs when someone asks for a mascot, character or hero object on an existing brand.
- **Reads:** `FRAME.md`, `POSITIONING.md`, `SIGN-SYSTEM.md` (myth, signature signs, channels), `IDENTITY.md`, `BRAND-SYSTEM.md` (type stems, shape tokens, palette, motion tokens), `BEAT-MAP.md`, and the person's `REFERENCES.md`.
- **Writes:** `CAST.md` from `templates/CAST.md`, the model sheet in `cast/`, and `cast/checks/` from `scripts/cast_check.py`.
- **Hands to:** `world-bible` (the cast entry, written to be repeated verbatim in prompts), `asset-director` and `fastidious-motion` (the brief and the model sheet as references), `blender-build` or `render-engineer` (route C, D and E builds), `motion-choreographer` (idle and action states), `iconography` (spot illustrations drawn in the same hand), `copy-director` (the character's voice, if it speaks) and `brand-book` (a Cast chapter).

## Working rules

1. **No cast is a valid answer.** Run the need test first. Most products do not need a mascot. Record "no cast" with the reason and stop.
2. **The cast comes from the meaning.** Every choice (kind, shape, material, colour, how it moves) must trace back to a line in `SIGN-SYSTEM.md` or `IDENTITY.md`. If you cannot say why in one sentence, it is decoration.
3. **Name the default first.** Before drawing options, write one line: "the default here is X" (the robot, the rocket, the blob, the cute animal named after the product). Do not offer X unless the meaning truly asks for it. When `antialgorithm` from the crew is installed, run its moves check so last project's escape does not become this one's default.
4. **Three options that differ in kind.** Different kinds of thing, different levels of abstraction, different routes. Never three colourways of one idea. The person chooses; record it with `option-ledger`.
5. **Fix it before you use it.** Nothing appears on a page or in a film until the model sheet is locked and the checks pass.
6. **Rights and respect.** Never draw or prompt for a known character, mascot or brand figure, or something a stranger would mistake for one. Never prompt with a living artist's name or imitate one recognisable living style. No real people. Record the source of every reference.
7. **Honest about making.** Record whether the cast was drawn, modelled, generated or commissioned.
8. **Write plainly.** British English, sentence case headings.

## Stage 0: The need test

A cast is worth making only when at least three of these hold. Write each answer in `CAST.md`.

- **It has a job.** It guides, carries state (loading, empty, success, error), demonstrates the product, or is the product.
- **It recurs.** It will appear in at least three places (hero, states, film, social, packaging), so it has room to become distinctive.
- **It embodies a signature sign.** `SIGN-SYSTEM.md` names a sign that becomes clearer as a figure or object than as type or colour.
- **The register allows it.** A character suits a playful or warm register. A serious register, such as finance, health or law, usually needs a hero object or nothing.
- **Someone will keep it.** The person will use it the same way for years. A mascot dropped after one campaign is wasted.

If fewer than three hold, write "no cast", say which skill carries the idea instead (type, colour, motion or a motif from `identity-director`), and stop.

## Stage 1: Choose the kind

| Kind | What it is | When it fits |
| --- | --- | --- |
| **Hero object** | One object at the centre of the page: the product itself, or a symbolic object (the loupe, the seed, the key) | The product is physical, has an inside worth showing, or the idea is a thing |
| **Character** | A figure with a personality that guides or speaks | The register is warm or playful, and the product has moments that need a guide |
| **Ensemble** | Several figures acting in one world | The idea is a story with people in it; hand straight to `world-bible` and use this skill only for the model sheets |

Write the brief: role, the job in each appearance, three personality traits each with the trait it must never slide into (warm, never cute; precise, never cold), and what it must never be.

## Stage 2: Derive three styles from the brand

Derive, do not pick. Fill the style derivation table in `templates/CAST.md` from the brand:

- **Abstraction:** where it sits between realistic and iconic. Simpler figures let more people see themselves in them; detailed ones read as someone specific (McCloud, 1993). Set this from the register.
- **Shape language:** curves or corners and their radius taken from the shape tokens; line weight from the type's stem weight; mass and proportion from the motif.
- **Palette:** a subset of `BRAND-SYSTEM.md`, three to five colours with roles. The accent goes where the meaning is.
- **Material and surface:** from `IDENTITY.md`'s material (paper, clay, glass, enamel, pixels, ink).
- **Motion character:** from the motion tokens. Heavy or light, snappy or slow, how it holds still.

From these, write five to eight candidate styles, then shortlist three that differ in kind. For each, name the production route (see `references/routes.md`), make one key image, and show the three side by side at full size and at 48 px. The person chooses.

## Stage 3: Write the model sheet

Fill the model sheet section of `templates/CAST.md` and make the sheet in `cast/`:

- **Construction:** the simple shapes it is built from, and its proportions in heads or units.
- **Views:** front, three-quarter, side and back for a character. For an object, the hero angle plus front, side, top, and an exploded or cutaway view if the route allows.
- **States:** for a character, a neutral pose, four to six expressions, and one pose for each job (pointing, waiting, celebrating, sorry). For an object, its states (closed, open, working, broken).
- **Scale:** next to body type and a button, so it never dwarfs or disappears into the interface.
- **Colour callouts:** hex for every area, from the palette.
- **Motion:** the idle loop and one signature action, with durations and easing from the motion tokens.
- **Do and never:** five of each, with pictures.
- **Prompt core:** for generated routes, the fixed paragraph every prompt starts with, and the negative list. This goes into `WORLD-BIBLE.md`'s cast section word for word.

## Stage 4: The checks

Export every view on a transparent background, then run `python3 scripts/cast_check.py cast/views/ --palette "#hex,#hex,..." --out cast/checks/`. It needs Pillow, and it warns when a view sits on a shadow or gradient, because that silhouette cannot be trusted. It makes a silhouette sheet, a small-size sheet at 128, 64, 48 and 24 px, and reports each view's colour share on the palette and how alike the silhouettes are in proportion. Then look at both sheets.

- **Silhouette test:** filled solid black, each view is still recognisable, and the pose reads without detail.
- **Small-size test:** recognisable at 48 px, which covers avatars, app icons and favicons, and still distinct at 24 px.
- **Consistency test:** the views share proportions and colours. The script flags any view whose height-to-width ratio or palette share is far from the rest.
- **Swap test:** it could not sit unchanged on a competitor's site.
- **Default test:** it is not the line written in working rule 3.
- **Motion test:** the idle loop and the signature action feel like the personality traits, and both respect `prefers-reduced-motion`.
- **Accessibility test:** it never carries meaning alone. Every state it shows also has text.
- **Rights test:** a fresh critic, shown only the sheet, cannot name an existing character, mascot or brand it looks like.

Write the results in `CAST.md`. A failed test sends the work back to Stage 2 or 3.

## Anti-patterns

- A mascot because the category has mascots.
- The robot, the rocket, the lightbulb or the blob.
- A character redrawn from scratch on every page, so it is never the same twice.
- A 3D hero that only spins, with nothing to show inside it.
- A style chosen from a trend gallery, with no line back to the brand.
- A character doing a button's job, or carrying an error message with no text.
- Detail that disappears below 64 px.

## Files

- `templates/CAST.md`: the need test, brief, style derivation table, model sheet and check results.
- `references/routes.md`: the production routes, what each needs, its licence and when to choose it.
- `scripts/cast_check.py`: silhouette and small-size sheets, palette share and proportion consistency (Python 3 and Pillow).

## References

- Bancroft, T. (2006) *Creating Characters with Personality*. New York: Watson-Guptill.
- McCloud, S. (1993) *Understanding Comics: The Invisible Art*. Northampton, MA: Tundra.
- Romaniuk, J. (2018) *Building Distinctive Brand Assets*. Melbourne: Oxford University Press.
- Thomas, F. and Johnston, O. (1981) *The Illusion of Life: Disney Animation*. New York: Abbeville Press.
