# printed-can

**Job.** Puts a drinks can in the visitor's hand: they turn it, rub the cold off it and open it, and a new flavour washes over it from top to bottom.

| Field | Value |
|---|---|
| Beat intents | `manipulate`, `hold` |
| Rung | 4 (Three.js, WebGL) |
| Role | `signature` |
| Cost band | High: `dist/printed-can.js` is 516 KB (about 134 KB gzipped) with three.js inside, `media/dew.webp` is 264 KB. Load it after the picture is up |
| Licence | MIT (Fastidious, original), see `LICENSE`; three.js 0.170 is bundled under its MIT licence, kept in the file |

## Use

```html
<div class="can" id="can" aria-label="Open the can"><img src="can.webp" alt="A cold can of ..."></div>
<script type="module">
  const { mountPrintedCan } = await import('./parts/printed-can.js');
  const can = await mountPrintedCan(document.querySelector('#can'), { label: 'media/label-a.webp', dew: 'media/dew.webp', set: { ground: '#f7cfe0', line: '#4a1838' } });
  flavours.onchange = () => can?.wear('media/label-b.webp');
</script>
```

The box needs a height. The picture inside it is shown first, and stays if WebGL or a file is missing; `mountPrintedCan` then returns `null`.

| Input | Default | Notes |
|---|---|---|
| `label` | none | A flat label 3:2, ends joined with `asset-director/scripts/cutout.py wrap`. Its middle faces forward |
| `dew` | none | `media/dew.webp`, or your own from `src/dew.py` |
| `set` | a warm neutral room | What the metal reflects: `ground`, `sky`, `floor`, `key`, `fill`, `line`, `left`, `right`. Tint these with the page's colours, or the can looks pasted on |
| `cold` | 1 | 0 is dry |
| `tilt` | .16 | How far the lid leans towards the visitor |
| `height` | .8 | The can's share of the box |
| `swing` | .42 | How far it sways at rest |
| `onOpen(open)` | none | Pair it with `sound-kit`: a click, a hiss, then `fizz()` |

It returns `wear(url)`, `open(bool)`, `cold(0 to 1)` and `destroy()`. `cans(canvas, options)` is the layer beneath, for several cans in one canvas.

## Fallbacks

Reduced motion: it holds still, turns only when dragged, and opens at once. Keyboard: arrows turn it, Enter or Space opens it. It stops drawing off screen, drops its resolution when frames run slow, and gives way to the picture if the graphics context is lost.

## Changing it

`src/printed-can.js` is readable. For another shape, change `wall`, which is the outline spun round to make the body: a bottle, tin or candle needs only that and a new lid. Bundle with `npx esbuild@0.24.0 src/printed-can.js --bundle --minify --format=esm --legal-comments=eof --outfile=dist/printed-can.js` after `npm install three@0.170.0`.

**Provenance.** Original, taken from `examples/jjan` and proven on an invented cold brew, 26 December 2026.
