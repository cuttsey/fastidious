# homing-mark

**Job.** The big logo on the first screen shrinks into the header as the visitor scrolls, and becomes the way home. One logo, in one place at a time.

| Field | Value |
|---|---|
| Beat intents | `hold`, `manipulate` |
| Rung | 1 (scroll position, transform and opacity) |
| Role | `supporting` |
| Cost band | Very low: 4 KB of readable code, nothing to load, no loop at rest |
| Licence | MIT (Fastidious, original), see `LICENSE` |

## Use

```html
<header><a class="home" href="#top"><img src="logo.svg" alt="Oda"></a> …</header>
<h1><img src="logo.svg" alt="Oda"></h1>
```

```js
import { homingMark } from './homing-mark.js';
homingMark({ from: document.querySelector('h1 img'), to: document.querySelector('.home img'), home: document.querySelector('.home') });
```

| Option | What it does |
|---|---|
| `from`, `to` | The large mark and its place in the header, in the same proportions. Pass two lists of equal length to send letters or pieces one by one |
| `home` | The link around the small mark. It is inert until the mark lands, then gets the class `landed` |
| `distance` | A function giving the scroll distance in pixels. The default is 70% of a wide screen's height and 36% of a tall one's |
| `handover` | How far along the header's copy takes over (0 to 1, normally .5). Before it, the large mark stays inside its own scene, so it can pass behind a figure |
| `stagger` | The delay between pieces, about .08 |
| `pinned` | The large mark is fixed and does not scroll |
| `fly: false` | No flight: the small mark appears once the large one has gone |

The header gets `--home`, from 0 to 1. Use it to open a plate behind the mark, to budge the menu along, or to fade fine detail.

## Rules

- **Same drawing at both ends.** If the large one is too fine for 40 pixels, lay a simplified version under it in the header and fade the detail out with `--home`. `examples/menhir/make/mark.py` shows one traced plate by plate.
- Leave the mark's place in the header empty at the top of the page. Do not fill it with the name in type.
- Keep the header on screen, or bring it back when people scroll up.
- Nothing else may set `transform` on `from` or `to`. Move their parents instead.
- Land before the headline reaches the mark's path. Shorten `distance` on phones if they cross.
- Without JavaScript the header simply shows its mark. With reduced motion it appears after the large one has left.

**Provenance.** Original, made for `examples/menhir`, `examples/lump` and `examples/slow-bus`, proven on an invented ferry, 27 December 2026. `standard-check.js` measures the rule it serves.
