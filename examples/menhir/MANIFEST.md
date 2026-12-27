# Sources, licences and costs

Every picture and film was generated for this page through OpenRouter on 26 December 2026. Recorded spend was US$8.64 in all: $4.87 for pictures, including drafts that were not used, and $3.77 for five films. `make/prompts.json` holds the prompts for what is on the page.

| Files | Made with |
| --- | --- |
| `r1-*`, `r2-*`, `r3-*` | Gemini Nano Banana 3. Each suit was drawn once, then cut out, stripped to its frame, redrawn as animation and colour-coded by part, always in the same pose |
| `t1-*`, `t2-*`, `t3-*` | Hailuo 3: five seconds of each head turning, from a first and last picture, with the background removed |
| `wake.*`, `jump.*` and their picture sheets | Hailuo 3, seven seconds each |
| Places, works, panels and lettering | Gemini Nano Banana 3 |
| `rig.js`, `page.js`, `data.js` | Written for this page |
| `sound-kit.js`, `homing-mark.js` | The Fastidious parts of the same names (MIT) |
| `media/mark.svg` | The lettering traced as flat plates for the header and footer, drawn by `make/mark.py` |
| `fonts/*` | Big Shoulders Stencil, one letter of Big Shoulders, and B612, SIL Open Font Licence; the licences are beside the fonts |

The suits, places and people are original. The request came with reference pictures of an existing series; they are not included here, and no name, character or design from it is used.

## Making the files again

`python3 make/prepare.py <raw pictures> <raw films> site/media` cuts out the parts, finds the joints and paint, and prepares the films. Add job names, such as `robot1 turn1 wake`, to make only those.
