# Menhir: a worked example

An invented maker of fifteen-metre piloted robots. Three suits, each shown as a photograph, as a drawing and with its armour off, and a configurator that lets a visitor build and pretend to buy one. The company, the suits, the figures and the story are made up.

**The idea.** Something that stands its ground. The suits are never shown attacking: they stop rock, hold up a boat and pick up an egg. They also watch whoever is looking at them.

| Part of the page | What happens |
| --- | --- |
| Opening | A filmed head turns to follow the pointer or a finger, in front of lettering built from armour plate. Choosing another suit changes the whole page's colours |
| Three ways to hold a line | The suits at true relative height beside a person. A lens shows the frame beneath the armour, or the drawing |
| Two films moved by scroll | Anvil wakes; Kestrel leaps |
| The Tuesday it rained rock | Four drawn panels with depth |
| Now take it apart | The live suit loses its armour as you scroll, with call-outs that follow the parts |
| The works | Four photographs of how a suit is made |
| Build yours | Four questions suggest a suit with reasons. Then six slots of three parts, eight paints or your own, a name, a number and a temper. Weight and power have real limits: overload the legs and the suit sags and can't be bought |
| Two keys, please | Both keys within three seconds, or a box to take as long as you like. The suit wakes, waves and leaves a plate to keep |

**How the live suit works.** `site/rig.js` is a small WebGL2 program with no library. Each photograph is matched to a map of its parts, so any part can be hinged, swapped onto another suit, repainted, turned into its drawing or lifted off. It is a jointed picture and not a 3D model: it leans, breathes, waves and turns its head a little, and cannot be seen from behind.

**Look.** Big Shoulders Stencil for display, because the suits already carry stencilled marks. Its L comes from the uncut face, as the cut one reads like an I. Text is B612, which Airbus commissioned for cockpit screens. The turquoise is a cockpit paint; every button is a red tag of the "remove before flight" kind, punched at one end, and swings when you point at it. Film captions are painted strips the full width of the screen. It first shipped with amber buttons and dark cut-corner boxes, and was restyled because other examples had the same.

**One logo.** The armoured name shrinks from behind the robot's head into the header, losing its rivets on the way. The header keeps the same plates as flat shapes, because the painting blurs at 40 pixels, and the footer has them in one colour.

**Fallbacks.** With reduced motion the films become stills and the steps a plain list. Without WebGL the configurator still works beside a photograph. Without JavaScript the story, the works and the suits remain. An upright phone gets each film as 32 frames on picture sheets.

**Limits.** The two films are 9 and 7 MB on wide screens, fetched as you come near them. Mixing parts can leave small steps where two suits' joints differ. Frame rate has not been measured on a real phone or graphics card.

Run it with `python3 -m http.server -d site`. `MANIFEST.md` lists sources and costs.
