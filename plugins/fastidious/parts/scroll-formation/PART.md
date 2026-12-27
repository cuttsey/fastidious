# scroll-formation

**Job.** One set of pictures holds the screen while the visitor scrolls, and rearranges itself from one formation into another (a range on a table into one strand, a pile of off-cuts into an order book), so the change of arrangement is the point being made and no picture ever leaves the screen.

| Field | Value |
|---|---|
| Beat intents | `hold`, `manipulate` |
| Rung | 2 (GSAP Flip and ScrollTrigger, scrubbed and pinned) |
| Role | `signature` when the rearrangement carries the page's idea (a range, versions, a before and after); otherwise `supporting` |
| Cost band | Low: 4.5 KB of readable code + GSAP core, Flip and ScrollTrigger (shared) |
| Licence | MIT (Codrops), see `LICENSE`; GSAP under its own no-charge licence, not bundled |

## Use

The two formations are the host's own CSS: one on `.sf-layout`, the other on `.sf-layout.sf-to`. The part only measures both and scrubs between them.

```html
<section class="sf-formation">
  <div class="sf-layout range">
    <span class="sf-item" role="img" aria-label="…"></span> …
  </div>
  <p class="sf-caption">Words that arrive as the change lands.</p>
</section>
```

```js
import { mountScrollFormation } from './src/scroll-formation.js';
document.querySelectorAll('.sf-formation').forEach((el) => mountScrollFormation(el));
```

## Inputs

| Input | Default | Safe range | Notes |
|---|---|---|---|
| markup | `.sf-formation > .sf-layout > .sf-item`, optional `.sf-caption` outside `.sf-layout` | 3 to 40 items | The part pins `.sf-formation`, its own wrapper, never a host element |
| `toClass` | `'sf-to'` | | The class that holds the second formation in the host's CSS |
| `distance` | `300` | 150 to 600 % of viewport height | Scroll length of the change while pinned |
| `mobileDistance` | `200` | 120 to 300 | Below 48em, where a long pin feels stuck |
| `stagger` | `0.04` | 0 to 0.1 | 0 moves everything as one; higher reads as items being placed by hand |
| `ease` | `'power2.inOut'` | in-out eases, or `'none'` for a strictly scroll-locked feel | |
| `start` | `'center center'` | | When the pin begins |
| `scale` | `true` | keep `true` | Flips by transform. Each item must keep its aspect ratio between the two formations, or its picture stretches. `false` frees the ratio but animates width and height, which breaks the transform-and-opacity rule; use it only after a frame-rate check on a mid-range phone |
| `props` | `'opacity'` | add `borderRadius` at most | Never `filter`, which repaints every frame |
| `reduced` | `'to'` | `'to'`, `'from'` | Which formation reduced motion shows, still |
| CSS `--sf-height` | `100svh` | | Minimum height of the pinned wrapper |

## Cost (measured)

Clean-room example, headless Chromium, software rendering: 60.4 fps on desktop (1440 × 900) and 60.5 fps on a phone profile (390 × 844), 0 ms of long tasks while scrolling, no horizontal overflow, no console errors. The source demo measured 53.9 to 60.1 fps on the same machine. Transform and opacity only.

## Fallbacks

- **Reduced motion:** nothing is pinned or scrubbed; the formation named by `reduced` is shown still and the captions are visible.
- **No JavaScript:** the first formation shows, with its captions.
- **Phones:** the host writes both formations for narrow screens in its own media queries (the example turns a nine-across strand into three rows); the pin is shorter.
- **Keyboard and screen readers:** items are never reordered in the DOM, so reading and tab order follow the markup; captions are text, labelled from the section with `aria-labelledby`.

## Words are never scaled

Flip by scale distorts letters, so captions take no part in the Flip. They stay where the host puts them and fade in over the last 30% of the change. Place them so they sit well under both formations; a caption written under a tall first formation can look far from a short second one.

## How it differs from nearby parts

- `index-to-detail/flip` moves one picture on a click, from an index to its detail page and back. This part moves a whole set on scroll, from one arrangement to another, and stays on the page.
- `sticky-stack` deals whole sections over each other; this part keeps one section and rearranges what is in it.
- `lagging-columns` keeps the grid and lets columns trail; the layout itself never changes.

## Provenance

- Source: [On-Scroll Image Layout Animations, Codrops](https://github.com/codrops/ScrollBasedLayoutAnimations) (Layouts 01 and 02), MIT, read at commit dated 31 October 2026. The demo credits [a Framer University demo](https://vrtl-zoom.learnframer.site/) based on VRTL WORLD as its inspiration.
- Admitted: 27 December 2026, intake run 007.
- Changed: one function for any pair of host layouts, instead of a list of galleries with per-gallery options; pins its own wrapper instead of the gallery's parent; Lenis removed, so the page keeps native scrolling; `filter` no longer recorded or animated; captions fade instead of being Flipped by scale; inline styles restored on rebuild and teardown; reduced motion shows one formation still. The demo's carousel ring (Layouts 02, `#gallery-carousel`) is 3D with per-frame `gsap.set` and was not taken. Demo pictures (Midjourney, Nano Banana, Unsplash) and its Adobe Fonts face were not taken.
- Clean-room test: an invented rope maker, Oakum & Lay, with the original procedural artwork in `../_example`, Libertinus Serif, Hanken Grotesk and Geist Mono from the font registry. Passed on desktop, phone and reduced motion.
