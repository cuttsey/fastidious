# How the pictures and film were made

Made through OpenRouter on 25 December 2026, for about US$2.88 in all: pictures with Nano Banana 3, films with Hailuo 3.

| File | Cost | Brief, in short |
| --- | --- | --- |
| `jumper-front.webp` | $0.12 | A chunky cream jumper laid flat, 4K |
| `jumper-back.webp` | $0.12 | Its back, from the first picture |
| `path.jpg`, and two pictures used only for the film | $0.38 | A headland made of wool; the cottage door; the room with a jumper on the needles |
| `path.mp4`, `path-small.mp4` | $1.82 | Two films of seven seconds, each between two of those pictures, joined. The phone version is cropped to follow the cottage |
| `nell.webp`, `dre.webp` | $0.25 | Two invented adults in the same jumper, on blue |
| `ball.webp` | $0.06 | One cream ball, dyed by the page |
| `sheep-*.webp`, `tuft.webp` | $0.13 | One sheet of eight poses of a felted sheep, on blue |
| `stitches-*.png`, `rib-*.webp`, `knit.webp`, `map.json` | none | Worked out from the pictures by `make/knit.py` and `make/cut.py` |

To make the files again, with the originals in `raw/`: `python3 make/knit.py raw/jumper.jpg raw/back.jpg site/media`, then `python3 make/cut.py raw site/media`, in that order.

Fonts are Jersey 10 and Aleo, both under the SIL Open Font Licence; the licences are in `site/fonts`.
