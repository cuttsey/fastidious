# Recipes

Code for the moments and details in `../SKILL.md`. Find the one you need by its bold name (`grep -n '^\*\*' recipes.md`) and read only that.

Short, tested patterns. Use the brand's tokens for every value.

**Scroll-built illustration (layers assembling).** Draw the subject as 4–8 stacked SVG or PNG layers. Pin the section for 2–3 viewport heights and scrub each layer's `opacity` and `translateY` in sequence; a progress line or label updates with each stage.
```js
gsap.timeline({ scrollTrigger: { trigger: '.build', start: 'top top', end: '+=250%', pin: true, scrub: 0.6 } })
  .from('.build .layer', { yPercent: 12, opacity: 0, stagger: 0.25, ease: 'none' })
  .to('.build .stage-label', { textContent: 'Launch', snap: 'textContent' }, '<');
```
Reduced motion: show the final layer stack and all stage labels as a list.

**Horizontal reel.** Pin a track and translate it by its overflow width as the reader scrolls. Add a progress bar.
```js
const track = document.querySelector('.reel__track');
gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: 'none',
  scrollTrigger: { trigger: '.reel', pin: true, scrub: 1, end: () => '+=' + track.scrollWidth, invalidateOnRefresh: true } });
```
Phone and reduced motion: a vertical stack.

**Blur-to-sharp statement.**
```css
.reveal-blur { filter: blur(10px); opacity: 0; transition: filter 900ms var(--ease-out), opacity 700ms var(--ease-out); }
.reveal-blur.is-in { filter: none; opacity: 1; }
@media (prefers-reduced-motion: reduce) { .reveal-blur { filter: none; opacity: 1; transition: none; } }
```

**Torn or cut section edge.**
```css
/* edge-torn.svg: a 1440×40 black shape whose top edge is the tear; the gradient covers the rest of the section */
.section--torn {
  --edge: url(edge-torn.svg) top / 100% 40px no-repeat, linear-gradient(#000 0 0) 0 39px / 100% calc(100% - 39px) no-repeat;
  -webkit-mask: var(--edge); mask: var(--edge); margin-top: -40px;
}
.cut { clip-path: polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%); }
```

**Grain overlay.**
```html
<svg class="grain" aria-hidden="true"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
```
```css
.grain { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: .05; mix-blend-mode: multiply; z-index: 50; }
```

**Reading fill with a leading edge.**
```js
// GSAP + SplitText + ScrollTrigger
const split = new SplitText('.statement', { type: 'chars' });
gsap.set(split.chars, { color: 'var(--ink-pale)' });
gsap.timeline({ scrollTrigger: { trigger: '.statement', start: 'top 70%', end: 'bottom 40%', scrub: true } })
  .to(split.chars, { color: 'var(--accent)', stagger: 0.02, duration: 0.1, ease: 'none' })
  .to(split.chars, { color: 'var(--ink)', stagger: 0.02, duration: 0.1, ease: 'none' }, 0.06);   // ink trails the accent
```
Keep the paragraph as real text (SplitText leaves it readable to screen readers via `aria-label`); under reduced motion, set the full ink and skip the timeline.

**Brush-stroke hover reveal (two coats).** Each work card holds the main image plus a hover image. On hover, a wide SVG stroke in the project's tint paints across the card, then a second stroke on a different path paints the hover image in through an SVG mask.
```html
<a class="card" href="/work/x" style="--tint:#FDE1FD">
  <div class="card__media">
    <img class="card__img" src="main.jpg" alt="…">
    <svg class="card__paint" viewBox="0 0 709 1012" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path class="coat" d="M25 154C151-28 236 40 351 133-86 535 63 618 466-70 646 40" fill="none" stroke="var(--tint)" stroke-linecap="round" stroke-linejoin="round"/>
      <defs><mask id="m1" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1109" height="1412">
        <path class="reveal" d="M25 730C137 1066 290 969 507 832-165 175 90 45 315-71 463 560 616 515" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>
      <image href="hover.jpg" width="709" height="1012" preserveAspectRatio="xMidYMid slice" mask="url(#m1)"/>
    </svg>
  </div>
</a>
```
```js
document.querySelectorAll('.card').forEach((card) => {
  const coat = card.querySelector('.coat'), reveal = card.querySelector('.reveal');
  gsap.set([coat, reveal], { drawSVG: '0%', strokeWidth: 0 });
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power1.inOut' } })
    .to(coat, { drawSVG: '100%', strokeWidth: 1200, duration: 1.0 })          // the brush loads up as it travels
    .to(reveal, { drawSVG: '100%', strokeWidth: 1200, duration: 1.0 }, 0.35); // the image chases the colour
  card.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && tl.timeScale(1).play());
  card.addEventListener('pointerleave', () => tl.timeScale(6).reverse());     // out is near-instant
});
```
Without DrawSVG, animate `stroke-dasharray: L; stroke-dashoffset: L → 0` (`L = path.getTotalLength()`). Pair it with a damped wobble on the card's arrow (rotate about −30° → −45° → +20° → 0° over 0.6s). Rules: the hover image must add information (the work in use, a detail), never a duplicate; keyboard focus triggers the same reveal (`focus-visible`); on touch, show the main image only and let the tap go straight to the case; under reduced motion, cross-fade the two images instead.

**Aperture card entrance.**
```js
gsap.utils.toArray('.card-wrap').forEach((wrap, i) => {
  const card = wrap.firstElementChild, side = i % 2 ? 1 : -1;
  gsap.set(wrap, { clipPath: 'inset(42.5%)', borderRadius: 36 });
  gsap.set(card, { scale: 1.45, rotationX: 25, rotationY: 16 * side, rotationZ: 4 * side, transformPerspective: 800 });
  gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 90%', end: 'top 40%', scrub: 0.6 } })
    .to(wrap, { clipPath: 'inset(0%)', borderRadius: 0, ease: 'power2.out' }, 0)
    .to(card, { scale: 1, rotationX: 0, rotationY: 0, rotationZ: 0, ease: 'power2.out' }, 0);
});
```
Reduced motion: no clip or tilt; cards simply present.

**A line that draws through the stops.** One SVG path down the section, `stroke-dasharray`/`stroke-dashoffset` (or GSAP DrawSVG) scrubbed by scroll; each stop is positioned in HTML along the path, and its label, icon and sticker reveal as the line reaches it. Phone: a straight vertical line on the left with stops beside it.

**Diegetic scroll meter.**
```html
<p class="meter" aria-label="Distance to impact"><span class="meter__label">Distance to impact</span> <span class="meter__value" data-meter>4,800,000</span> km</p>
```
```js
const el = document.querySelector('[data-meter]'), from = 4_800_000, to = 0, fmt = new Intl.NumberFormat('en-GB');
const end = document.querySelector('#impact');                    // the climax section: the meter reaches `to` at its end
const update = () => { const max = end.offsetTop + end.offsetHeight - innerHeight;
  const p = Math.min(1, Math.max(0, scrollY / max)); el.textContent = fmt.format(Math.round(from + (to - from) * p)); };
addEventListener('scroll', update, { passive: true }); update();
```
Style with `font-variant-numeric: tabular-nums`. In the climax, pin a stage, scale the approaching object (an image is enough) with the same progress, and repeat the number at display size. Under reduced motion, keep the number (it's information) and drop the scaling.

**Scroll-scrubbed image sequence (route A).** Pin a tall section; map its scroll progress to a frame index; draw to a canvas.
```html
<section class="seq" style="height: 400vh"><div class="seq__stage" style="position: sticky; top: 0; height: 100svh">
  <img class="seq__poster" src="frames/f_001.webp" alt="…" width="1280" height="720">
  <canvas class="seq__canvas" aria-hidden="true"></canvas></div></section>
```
```js
const N = 192, frames = [], canvas = document.querySelector('.seq__canvas'), ctx = canvas.getContext('2d');
const src = (i) => `frames/f_${String(i + 1).padStart(3, '0')}.webp`;
const load = (i) => frames[i] || (frames[i] = Object.assign(new Image(), { src: src(i), decoding: 'async' }));
for (let step of [8, 4, 2, 1]) for (let i = 0; i < N; i += step) load(i);          // progressive: coarse first, then fill
const size = () => { const d = Math.min(devicePixelRatio, 2); canvas.width = innerWidth * d; canvas.height = innerHeight * d; };
const draw = (i) => { let f = frames[i]; for (let k = i; !(f && f.complete) && k > 0; k--) f = frames[k - 1];   // nearest loaded frame
  if (!f?.complete) return; const s = Math.max(canvas.width / f.naturalWidth, canvas.height / f.naturalHeight);
  const w = f.naturalWidth * s, h = f.naturalHeight * s; ctx.drawImage(f, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h); };
let want = 0, shown = -1;
const onScroll = () => { const r = document.querySelector('.seq').getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); want = Math.round(p * (N - 1)); };
(function tick() { if (want !== shown) { draw(want); shown = want; } requestAnimationFrame(tick); })();
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', () => { size(); shown = -1; }); size(); onScroll();
```
Hide the poster once frame 0 has drawn. Under `prefers-reduced-motion`, skip the canvas and swap the poster for the chosen end frame. Encode frames with `cwebp -q 72`; check the total before shipping.

**Turnable product (route B).** A three.js scene with a box or extruded bag shape; materials use the label art as `map` with `colorSpace = SRGBColorSpace` and `anisotropy = renderer.capabilities.getMaxAnisotropy()`. Pointer drag sets angular velocity, which decays each frame (inertia) and eases back to the nearest face; arrow keys rotate by 90°; `setPixelRatio(Math.min(devicePixelRatio, 2))`; stop the render loop when the canvas is off screen or the tab is hidden.

**Shader object refracting the headline (route D), in outline.**
1. Draw each chapter's display word to an offscreen 2D canvas at the device pixel ratio; upload as textures `uTexA` and `uTexB`, cross-faded by `uMix`.
2. In a full-screen fragment shader, raymarch a scene SDF: `mix()` or a smooth minimum between the current and next shape (`sdBlob`, `sdLens`, `sdGem`…) by scroll progress, plus a pointer-driven bulge on the blob.
3. At the hit point, compute the normal; `refract()` the view ray three times with slightly different indices (n − Δn, n, n + Δn) and sample the text texture once per channel for R, G and B. That is the rainbow fringe.
4. Add a Fresnel-weighted reflection of a simple studio gradient, a soft contact shadow and a cheap caustic on the floor plane.
5. Map scroll to `{object, n, Δn, tint}` per chapter and ease between them; mirror the values in a DOM readout (`aria-live="off"`) so the numbers are text, not pixels.
6. Fallbacks: the headline is real HTML underneath; without WebGL2 or under reduced motion, show the text with a static image of the object.

**Custom cursor (labelled, difference-blended).**
```html
<!-- appended to <body> by script; no wrapper, so the blend reads the page -->
<div class="cur__ring" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/></svg></div>
<div class="cur__dot" aria-hidden="true"></div><div class="cur__label" aria-hidden="true"></div>
```
```css
.has-cursor, .has-cursor * { cursor: none !important; }
.cur__dot, .cur__ring, .cur__label { position: fixed; left: 0; top: 0; z-index: 200; pointer-events: none; opacity: 0; }
.cursor-on .cur__dot, .cursor-on .cur__ring { opacity: 1; }
.cur__dot { width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #fff; mix-blend-mode: difference; }
.cur__ring { width: 36px; height: 36px; margin: -18px 0 0 -18px; color: #fff; mix-blend-mode: difference; }
.cur__ring circle { fill: none; stroke: currentColor; stroke-width: 1.4; }
.cursor-target .cur__ring svg { transform: scale(1.55); transition: transform 220ms var(--ease-out); }
.cursor-on.cursor-target .cur__label:not(:empty) { opacity: 1; }
```
```js
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  /* insert the three elements, add .has-cursor to <html>; on pointermove (pointerType 'mouse') set the dot to the pointer,
     ease the ring toward it (k ≈ 0.28; k = 1 under reduced motion), set the label from the nearest
     'a[href], button, summary, [data-cursor]' (data-cursor wins; then infer from href: mailto → Email, .pdf → Download, …),
     and toggle .cursor-target on <html>. Sleep the rAF loop when the ring has caught up. */
}
```

**Custom scrollbar.**
```css
:root { --sb-thumb: color-mix(in srgb, var(--ink) 45%, transparent); --sb-thumb-hover: var(--accent); --sb-track: var(--paper); }
html { scrollbar-color: var(--sb-thumb) var(--sb-track); scrollbar-width: auto; }
::-webkit-scrollbar { width: 12px; height: 12px; }
::-webkit-scrollbar-track { background: var(--sb-track); }
::-webkit-scrollbar-thumb { background: var(--sb-thumb); border-radius: 999px; border: 3px solid var(--sb-track); }
::-webkit-scrollbar-thumb:hover, ::-webkit-scrollbar-thumb:active { background: var(--sb-thumb-hover); }
@media (forced-colors: active) { html { scrollbar-color: auto; } }
```

**Marker-swipe hover (buttons, nav).** Inject `<svg class="swipe" viewBox="0 0 100 40" preserveAspectRatio="none"><path pathLength="1" d="M-4 26C14 12 30 30 50 20S86 12 104 22"/></svg>` as the first child of each button or nav link (`position: relative; isolation: isolate`, the SVG at `z-index: -1`). The path starts at `stroke-dasharray: 1; stroke-dashoffset: 1; stroke-width: 0`; on `:hover` and `:focus-visible` it transitions to `stroke-dashoffset: 0; stroke-width: 52` (≈500ms in, 300ms out).

**Lazy video.**
```js
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play() : e.target.pause()), { threshold: 0.25 });
document.querySelectorAll('video[data-lazy]').forEach(v => io.observe(v));
```
With `muted loop playsinline preload="metadata" poster="…"`; no autoplay under reduced motion.

**Scroll progress bar.** Use CSS `animation-timeline: scroll()` on a fixed bar's `scaleX`, with no JavaScript; static where unsupported.

