# Sources, licences and costs

Every picture and film was generated for this page through OpenRouter on 26 December 2026. Spend was US$4.30 in all: $2.48 for 38 pictures and $1.82 for two films. `make/prompts.json` holds the prompts.

| Files | Made with |
| --- | --- |
| Bus, houses, landscape, passengers, props, lettering | GPT Image 2.6, one style picture and one finished piece passed to every request as references |
| `cave.mp4`, `whale.mp4`, their stills and their picture sheets | Hailuo 3, seven seconds each, from a first and last frame |
| `still-*.webp`, `first-*.webp` | Photographed from the ride itself |
| `sound-kit.js`, `homing-mark.js` | The Fastidious parts of the same names (MIT) |
| `fonts/*` | Londrina Solid and Delius, SIL Open Font Licence; the licences are beside the fonts |

The characters and places are original. The style came from a reference picture supplied for the project, which is not included here.

## Making the files again

1. `python3 make/prepare.py <raw pictures> site/media` cuts the sheets into pieces, enlarges them and separates the bus from its wheels and glass.
2. `python3 make/films.py <films> site/media` prepares the films, their stills and the phone sheets.
3. Serve `site` on port 8123, then run `node make/stills.js site/media` and `node make/first.js site/media`.
