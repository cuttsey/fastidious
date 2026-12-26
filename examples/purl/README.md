# Purl: a worked example

A website for an invented Cornish knitwear maker. The brand, its people, prices and figures are made up, nothing is sold or sent, and the page says so.

**The idea.** The page is one piece of knitting. A small picture holds the design, one pixel for each stitch, and a shader draws it with photographed wool. Headings, borders, hills and stars are all stitches, and a knitter's row counter shows how far down you are.

| Moment | How it works |
| --- | --- |
| Say it in wool | Type a word and it is knitted into the jumper, row by row. Drag the wool and it stretches; the button turns it round; the loose thread unravels it, and letting go knits it back |
| Meet Dilys | A felted sheep who walks, grazes, runs from a fast pointer and answers a click. The third click has consequences |
| The thread | A film that follows the scroll along a path of yarn, from the headland to the needles |
| Pick a yarn | Six balls with weight. Choosing one knits the page again, from the top of the screen down |
| Suits you | Two people wear whatever you wrote, stitch for stitch, in opposite colours |
| Cast on | A chart to draw on, by hand, touch or keyboard; bands, size and name tape; real errors and a confirmation |
| Do not pull | The loose end undoes the page |

**How the stitches are found.** `make/knit.py` reads the regular pattern of stocking stitch in a photograph and works out which column and row every pixel belongs to. That is why letters follow the folds and end on whole stitches. `make/cut.py` does the same for the two portraits.

**Lettering without waiting.** `site/letters.js` holds the heading face as stitches, written by `make/letters.js`, so knitted words do not depend on a font loading. Both fonts are also inside `site.css`, because some servers send font files without a type. Raise the `?v=` numbers in `index.html` when you change a file.

**Look.** The yarns are the colours on the shelves in the last picture of the film: Postbox, Thrift, Gorse, Hedge, Harbour and Fleece. Headings are Jersey 10, a pixel face whose squares become stitches. Reading text sits on woven labels in Aleo.

**Limits.** A line holds about six letters. Six-letter words lose a column from each wide letter to fit, as they would on squared paper. The people's jumpers are narrower, so words there are trimmed a little more.

**Fallbacks.** With reduced motion nothing moves on its own, colours change at once and the film becomes a picture with four labels. Without WebGL or JavaScript the page keeps its colours, a knitted texture and real headings, with a plain cream jumper. Sound starts only when asked for.

**Weight.** The film is 9.6 MB, or 4.5 MB on phones, and is fetched only as you come near it. Frame rate has not been measured on a real graphics card or phone.

**Reasons on file.** Cream `#fffdf7` is squared chart paper and the fields people write in. The one slow loop is a sheep breathing in her sleep.

Run it with `python3 -m http.server -d site`. `MANIFEST.md` lists every picture and its cost.
