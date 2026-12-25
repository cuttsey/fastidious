# How the pictures were made

Made through OpenRouter on 25 December 2026 with Nano Banana 3, for US$1.55 in all. The later pictures were given the first one as a reference, which is what keeps the characters the same.

| File | Cost | Brief, in short |
| --- | --- | --- |
| (reference) | $0.06 | The five members side by side, soft vinyl toys in cropped jackets |
| `<member>-dance`, `-jump`, `-sing`, `-bow` | $0.33 | Five sheets of four poses on a flat colour, cut out by `make/cut.py` |
| `label-*.webp` | $0.34 | Flat can labels, everything important in one narrow column. Yuja first, then the other four on its layout. Joined at the back by `make/labels.py` |
| (not used, except as references) | $0.35 | A first set of labels, too wide: the character ended up round the side of the can |
| `stage.webp` | $0.13 | The empty stage set, 4K |
| `splash.webp` | $0.14 | The opened can in splashing soda, 4K |
| `crowd.webp` | $0.06 | The audience from behind |
| `card-*.webp` | $0.13 | Five selfies in one 4K picture, then cropped |
| `can-*.webp`, `dew.webp` | none | Rendered from the page's own 3D can; drops drawn by `make/dew.py` |

`site/can.js` is `make/can.src.js` bundled with three.js 0.170 (MIT): `npx esbuild make/can.src.js --bundle --minify --format=iife --global-name=jjanCan --footer:js="window.jjanCans=jjanCan.default;" --outfile=site/can.js`

`site/index.html` is written by `make/page.py`. Fonts are Mochiy Pop One, M PLUS Rounded 1c and Jua, all under the SIL Open Font Licence. Jua is cut down to the syllables used.
