# Sources, licences and costs

## Works shown

Scans from The Metropolitan Museum of Art are CC0. Object numbers are in each address, `metmuseum.org/art/collection/search/<number>`.

| File | Work | Source | Licence |
| --- | --- | --- | --- |
| `hands` | Cueva de las Manos, Argentina | Wikimedia Commons, photograph by Mariano Cecowski | CC BY-SA 3.0; the crops here are under the same licence |
| `tablet` | Student exercise tablet | The Met, 321878 | CC0 |
| `taurus`, `pegasus` | al-Sufi, Book of the Images of the Fixed Stars | The Met, 446297 | CC0 |
| `astrolabe` | 'Umar ibn Yusuf, 1291 | The Met, 444408 | CC0 |
| `vitruve` | Leonardo, Vitruvian Man | Wikimedia Commons, photograph by Luc Viatour | Public domain |
| `idia` | Pendant mask of Iyoba Idia | The Met, 318622 | CC0 |
| `pearl` | Vermeer, Girl with a Pearl Earring | Wikimedia Commons, from the Mauritshuis | Public domain |
| `piano` | Cristofori, 1720 | The Met, 501788 | CC0 |
| `wave` | Hokusai, Under the Wave off Kanagawa | The Met, 45434 | CC0 |
| `moon` | Whipple, The Moon | The Met, 262301 | CC0 |
| `starry` | Van Gogh, The Starry Night | Wikimedia Commons, Google Art Project | Public domain |
| `earth` | The Blue Marble | NASA, by way of Wikimedia Commons | Public domain |
| `record` | The Sounds of Earth | NASA, by way of Wikimedia Commons | Public domain |
| `hole` | Messier 87 | Event Horizon Telescope Collaboration | CC BY 4.0 |
| `vesalius` | De humani corporis fabrica, 1555 | The Met, 358129 | CC0 |
| `wheat` | Van Gogh, Wheat Field with Cypresses | The Met, 436535 | CC0 |
| `noteg` | Lovelace, Note G | Wikimedia Commons | Public domain |

## Generated

Made through OpenRouter on 26 December 2026, for US$4.04 in all: five pictures with Nano Banana 3 ($0.40, one of them not used) and four films of seven seconds with Hailuo 3 ($0.91 each). Each film begins on the scan and ends on the picture.

| File | Brief, in short |
| --- | --- |
| `sea-b.webp`, `sea.mp4` | The same wave as a real one, with a hinged wave machine in the trough |
| `body-b.webp`, `body.mp4` | An invented adult in the same pose, looking at a bone-white prosthetic arm |
| `land-b.webp`, `land.mp4` | The same field for real, planted in strips between olives and flowers |
| `sky-b.webp`, `sky.mp4` | A night sky with stars where the red dots are, over three observatory domes |

The stills are the last frame of each film.

## Making the files again

`python3 make/prepare.py <raw folder> site/media` cuts the scans and writes `site/shapes.js`. `sh make/films.sh <raw films> site/media` prepares the films for scrubbing. `python3 make/sheets.py <raw films> site/media` cuts the frames for phones. `node make/static.js <address> site/index.html` writes the lists into the page.

Fonts are Jost and Libertinus Serif, both under the SIL Open Font Licence; the licences are in `site/fonts`.
