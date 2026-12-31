#!/usr/bin/env node
/*
  standard-check: does this page meet the standard, or is it only tidy?

  Usage: node standard-check.js <url> [--setup "<js run after load>"] [--json]

  It opens the page as a visitor on a laptop and a phone and measures what can be measured of the nine points in
  references/the-standard.md. A page that is clean, accessible and dull fails here and nowhere else.

    subject   the first screen shows the thing itself, large, on both widths, and it answers the pointer
    sharp     every picture has at least twice the pixels it is shown at (1.4 times is the least allowed)
    colour    the page has colour in its areas, not only on its buttons
    lettering the loudest words are in a loaded typeface with a character of its own
    world     one choice visibly changes what is on screen, and it stays changed
    sections  neighbouring sections are not built the same way
    task      there is something real to do: a form, a basket, a booking, a tool with a result
    everywhere  no errors, no missing files, no sideways scroll, and a composed page without JavaScript or WebGL

  FAIL means the point is missing. WARN needs a look or a reason. It cannot judge the idea, so a clean run is not a
  pass: ask the questions it prints. Exit code 1 on any FAIL. For a working tool, a document or a wireframe, do not
  run it: gates.py --plain leaves it out.
*/
const { chromium } = require('playwright');
const { PNG } = require('pngjs');

const args = process.argv.slice(2), url = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
if (!url || url.startsWith('--')) { console.error('Usage: node standard-check.js <url> [--setup "..."] [--json]'); process.exit(2); }
const setup = opt('--setup', ''), out = [];
const add = (level, point, msg) => out.push({ level, point, msg });
const pc = n => `${Math.round(n * 100)}%`;
const wait = ms => new Promise(r => setTimeout(r, ms));
// Faces that say nothing about the subject. A fallback in one of these is found by asking which face really drew the words.
const PLAIN = /^(system-ui|ui-sans-serif|ui-serif|-apple-system|blinkmacsystemfont|segoe ui|sans-serif|serif|monospace|arial|helvetica( neue)?|times( new roman)?|georgia|verdana|inter( tight| variable)?|roboto|open sans|lato|poppins|montserrat|nunito( sans)?|raleway|space grotesk|dm sans|manrope|plus jakarta sans|geist|playfair display|instrument serif|fraunces( variable)?)$/i;

const read = async (p, clip) => PNG.sync.read(await p.screenshot(clip ? { clip } : {}));
function differ(a, b) { // the share of pixels that changed by more than a flicker
  if (a.width !== b.width || a.height !== b.height) return 1;
  let n = 0, all = 0;
  for (let i = 0; i < a.data.length; i += 12) { all++; if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 36) n++; }
  return n / all;
}
function colourful(png) { // the share of pixels with a real hue
  let n = 0, all = 0;
  for (let i = 0; i < png.data.length; i += 16) { all++; const m = Math.max(png.data[i], png.data[i + 1], png.data[i + 2]); if (m > 40 && (m - Math.min(png.data[i], png.data[i + 1], png.data[i + 2])) / m > .22) n++; }
  return n / all;
}

// Runs in the page: the share of the first screen that is picture, film, canvas or a large drawing.
function pictured() {
  const W = innerWidth, H = innerHeight, NX = 36, NY = 24; let n = 0;
  const visual = e => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width * r.height < W * H * .008 || +s.opacity < .1) return false;
    if (/^(IMG|VIDEO|CANVAS|PICTURE|svg|MODEL-VIEWER)$/.test(e.tagName)) return true;
    return /url\(/.test(s.backgroundImage);
  };
  const all = [...document.querySelectorAll('body, body *')].filter(e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && visual(e)).map(e => e.getBoundingClientRect());
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const px = (x + .5) * W / NX, py = (y + .5) * H / NY; if (all.some(r => px >= r.left && px <= r.right && py >= r.top && py <= r.bottom)) n++; }
  return n / (NX * NY);
}

// Runs in the page: pictures shown larger than their pixels allow. naturalWidth is scaled by srcset, so each file is read again.
async function soft() {
  const bad = []; let seen = 0; const real = new Map();
  const pixels = src => { if (!real.has(src)) real.set(src, new Promise(done => { const p = new Image(); p.onload = () => done([p.naturalWidth, p.naturalHeight]); p.onerror = () => done(null); p.src = src; })); return real.get(src); };
  for (const i of document.images) {
    const src = i.currentSrc || i.src, r = i.getBoundingClientRect(); if (!i.complete || !i.naturalWidth || /\.svg|image\/svg/.test(src) || r.width < 160 || !i.checkVisibility()) continue;
    const px = await pixels(src); if (!px) continue; const [nw, nh] = px;
    seen++; const w = i.offsetWidth || r.width, h = i.offsetHeight || r.height, fit = getComputedStyle(i).objectFit, k = fit === 'cover' ? Math.max(w / nw, h / nh) : fit === 'contain' ? Math.min(w / nw, h / nh) : w / nw;
    if (1 / k < 1.4) bad.push(`${src.startsWith('data:') ? 'an inline picture' : src.split('/').pop().slice(0, 50)} has ${(1 / k).toFixed(1)} times the pixels shown (${nw} for ${Math.round(w)})`);
  }
  return { bad: [...new Set(bad)], seen };
}

// Runs in the page: how each section is built, so that two alike side by side can be found.
function shapes() {
  const main = document.querySelector('main') || document.body, all = [...main.querySelectorAll(':scope > section, :scope > article, :scope > div > section')].filter(e => e.offsetHeight > 200);
  return all.map(e => {
    const count = q => e.querySelectorAll(q).length, s = getComputedStyle(e);
    const grid = [...e.querySelectorAll('*')].map(c => getComputedStyle(c)).filter(c => c.display === 'grid').map(c => c.gridTemplateColumns.split(' ').length).sort((a, b) => b - a)[0] || 1;
    return { name: e.id || e.getAttribute('aria-label') || (e.querySelector('h1,h2,h3')?.textContent || e.className || 'section').trim().slice(0, 28), key: [grid, Math.min(4, count('img,video,canvas')), Math.min(4, count('button,input,select')), Math.min(4, count('h3')), s.position].join('/') };
  });
}

// Runs in the page: groups of controls that offer a choice. Each comes back with a control that is not chosen yet.
function choices() {
  const groups = new Map(), name = e => (e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 34); let id = 0;
  const put = (k, e) => { if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); };
  document.querySelectorAll('input[type=radio]').forEach(e => put('r:' + e.name, e));
  document.querySelectorAll('[aria-pressed],[role=radio],[role=tab],[role=option]').forEach(e => put(e.parentElement, e));
  document.querySelectorAll('button:not([type=submit]):not([aria-pressed]):not([role])').forEach(e => put(e.closest('ul,ol,fieldset,[role=group],nav,div'), e));
  document.querySelectorAll('input[type=range]').forEach(e => put(e, e));
  const chosen = e => e.checked || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true' || e.getAttribute('aria-checked') === 'true';
  return [...groups.values()].map(g => { const free = g.filter(e => !chosen(e) && !e.disabled && (e.labels?.[0] || e).checkVisibility()); if (!free.length || (g.length < 2 && g[0].type !== 'range')) return null;
    const e = free[Math.floor(free.length / 2)]; e.dataset.standardPick = ++id; return { id, n: g.length, name: name(e), range: e.type === 'range', radio: e.type === 'radio', score: (e.type === 'radio' || e.hasAttribute('aria-pressed') ? 2 : 0) + (g.length > 2 ? 1 : 0) }; }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
}

// Runs in the page: the brand's name as the first screen shows it, and as the way home shows it. `first` is true at the top of the page.
function marks(first) {
  const flat = s => (s || '').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, ''), brand = flat(document.title.split(/\s[|–—-]\s|[.:|,]\s/)[0]);
  const seen = e => { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; let o = 1; for (let n = e; n; n = n.parentElement) o *= +getComputedStyle(n).opacity; const r = e.getBoundingClientRect(); return o > .1 && r.width > 12 && r.height > 8 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const says = e => flat([e.getAttribute('aria-label'), e.textContent, ...[...e.querySelectorAll('img')].map(i => i.alt)].join(' ')), pictures = e => [...e.querySelectorAll('img, svg, canvas')].filter(seen);
  const painted = e => [e, ...e.querySelectorAll('*')].some(n => { const s = getComputedStyle(n); return seen(n) && /url\(/.test(s.backgroundImage + s.maskImage); });
  const fixed = e => { for (let n = e; n; n = n.parentElement) if (/fixed|sticky/.test(getComputedStyle(n).position)) return true; return false; }, h1 = document.querySelector('h1');
  const homes = [...document.querySelectorAll('a[href]')].filter(a => { const u = new URL(a.href, location.href); return u.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '') || u.pathname === '/'; }).filter(a => !h1?.contains(a) && !a.closest('footer') && brand.length > 1 && says(a).includes(brand) && (a.closest('header, nav, [role=banner]') || fixed(a)));
  const shown = homes.filter(a => pictures(a).length || painted(a) || (() => { const t = document.createTreeWalker(a, 4); while (t.nextNode()) if (t.currentNode.data.trim() && seen(t.currentNode.parentElement) && getComputedStyle(t.currentNode.parentElement).clipPath === 'none') return true; return false; })());
  const drawn = !!h1 && brand.length > 1 && says(h1).startsWith(brand) && (() => { const p = pictures(h1); return p.length > 0 && p.reduce((n, e) => { const r = e.getBoundingClientRect(); return n + r.width * r.height; }, 0) > innerWidth * innerHeight * .025; })();
  return { brand, drawn: first && drawn, still: drawn, homes: homes.length, shown: shown.length, art: shown.some(a => pictures(a).length > 0 || painted(a)) };
}

async function open(b, width, height, more = {}) {
  const c = await b.newContext({ viewport: { width, height }, ...more }), p = await c.newPage(), faults = [];
  p.setDefaultTimeout(120000); p.on('dialog', d => d.dismiss().catch(() => {}));
  p.on('pageerror', e => faults.push(`page error: ${e.message.split('\n')[0].slice(0, 140)}`));
  p.on('response', r => { if (r.status() >= 400) faults.push(`missing file: ${r.url().split('/').slice(-2).join('/').slice(0, 90)} (${r.status()})`); });
  await p.goto(url, { waitUntil: 'load' }); await wait(1500);
  if (setup && more.javaScriptEnabled !== false) { await p.evaluate(setup); await wait(600); }
  return { p, faults, close: () => c.close() };
}

async function laptop(b) {
  const { p, faults, close } = await open(b, 1440, 900);
  const cover = await p.evaluate(pictured);
  if (cover < .22) add('FAIL', 'subject', `only ${pc(cover)} of the first screen on a laptop is picture, film, canvas or drawing. Show the thing itself, large`);
  // The hand: move and drag across the first screen, and see whether anything there answers.
  await wait(500); const still = await read(p), rest = differ(still, await read(p));
  await p.mouse.move(420, 380); await p.mouse.move(980, 470, { steps: 12 }); await wait(250); let answer = differ(still, await read(p));
  await p.mouse.move(720, 450); await p.mouse.down(); await p.mouse.move(900, 500, { steps: 8 }); answer = Math.max(answer, differ(still, await read(p))); await p.mouse.up();
  if (answer < .002 && rest < .002) add('FAIL', 'subject', 'nothing on the first screen moves by itself, answers the pointer or can be dragged');
  else if (answer - rest < .002) add('WARN', 'subject', 'the first screen moves by itself, but no answer to the pointer could be measured. Check that the subject can be handled');

  const face = await p.evaluate(async () => { await document.fonts.ready; const seen = [...document.querySelectorAll('h1,h2,h1 *,h2 *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && e.checkVisibility()); const e = seen.sort((a, b) => parseFloat(getComputedStyle(b).fontSize) - parseFloat(getComputedStyle(a).fontSize))[0]; if (!e) return null;
    const s = getComputedStyle(e), stack = s.fontFamily.split(',').map(f => f.trim().replace(/^["']|["']$/g, '')), loaded = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/^["']|["']$/g, '')); return { first: stack[0], loaded: loaded.includes(stack[0]), size: parseFloat(s.fontSize), words: e.textContent.trim().slice(0, 30) }; });
  if (!face) add('WARN', 'lettering', 'no visible heading was found');
  else if (PLAIN.test(face.first)) add('FAIL', 'lettering', `the loudest words ("${face.words}") are set in ${face.first}, which belongs to every site`);
  else if (!face.loaded) add('FAIL', 'lettering', `the loudest words ask for ${face.first}, but it did not load, so people see a fallback`);
  else if (face.size < 44) add('WARN', 'lettering', `the loudest words are only ${Math.round(face.size)} pixels tall on a laptop`);

  const sections = await p.evaluate(shapes);
  if (sections.length < 3) add('WARN', 'sections', `only ${sections.length} full sections were found`);
  const twins = sections.slice(1).filter((s, i) => s.key === sections[i].key).map(s => s.name);
  if (twins.length > 1 && twins.length >= sections.length / 3) add('FAIL', 'sections', `sections are built like the one before them: ${twins.slice(0, 4).join('; ')}`);
  else if (twins.length) add('WARN', 'sections', `built like the section before it: ${twins.slice(0, 4).join('; ')}`);

  const task = await p.evaluate(() => ({ fields: [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(e => (e.labels?.[0] || e).checkVisibility()).length, live: document.querySelectorAll('[aria-live],[role=status],[role=alert],output').length, buttons: document.querySelectorAll('button').length }));
  if (!task.fields && !(task.live && task.buttons > 3)) add('FAIL', 'task', 'there is nothing to do: no form, basket, booking or tool that gives a result');
  else if (!task.live) add('WARN', 'task', 'no place announces a result or an error (aria-live, role=status or output)');

  // Walk down the page so late pictures load, taking the colour of each screen on the way.
  const H = await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; return document.documentElement.scrollHeight; }), stops = Math.min(18, Math.ceil(H / 900)); let hue = 0;
  for (let i = 0; i < stops; i++) { await p.evaluate(y => scrollTo(0, y), i * (H - 900) / Math.max(1, stops - 1)); await wait(220); hue += colourful(await read(p)) / stops; }
  if (hue < .1) add('FAIL', 'colour', `only ${pc(hue)} of the page has colour in it. Give whole areas a colour from the subject`);
  else if (hue < .2) add('WARN', 'colour', `only ${pc(hue)} of the page has colour in it. That suits a quiet subject; say why in DESIGN-RATIONALE.md`);
  const s = await p.evaluate(soft); s.bad.slice(0, 6).forEach(m => add('FAIL', 'sharp', m)); if (s.bad.length > 6) add('FAIL', 'sharp', `and ${s.bad.length - 6} more soft pictures`);
  [...new Set(faults)].slice(0, 5).forEach(f => add('FAIL', 'everywhere', `on a laptop, ${f}`)); await close();
}

async function world(b) { // reduced motion, so a picture that changes has changed because of the choice
  const { p, close } = await open(b, 1440, 900, { reducedMotion: 'reduce' }), list = await p.evaluate(choices); let best = { d: 0 };
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  for (const c of list) {
    try {
      const at = p.url(), sel = `[data-standard-pick="${c.id}"]`; await p.evaluate(s => { const e = document.querySelector(s); (e.labels?.[0] || e).scrollIntoView({ block: 'center' }); }, sel); await wait(450);
      const before = await read(p); await p.evaluate(([s, range]) => { const e = document.querySelector(s); if (range) { e.value = +e.value === +e.max ? e.min : e.max; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } else e.click(); }, [sel, c.range]); await wait(1100);
      if (p.url().split('#')[0] !== at.split('#')[0]) break;
      const d = differ(before, await read(p)); if (d > best.d) best = { d, name: c.name }; if (d > .3) break;
      await p.keyboard.press('Escape');
    } catch { /* a control that cannot be reached is not the one that changes the world */ }
  }
  if (!list.length) add('FAIL', 'world', 'the page offers no choice, so nothing about it can change');
  else if (best.d < .03) add('FAIL', 'world', `no choice changes what is on screen (the most was ${pc(best.d)}, from "${best.name || list[0].name}")`);
  else if (best.d < .1) add('WARN', 'world', `the biggest change from a choice was ${pc(best.d)} of the screen ("${best.name}"). Carry it into the ground, the light and the rest of the page`);
  await close(); return best;
}

async function phone(b) {
  const { p, faults, close } = await open(b, 390, 844, { hasTouch: true, isMobile: true }), cover = await p.evaluate(pictured);
  if (cover < .2) add('FAIL', 'subject', `only ${pc(cover)} of the first screen on a phone is picture. Give phones their own arrangement`);
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 1) add('FAIL', 'everywhere', `the page scrolls sideways by ${wide} pixels on a phone`);
  const heard = await p.evaluate(() => { const h = document.querySelector('h1'); if (!h) return null; const r = h.getBoundingClientRect(); return r.top < innerHeight; });
  if (heard === false) add('WARN', 'subject', 'the main heading is below the first screen on a phone');
  [...new Set(faults)].slice(0, 5).forEach(f => add('FAIL', 'everywhere', `on a phone, ${f}`)); await close();
}

// A heavy scene on a busy machine can take seconds to draw, and a page answers a scroll only when it draws. Wait for that, up to 20 seconds.
const drawn = p => p.evaluate(() => Promise.race([new Promise(r => setTimeout(r, 20000)), new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))]).then(() => {}));

async function logo(b, width, height, where) { // one logo, one place at a time, and the same drawing in both
  const { p, close } = await open(b, width, height), top = await p.evaluate(marks, true);
  if (top.drawn) {
    if (top.shown) add('FAIL', 'logo', `on ${where}, the first screen shows the logo twice: large, and again in the header. Let the large one shrink into the header (parts/homing-mark), or bring the small one in once it has gone`);
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; }); let later = { shown: 0 };
    for (const y of [1.6, 2.4, 2.2]) { await p.evaluate(k => scrollTo(0, innerHeight * k), y); await drawn(p); await wait(900); const m = await p.evaluate(marks, false); if (!m.still && (m.shown > later.shown || m.art)) later = m; } // the last step looks up, for headers that step aside
    if (!later.shown) add('FAIL', 'logo', `on ${where}, the logo drawn on the first screen is never seen again. Put it in the header, as the way back to the top`);
    else if (!later.art) add('FAIL', 'logo', `on ${where}, the first screen draws the logo but the header only types the name. Use the same drawing, simplified if it is too fine at that size`);
  }
  await close();
}

async function bare(b, noGL) {
  const words = p => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').length);
  const full = await open(b, 1440, 900), n = await words(full.p); await full.close();
  const plain = await open(b, 1440, 900, { javaScriptEnabled: false }), m = await words(plain.p), c = await plain.p.evaluate(pictured); await plain.close();
  if (m < n * .5) add('FAIL', 'everywhere', `without JavaScript only ${pc(m / Math.max(1, n))} of the words are there`);
  if (c < .1) add('WARN', 'everywhere', `without JavaScript the first screen is ${pc(c)} picture. Put a composed still in the HTML`);
  const flat = await open(noGL, 1440, 900), g = await flat.p.evaluate(pictured); if (g < .1) add('WARN', 'everywhere', `without WebGL the first screen is ${pc(g)} picture`);
  [...new Set(flat.faults.filter(f => f.startsWith('page error')))].slice(0, 3).forEach(f => add('FAIL', 'everywhere', `without WebGL, ${f}`)); await flat.close();
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), noGL = await chromium.launch({ args: ['--disable-3d-apis'] });
  try { await Promise.all([laptop(b), world(b), phone(b).then(() => bare(b, noGL)), logo(b, 1440, 900, 'a laptop').then(() => logo(b, 390, 844, 'a phone'))]); } finally { await b.close(); await noGL.close(); }
  const order = ['subject', 'sharp', 'colour', 'lettering', 'logo', 'world', 'sections', 'task', 'everywhere'], bad = out.filter(o => o.level === 'FAIL').length;
  if (args.includes('--json')) console.log(JSON.stringify(out, null, 1));
  else { out.sort((x, y) => (x.level > y.level) - (x.level < y.level) || order.indexOf(x.point) - order.indexOf(y.point)).forEach(o => console.log(`${o.level} ${o.point}: ${o.msg}`)); console.log(`standard-check: ${bad} missing, ${out.length - bad} to look at. It cannot see the idea: could a competitor use this page with the logo changed? What would people show a friend?`); }
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('standard-check could not run: ' + e.message.split('\n')[0]); process.exit(2); });
