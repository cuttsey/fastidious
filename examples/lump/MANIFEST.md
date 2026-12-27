# Sources, licences and costs

Every picture and film was generated for this page through OpenRouter on 26 December 2026. Spend was US$4.46 in all, including rejected attempts: $2.64 for pictures and $1.82 for two films. `make/prompts.json` holds the prompt and cost of each one kept.

| Files | Made with |
| --- | --- |
| Valley, hills, props, letters, characters, tools, tubs, kitchen | GPT Image 2.6, one style sheet passed to every picture as a reference |
| `tub.mp4`, `bed.mp4` and their picture sheets | Hailuo 3, seven seconds each, from a first and last frame |
| `lump.js` | `make/lump.src.js` with three.js (MIT), bundled with esbuild |
| `homing-mark.js`, `mark.js` | The Fastidious part of the same name (MIT), and the lines that start it |
| `fonts/*` | Modak and Baloo 2, SIL Open Font Licence; the licences are beside the fonts |

The characters are original. The style came from a reference picture supplied for the project, which is not included here.

## Making the files again

1. `python3 make/page.py site/index.html` writes the page.
2. `python3 make/prepare.py <raw pictures> site/media` enlarges, cuts out and saves the pictures.
3. `python3 make/films.py <films> site/media` prepares the films and the phone sheets.
4. Bundle `make/lump.src.js` with esbuild as a browser global called `lumpKit`.
