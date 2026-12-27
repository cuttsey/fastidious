#!/usr/bin/env node
/*
  legibility-check: measures every line of rendered text against the pixels actually behind its letters.

  Why: rule-based checkers (axe-core's color-contrast and the hooks built on it) compare text with the
  CSS background of its ancestors. They do not flag text over background images, overlapping elements or
  pseudo-elements, so white text crossing a white stripe drawn by ::after passes them. This check renders
  each screen three times: with all text forced black, forced white, and transparent. Where the black and
  white renders differ is exactly where the letters are, even where the real text has vanished into a
  same-coloured backdrop. It then computes WCAG contrast between the real text colour and the transparent
  render (the true backdrop) at those pixels. Runs with reduced motion so the page is at rest.

  Fails a line when more than 3% of its glyph pixels sit on a backdrop below 4.5:1, or 3:1 for large text
  (24px and up, or 18.66px and up at weight 700). Exit code 1 on any failure, so it can gate a hook or CI.

  Usage: node legibility-check.js <url> [--widths 390,1110,1440] [--heights 700,900] [--full] [--motion] [--setup "<js run before each pass>"]
  --motion keeps motion on, so on a scroll film each stop is measured against the frame actually showing there;
  it also stops three times inside every scene that is held still while the page scrolls;
  with --full it walks the whole page in half-screen steps. Run it both ways on any page with a canvas or film.
  --keep <folder> saves the three pictures of any screen that still fails, so a fault seen only on another machine can be looked at.
  Each --setup expression may change the page state (for example, switch a theme); separate several with ' ;; '.
*/
const {chromium} = require('playwright');
const {PNG} = require('pngjs');
const fs = require('fs');

const args = process.argv.slice(2);
const url = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const widths = opt('--widths', '390,1110,1440').split(',').map(Number);
const heights = opt('--heights', '700,900').split(',').map(Number);
const full = args.includes('--full');
const motion = args.includes('--motion'), keep = opt('--keep', process.env.LEGIBILITY_KEEP || '');
const setups = (opt('--setup', '') || '').split(' ;; ').filter(Boolean);
if (!url) { console.error('Usage: node legibility-check.js <url> [--widths ...] [--full] [--setup "..."]'); process.exit(2); }

const paint = c => `*,*::before,*::after{color:${c}!important;-webkit-text-fill-color:${c}!important;text-shadow:none!important;text-decoration-color:transparent!important;caret-color:transparent!important}`;
const HIDE = paint('transparent'), BLACK = paint('#000'), WHITE = paint('#fff');

function lum(r, g, b) { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); }
function ratio(a, b) { return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }

async function runs(page) {
  return page.evaluate(() => {
    const out = [], vw = innerWidth, vh = innerHeight;
    // color-mix(), oklch() and the like come back in their own notation, so paint one pixel and read it.
    const ink = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const anyColour = c => { ink.clearRect(0, 0, 1, 1); ink.fillStyle = c; ink.fillRect(0, 0, 1, 1); const d = ink.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const bars = [...document.querySelectorAll('body *')].filter(e => { const p = getComputedStyle(e).position; return (p === 'fixed' || p === 'sticky') && e.offsetWidth; })
      // A bar that lets clicks through its gaps covers text only where its own pieces are, so test those one by one.
      .flatMap(e => getComputedStyle(e).pointerEvents === 'none' && e.childElementCount ? [...e.children] : [e])
      // A solid ring drawn as a shadow or an outline is part of the bar, so its box (p) reaches past the element's own (r). A soft, blurred shadow is not.
      .map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); let L = 0, T = 0, R = 0, B = 0;
        for (const one of s.boxShadow.split(/,(?![^(]*\))/)) { if (/inset|none/.test(one)) continue; const v = (one.match(/-?[\d.]+px/g) || []).map(parseFloat); if (v.length < 4 || v[2] || anyColour(one.replace(/-?[\d.]+px/g, '').trim())[3] < 1) continue;
          L = Math.max(L, v[3] - v[0]); R = Math.max(R, v[3] + v[0]); T = Math.max(T, v[3] - v[1]); B = Math.max(B, v[3] + v[1]); }
        const o = s.outlineStyle === 'solid' && anyColour(s.outlineColor)[3] === 1 ? parseFloat(s.outlineWidth) + Math.max(0, parseFloat(s.outlineOffset)) : 0; [L, T, R, B] = [L, T, R, B].map(n => Math.max(n, o));
        return { el: e, r, p: { left: r.left - L, top: r.top - T, right: r.right + R, bottom: r.bottom + B } }; });
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() ? 1 : 2 });
    let n;
    while ((n = w.nextNode())) {
      const el = n.parentElement; if (!el || el.closest('script,style,noscript,[hidden]')) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
      // Text inside an ancestor at zero opacity is not on screen (a closed panel, a card's hidden back), and
      // neither is text clipped away for screen readers only (a box of a pixel or less, or an empty clip).
      let seen = true; for (let a = el; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a), box = a.getBoundingClientRect();
        if (+s.opacity === 0 || /^rect\(0px,? 0px,? 0px,? 0px\)$/.test(s.clip) || /^inset\((50|100)%/.test(s.clipPath) || (/hidden|clip/.test(s.overflow) && (box.width <= 1 || box.height <= 1))) { seen = false; break; }
      }
      if (!seen) continue;
      const m = /^rgb/.test(cs.color) ? cs.color.match(/[\d.]+/g).map(Number) : anyColour(cs.color); const al = m.length > 3 ? m[3] : 1; if (al < .05) continue; // unpainted, such as gradient text clipped to its background
      const fs = parseFloat(cs.fontSize), big = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) {
        if (r.width < 2 || r.height < 2 || r.top < 0 || r.left < 0 || r.bottom > vh || r.right > vw) continue;
        // Pixels of text scrolled underneath a fixed or sticky bar are covered on purpose and skipped;
        // the bar's own text is checked as text in its own right.
        // A bar only covers the text where it is actually on top: a full-screen fixed canvas or scrim behind
        // the text is a backdrop, not a cover, so test the topmost element at the middle of the overlap.
        const skip = bars.filter(b => !b.el.contains(el) && b.p.right > r.left && b.p.left < r.right && b.p.bottom > r.top && b.p.top < r.bottom)
          .filter(b => { const inside = (v, a, z) => Math.min(Math.max(v, a + 1), z - 1); // a ring cannot be hit, so ask at the nearest point of the bar itself
            const cx = inside((Math.max(b.p.left, r.left) + Math.min(b.p.right, r.right)) / 2, b.r.left, b.r.right), cy = inside((Math.max(b.p.top, r.top) + Math.min(b.p.bottom, r.bottom)) / 2, b.r.top, b.r.bottom);
            const top = document.elementFromPoint(cx, cy); return top && !el.contains(top) && !top.contains(el) && b.el.contains(top); })
          .map(({ p }) => [p.left - 1, p.top - 1, p.right + 1, p.bottom + 1]); // and the soft pixel along the bar's edge
        out.push({ t: n.textContent.trim().slice(0, 48), x: Math.floor(r.left), y: Math.floor(r.top), w: Math.ceil(r.width), h: Math.ceil(r.height), c: m.slice(0, 3), al, need: big ? 3 : 4.5, skip });
      }
    }
    return out;
  });
}

// k1: text forced black, k2: text forced white, b: text transparent. Glyph pixels are where k1 and k2 differ,
// which finds the letters even where the real text colour matches its backdrop and they have vanished.
function analyse(k1, k2, b, list) {
  const bad = [];
  for (const r of list) {
    let n = 0, low = 0, worst = 99, at = '', box = [1e9, 1e9, 0, 0];
    for (let y = r.y; y < Math.min(r.y + r.h, b.height); y++) for (let x = r.x; x < Math.min(r.x + r.w, b.width); x++) {
      if (r.skip.some(s => x >= s[0] && x < s[2] && y >= s[1] && y < s[3])) continue;
      const i = (b.width * y + x) << 2;
      if (Math.abs(k1.data[i] - k2.data[i]) + Math.abs(k1.data[i + 1] - k2.data[i + 1]) + Math.abs(k1.data[i + 2] - k2.data[i + 2]) < 240) continue;
      n++;
      // A partly transparent colour is seen mixed with its backdrop, so mix it here before measuring.
      const mix = k => r.c[k] * r.al + b.data[i + k] * (1 - r.al);
      const c = ratio(lum(mix(0), mix(1), mix(2)), lum(b.data[i], b.data[i + 1], b.data[i + 2]));
      if (c < r.need) { low++; box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]; if (c < worst) { worst = c; at = [b.data[i], b.data[i + 1], b.data[i + 2]].join(' '); } }
    }
    if (n >= 30 && low / n > .03) bad.push(`${r.t} | ${Math.round(100 * low / n)}% of glyphs below ${r.need}:1, worst ${worst.toFixed(2)}:1, over rgb ${at} at x ${box[0]} to ${box[2]}, y ${box[1]} to ${box[3]} of a line at y ${r.y}`);
  }
  return bad;
}

(async () => {
  // Software WebGL, so canvas and WebGL backdrops are drawn and measured like any other pixels.
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let failures = 0, passes = 0;
  for (const w of widths) for (const vh of heights) {
    const page = await browser.newPage({ viewport: { width: w, height: vh }, reducedMotion: motion ? 'no-preference' : 'reduce' });
    page.setDefaultTimeout(120000); // a WebGL page drawn in software can take over 30 seconds to picture on a small CI machine
    await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(1200);
    let first = true;
    for (const setup of (setups.length ? setups : [''])) {
      if (setup) { await page.evaluate(setup); await page.waitForTimeout(900); }
      const H = await page.evaluate(() => document.documentElement.scrollHeight);
      // Screens overlap by half, so a line that straddles one screen's edge is whole on the next.
      const step = Math.floor(vh / 2), stops = full ? Array.from({ length: Math.ceil(H / step) }, (_, i) => i * step) : [0];
      // Things move behind the words of a held scene, so with motion on it is measured part way through, not only at rest.
      if (motion && !full && first) stops.push(...await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'sticky' && e.offsetHeight > innerHeight * .6 && e.parentElement.offsetHeight > innerHeight * 1.8)
        .flatMap(e => { const r = e.parentElement.getBoundingClientRect(); return [.3, .5, .7].map(k => Math.round(r.top + scrollY + k * (r.height - innerHeight))); }).slice(0, 24)));
      first = false;
      const found = [];
      for (const y of stops) {
        await page.evaluate(y => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, y); }, y);
        await page.waitForTimeout(motion ? 1500 : 250);
        // Wait two animation frames after each style change, or the screenshot can capture the previous paint.
        const frames = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        const shot = async css => { const st = await page.addStyleTag({ content: css }); await frames(); const p = PNG.sync.read(await page.screenshot({ animations: 'disabled' })); await st.evaluate(e => e.remove()); await frames(); return p; };
        let last; const measure = async () => { await frames(); const list = await runs(page); last = [await shot(BLACK), await shot(WHITE), await shot(HIDE)]; return analyse(...last, list); };
        // A failing screen may only be part way through a fade or a colour change, so let it settle and measure
        // once more. Only what still fails at rest is reported.
        let bad;
        try { bad = await measure(); if (bad.length) { await page.waitForTimeout(1500); bad = await measure(); } }
        catch (e) { if (e.name !== 'TimeoutError') throw e; found.push(`this screen could not be pictured in two minutes. Something on it may be drawing without rest (${y} of ${H} pixels down)`); break; }
        if (bad.length && keep) { fs.mkdirSync(keep, { recursive: true }); last.forEach((p, i) => fs.writeFileSync(`${keep}/${w}x${vh}-at-${y}-${['black', 'white', 'hidden'][i]}.png`, PNG.sync.write(p))); }
        found.push(...bad.map(b => `${b} (${y} of ${H} pixels down)`));
      }
      const label = `${w}×${vh}${setup ? ' · ' + setup : ''}`;
      if (found.length) { failures++; console.log(`FAIL ${label}`); [...new Set(found)].slice(0, 6).forEach(f => console.log('   ' + f)); }
      else passes++;
    }
    await page.close();
  }
  console.log(`legibility-check: ${passes} passed, ${failures} failed`);
  await browser.close(); process.exit(failures ? 1 : 0);
})();
