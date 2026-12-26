# How the pictures and films were made

New pictures were made through OpenRouter on 26 December 2026 with Nano Banana 3, for about US$1.96 in all.

| File | Brief, in short |
| --- | --- |
| `lightstick`, `disc`, `trainer`, `megaphone`, `camera`, `charms`, `box`, `letter`, `poster`, `beads`, `tambourine`, `pass` (`.webp`) | Two sheets of six album objects, on blue |
| `turn-*.webp` | Five views of each member, from the line-up picture |
| `hands.webp`, `rail.webp`, `show.webp`, `vend.webp`, `popup.webp`, `truck.webp`, `screen.webp` | The clink, clothing, the concert and four places in Seoul. A car maker's badge on the truck was painted out, and the street screen's art is the book's own poster |
| `*-dance`, `*-jump`, `*-bow`, `can-*`, `label-*`, `splash`, `dew` (`.webp`) | From `examples/jjan`; costs are in its manifest |
| `flat-*.webp` | The printed characters, cut from the can labels |
| `site/logo/*.svg` | Traced from the can's lettering by `make/logo.py` |
| `laptop.mp4`, `phone.mp4` | The real Jjan website, recorded and filmed by the `supermock` skill. No cost |

To cut them again, with the originals to hand: `python3 make/cut.py RAW JJAN_RAW site/media`.

`can.js` is the 3D can from `examples/jjan`, which holds three.js (MIT). Fonts are Mochiy Pop One, M PLUS Rounded 1c and Jua, under the SIL Open Font License; the licences are in `site/fonts`. The five flavour colours are Coolors' Sherbet palette.
