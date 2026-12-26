# sound-kit

**Job.** Gives everything on the page the sound of what it is made of, with no sound files, and stays silent until somebody asks.

| Field | Value |
|---|---|
| Beat intents | `manipulate` |
| Rung | 1 (Web Audio) |
| Role | `supporting` |
| Cost band | Very low: 5 KB of readable code, nothing to load |
| Licence | MIT (Fastidious, original), see `LICENSE` |

## Use

```js
import { soundKit } from './sound-kit.js';
const kit = soundKit({ button: document.querySelector('#sound') });   // a visible switch; aria-pressed is kept for you
cup.onclick = () => kit.strike('glass', { size: 1.2, loud: .5 });
```

| Call | What it is for |
|---|---|
| `strike(what, { size, loud })` | One thing touching another: `glass`, `metal`, `bell`, `wood`, `stone`, `drop`, `card`. Bigger things sound lower. Every hit differs a little |
| `thud({ size })` | Weight landing |
| `pass()` | Something going by |
| `fizz(seconds)` | Bubbles |
| `tone(hz, …)`, `hiss({ hz, … })` | The two pieces the rest are made of, for a sound of your own |
| `set(bool)` | On or off. The first time must come from a press |

Pass a material of your own as `{ note, click, bars: [[ratio, loudness, seconds], …] }`.

## Rules

- Off at first, with a switch that is always visible. A control whose whole purpose is sound may turn it on.
- Match loudness to force, and never play on hover.
- Everything is also seen: a sound is never the only answer to an action.
- It falls silent when the tab is hidden, and a limiter stops many sounds at once from being harsh.

**Provenance.** Original, taken from `examples/jjan` and `examples/jjan-brand-book`, proven on an invented repair shop, 26 December 2026. All seven materials were measured as audible, and no audio starts before a press.
