# The standard to expect by default

A page that sells or shows something reaches this level on an ordinary request, wherever Fastidious runs. Nobody should have to ask for it. Once your own look is chosen, see the five pages in [`showpieces/`](showpieces/), because words undersell the finish: [Jjan](showpieces/jjan.jpg), [Purl](showpieces/purl.jpg), [Kestle Tern](showpieces/kestle-tern.jpg), [How to be Jjan](showpieces/jjan-brand-book.jpg) and [Ibid.](showpieces/ibid.jpg). How each was made is in `showpieces.md`. They set a level of finish, never a look to copy, and they share habits you must not inherit (`python3 fastidious/scripts/kin.py avoid`): a solicitor or a clinic meets the same nine points quietly.

1. **An idea that changes everything.** One sentence from the subject that decides the layout, words and controls. Jjan means "cheers" and "ta-da", so a soda became a pop group and the visitor makes the noise.
2. **The product itself, large, first.** On the first screen, big enough to want, and in the hand: turned, opened, worn, driven or used. Choose live 3D when people would pick it up, film when it moves, photography when its surface is the point. Give it one touch nobody expects, such as condensation that rubs off.
3. **Pictures made for this page.** Generate at the highest size the model offers, then export at twice the size shown. Every picture is made from the same first design, so the product and its people never change. Ask once for a spending limit before any paid picture, and record each cost. Without a limit, use free photographs or draw in code, and say so. `asset-director/references/picture-recipes.md` holds the prompts that worked.
4. **One set of colours.** Choose the palette first and generate the pictures into it, or take it from the picture. `colour-director/scripts/picture.py` checks that they agree. Colour fills whole areas; it is not saved for buttons.
5. **Lettering that belongs to the subject.** The page's loudest words share their shape and treatment with the product. Nothing looks like a theme with the logo changed. When the logo itself is that lettering, **the same drawing is the logo everywhere**: it leaves the first screen and arrives in the header, never in both at once (`parts/homing-mark`). Draw a simpler version for small sizes and a one-colour one for the footer; never type the name in its place.
6. **A choice that changes the world.** Picking a flavour, paint or room changes the product, the light, the accents and everything after it, down to the basket or form.
7. **Every section is a different event.** Each has its own composition and something to do, and one of them is worth showing to a friend. No two neighbouring sections share a layout.
8. **It ends in a real task.** The basket, booking or form has true limits, errors in the page's own voice and a confirmation. Samples and invented facts are labelled.
9. **The same care everywhere.** Phones get their own arrangement. Reduced motion, no script and no WebGL each get a composed page. Sound waits to be asked for.

## The gate

`gates.py` runs `standard-check.js`, which measures what can be measured of these points: how much of the first screen is picture, whether it answers a hand, how sharp every picture is, how far a choice reaches, whether the logo on the first screen is the one in the header, whether neighbouring sections repeat, and what is left without JavaScript or WebGL. All five showpieces pass it. A clean, accessible, dull page fails it. A FAIL means the point is missing, so build it; never argue with it in the rationale. Only a working tool, a document or a wireframe is exempt: run `gates.py --plain` and say why.

## Before showing it

The gate cannot judge an idea or taste, so look. See the first screen at twice the size, and one cut-out edge, one label and one piece of lettering up close. See 390, 820 and 1440 pixels. Set the first screen beside the pictures in `showpieces/`: if yours is the weakest of the five, it is not finished. Then ask of each point above whether it is **there**, not whether it was attempted. If one is missing, build it or say plainly which and why.

What it cost, as a guide: Jjan took about 20 generated pictures for US$1.55, a page of 4 MB, and a can that adds 0.7 MB after the first screen is up.
