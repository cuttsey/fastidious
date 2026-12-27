# The slow bus: a worked example

One small blue bus, one unhurried day, driven by scrolling. The bus, its stops and its passengers are invented.

**The idea.** The scroll is the road. A toy-sized bus leaves the breakfast table, passes behind a curtain into a crooked town, and keeps going until everybody is asleep under a moon in a nightcap. Speed is never rewarded; stopping is.

| Stop | What happens |
| --- | --- |
| The table | The bus is as big as the teacup. Milk, toast and marmalade go by like buildings |
| Dawdle | Leaning houses, washing lines and a hill town, on five layers |
| The lanes | A real hill road: the bus tilts, its wheels follow the ground and it rains for a while |
| The pass | Snow, pines and a mountain with a sleepy face, ending in a tunnel |
| Inside | A film moved by scroll: the bus wakes a dozen little rooms full of moles |
| Slack Sands | A sunset that deepens as you drive, with a lighthouse sweeping round |
| The late ferry | A second film: a raft, a sunset, and then something large underneath |
| Nod | Camp fire, stars and everyone you picked up. Whoever you missed has caught the later bus |
| The postcard | Pick a view, write to somebody and keep a picture that names your passengers |

**Little things.** Every ink line is redrawn six times a second with a slight wobble. More than 70 different things answer a press, most with something to say. The horn scatters the birds. Four seasons repaint the trees, hills and town, spreading outwards from the bus. The bus can drive itself. The radio plays a waltz made in code and is off until asked for.

**Look.** The controls are the bus. Buttons, clock and stop names are lengths of black destination blind between two rollers; the dashboard and the postcard desk are the blue of its paintwork. Headings are Londrina Solid, drawn from street lettering in São Paulo; text is Delius, a comic letterer's hand. It first shipped with yellow buttons and paper cards, and was restyled because other examples had the same.

**How it is made.** `site/world.js` says what stands where. `site/ride.js` is a small WebGL engine that draws it, with no library. `site/page.js` ties it to the scroll.

**One logo.** The title shrinks into the corner as the bus pulls away, rides along beside the stop signs, and signs off in the footer.

**Fallbacks.** With reduced motion, without WebGL or without JavaScript the day becomes a picture book of eight scenes. The postcard needs JavaScript. An upright phone gets each film as 32 frames on picture sheets, and smaller pictures.

**Limits.** The films are 12 and 6 MB on wide screens, fetched as you come near them. Passengers on the roof do not appear in the films. Frame rate has not been measured on a real phone or graphics card.

Run it with `python3 -m http.server -d site`. `MANIFEST.md` lists sources and costs.
