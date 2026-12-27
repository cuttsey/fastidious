#!/usr/bin/env node
/*
  kin-print: takes the fingerprint of a page, as drawn, so kin.py can tell whether it looks like its relations.

  Usage: node kin-print.js <url> [--setup "<js run after load>"]        prints one line of JSON

    display, body   the faces of the loudest words and of most of the reading
    fills           the coloured fills of buttons and links, most used first
    loud            the strongest hues on the page as drawn, pictures included, with their share of all strong colour
    corner          the corners of its buttons and panels: square, slight, round, pill or uneven
    headline        where the loudest words stand on the first screen: high, middle or low, and left, centre or right
    plates          how many opaque boxes of words lie over its pictures
*/
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const args = process.argv.slice(2), url = args[0], setup = args.includes('--setup') ? args[args.indexOf('--setup') + 1] : '';
if (!url || url.startsWith('--')) { console.error('Usage: node kin-print.js <url> [--setup "..."]'); process.exit(2); }
const wait = ms => new Promise(r => setTimeout(r, ms));

function hsv(r, g, b) { const M = Math.max(r, g, b), d = M - Math.min(r, g, b); const h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, M ? d / M : 0, M / 255]; }

function look() { // runs in the page
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const hex = v => { c.clearRect(0, 0, 1, 1); c.fillStyle = '#000'; c.fillStyle = v; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return d[3] < 200 ? null : '#' + [...d].slice(0, 3).map(x => x.toString(16).padStart(2, '0')).join(''); };
  const face = e => getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
  const seen = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const own = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ');
  const all = [...document.querySelectorAll('body *')], words = all.filter(e => own(e).length > 1 && seen(e) && e.getBoundingClientRect().width > 4);
  const size = e => parseFloat(getComputedStyle(e).fontSize), tally = {};
  for (const e of words) if (size(e) < 30) tally[face(e)] = (tally[face(e)] || 0) + own(e).length;
  const body = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  const loudest = [...words].sort((a, b) => size(b) - size(a))[0], display = loudest && size(loudest) >= 30 ? face(loudest) : null;
  const first = words.filter(e => { const r = e.getBoundingClientRect(); return size(e) >= 44 && r.top < innerHeight * .95 && r.bottom > 0 && r.left < innerWidth && r.right > 0; }).sort((a, b) => size(b) - size(a))[0];
  let headline = null;
  if (first) { const g = document.createRange(); g.selectNodeContents(first); const r = g.getBoundingClientRect(), x = (r.left + r.right) / 2 / innerWidth, y = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2 / innerHeight;
    headline = (y < .38 ? 'high' : y < .62 ? 'middle' : 'low') + ' ' + (r.left / innerWidth < .12 && x < .56 ? 'left' : x > .62 ? 'right' : x < .4 ? 'left' : 'centre'); }
  const fills = {}, corners = {};
  const corner = (e, h) => { const s = getComputedStyle(e), v = [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius]; if (new Set(v).size > 1) return 'uneven'; const n = parseFloat(v[0]); if (/%/.test(v[0]) && n >= 50) return null; return n >= h / 2 - 1 && n > 6 ? 'pill' : n < 2 ? 'square' : n <= 10 ? 'slight' : 'round'; };
  let plates = 0;
  for (const e of all) {
    const bg = hex(getComputedStyle(e).backgroundColor); if (!bg) continue; const r = e.getBoundingClientRect(), act = e.matches('button,a,[role=button],input[type=submit],label');
    if (act && r.width > 44 && r.height > 22 && r.height < 130) { fills[bg] = (fills[bg] || 0) + 1; const k = corner(e, r.height); if (k) corners[k] = (corners[k] || 0) + 1; }
    else if (r.width > 170 && r.width < 640 && r.height > 60 && r.height < 620 && (e.innerText || '').trim().length > 15) {
      const k = corner(e, r.height); if (k) corners[k] = (corners[k] || 0) + 1;
      let up = e, over = false; for (let i = 0; i < 5 && up; i++, up = up.parentElement) if (/absolute|fixed|sticky/.test(getComputedStyle(up).position)) over = true;
      if (over && !e.parentElement.closest('[data-kin-plate]')) { plates++; e.dataset.kinPlate = ''; }
    }
  }
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  return { display, body, fills: top(fills), corner: top(corners)[0] || null, headline, plates };
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: .5 }); // half scale: colour needs no detail, and moving pages draw slowly without a graphics card
  p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.goto(url, { waitUntil: 'load', timeout: 45000 }); await wait(1800); if (setup) { await p.evaluate(setup); await wait(500); }
  await p.evaluate(() => document.fonts.ready.then(() => 1));
  const print = await p.evaluate(look), bins = new Array(36).fill(0); let strong = 0, seen = 0;
  print.fills = print.fills.filter(h => { const [, s, v] = hsv(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return s > .3 && v > .3; }).slice(0, 5);
  const H = await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; return document.documentElement.scrollHeight; }), stops = Math.min(14, Math.ceil(H / 900));
  const order = [...Array(stops).keys()].sort((a, b) => (a * 5) % stops - (b * 5) % stops), until = Date.now() + 60000; // spread out, so that a slow machine still sees the whole page
  for (const i of stops % 5 ? order : order.sort((a, b) => a % 3 - b % 3)) { if (Date.now() > until) break;
    await p.evaluate(y => scrollTo(0, y), i * Math.max(0, H - 900) / Math.max(1, stops - 1)); await wait(260); const d = PNG.sync.read(await p.screenshot()).data;
    for (let k = 0; k < d.length; k += 28) { seen++; const [h, s, v] = hsv(d[k], d[k + 1], d[k + 2]); if (s > .55 && v > .6) { bins[Math.floor(h / 10) % 36]++; strong++; } }
  }
  print.loud = strong > seen * .01 ? /* less is only the coloured fringe on black lettering */ bins.map((n, i) => [i * 10 + 5, Math.round(100 * (n + bins[(i + 1) % 36] * .5 + bins[(i + 35) % 36] * .5) / strong)]).sort((a, b) => b[1] - a[1]).filter(([h], i, all) => !all.slice(0, i).some(([o]) => Math.min(Math.abs(h - o), 360 - Math.abs(h - o)) < 30)).filter(x => x[1] >= 12).slice(0, 3) : [];
  console.log(JSON.stringify(print)); await b.close();
})().catch(e => { console.error('kin-print: ' + e.message.split('\n')[0]); process.exit(2); });
