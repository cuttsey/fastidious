# Lump: a worked example

A shop for one tub of soft clay. The shop, its prices and its residents are made up, nothing is sent, and the page says so.

**The idea.** The page is made of what it sells. The first thing on it is a live lump of clay in a bad mood. You pull it about, choose its colour and its face, and that same lump walks through the page, sits on the tub in the shop and goes in when you order.

| Moment | How it works |
| --- | --- |
| The lump | A real 3D body that dents, stretches and stays that way. A press leaves a thumbprint. Its eyes follow the pointer |
| Five clays | Choosing one repaints the valley, the hills, the tub, the slab and the controls |
| The walk | Hills, trees and flowers pass at different speeds while the lump walks. Every one of them does something when pressed |
| The tub | A film moved by scroll: the lid comes off and somebody climbs out |
| The slab | A sheet of the same clay with six tools. What you press into it is printed on the label of your tub |
| Residents | Six characters in a mood. Tickle all six and a free cherry goes into the order |
| The order | Name, clay, count, email and postcode, with errors in plain words. The lump drops into the tub |
| Bedtime | A second film takes the whole valley from day to night |

**Look.** Flamingo, coral and sky come from the generated pictures. Everything you press is leaf green, the one colour in the valley that stands against pink clay. Headings are Modak, a face as fat as dough and named after a dumpling; text is Baloo 2, from the same foundry. Buttons are pressed lumps, no two corners alike, and the tools stand on a clay shelf along the foot of the page. It first shipped with yellow buttons and floating panels, and was restyled because other examples had the same.

**One logo.** The four clay letters roll up into the header one after another, and the menu budges over to let them in.

**Fallbacks.** With reduced motion the walk stands still as four short notes. Without WebGL the lump is a picture. Without JavaScript the whole page can still be read. An upright phone gets each film as 32 frames on picture sheets.

**Limits.** The live lump is a little plainer than the painted characters beside it. The films are 4 and 7 MB on wide screens, fetched as you come near them. Frame rate has not been measured on a real phone or graphics card.

Run it with `python3 -m http.server -d site`. Edit `make/page.py` and `make/lump.src.js`, not the files they write. `MANIFEST.md` lists sources and costs.
