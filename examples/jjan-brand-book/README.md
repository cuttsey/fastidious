# How to be Jjan: a worked brand book

The brand book for the invented soda in [`examples/jjan`](../jjan), made with the `brand-book` skill. The brand, the group and every place shown are made up, and the book says so.

**The idea.** A pop group's brand book arrives the way a debut album does: as a box of things. The cover is the box tipped out on a table. Each object can be picked up, and each opens a chapter. Chapters are tracks, and a player along the bottom says where you are. Choosing a favourite member recolours the book.

| Track | What it settles | What you can do there |
| --- | --- | --- |
| 1 The letter | What Jjan stands for, and how it behaves | Read it |
| 2 The fan chant | Voice, words to use and avoid | Press a line and hear it go off key |
| 3 The stickers | Logo versions, clear space, sizes, misuse | Stick the mark on five grounds and get a verdict |
| 4 Official colours | Values, proportions, readable pairs | Copy a colour from a tube of soda |
| 5 Loud lettering | Three typefaces and their jobs | Set your own words and save them |
| 6 The members | Order, heights, features, never-dos | Turn each one round and make them jump |
| 7 The can | Label layout | Run along the flat label while a live 3D can turns to match |
| 8 The photobook | Picture rules | Turn five pages, open the notes, look through a lens |
| 9 The fold-out poster | Layout in every shape | Make a poster, drag it to any shape, save it, hang it in Seoul |
| 10 The dance steps | Four movements with times and curves | Play them |
| 11 The single | Tempo, chords, the clink | Mix the parts |
| 12 Secret signs | Five signs that work without the logo, eight icons | Try each |
| 13 The tour | The rules at full size | See your own poster on a street screen |
| 14 The encore | Files, owners, open questions | Pack a real zip |

**Stamps.** Every rule is marked Settled, Suggested or To decide. `BRAND-BOOK-GAPS.md` lists what a person still has to choose.

**The mark.** The can's lettering was a picture, so there was no logo file. `make/logo.py` traces it into clean outlines, in eleven versions.

**One poster, every shape.** `poster()` in `book.js` holds the layout rules once. The maker, the street screen and the six files in the zip all come from it.

**Fallbacks.** With reduced motion everything stands in its last pose. Without JavaScript the rules, values, logo files and pictures are all there, and the tools are left out. Without WebGL the colours are flat and the can is a picture. Sound starts only when asked for.

**Weight.** About 14 MB in all, most of it large pictures and two films that load as you come near them. Frame rate has not been measured on a real phone or graphics card.

`make/page.py` writes the page, tokens and icons. `make/cut.py` cuts the pictures. The fonts are inside `book.css`, because some servers send font files without a type. Raise the `?v=` numbers in `make/page.py` when a file changes.

**Reasons on file.** Cream `#fff8e1` is the pale printed on the can, used for paper and quiet chapters. The soft light behind the cover is the lamp over the table.

Run it with `python3 -m http.server -d site`.
