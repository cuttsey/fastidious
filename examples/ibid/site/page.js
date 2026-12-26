import { SOURCES, FALL as ALL, FIELDS, OPEN } from './works.js';
import { WORKS } from './shapes.js';
import { Lens } from './lens.js';
const FALL = ALL.filter(k => WORKS[k]);

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const dotOf = k => `url(media/${k}-dot.webp)`;
let field = 'sea', motion = !still.matches, raf = 0, last = 0, lastY = 0;
root.classList.toggle('motion', motion);

/* ---------- light and dark: the new light opens from the switch ---------- */
const light = $('[data-light]');
const setLight = t => { root.dataset.theme = t; light.setAttribute('aria-pressed', t === 'dark'); $('span', light).textContent = t === 'dark' ? 'Lights on' : 'Lights off'; $$('meta[name=theme-color]').forEach(m => { m.removeAttribute('media'); m.content = t === 'dark' ? '#111214' : '#f3f4f2'; }); wake(); };
light.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('ibid-light', t); } catch {}
  if (!document.startViewTransition || !motion) return setLight(t);
  const b = $('i', light).getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => { root.classList.add('snap'); setLight(t); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('snap'))); }).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.4,0,.1,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
});

/* ---------- looking closely at one source ---------- */
const view = $('[data-view]'), look = $('[data-look]'), pic = $('img', look), zoom = $('#zoom'); let px = 0, py = 0;
const place = () => { const z = +zoom.value, mx = pic.offsetWidth * z / 2, my = pic.offsetHeight * z / 2; px = clamp(px, -mx, mx); py = clamp(py, -my, my); look.style.setProperty('--z', z); look.style.setProperty('--px', px + 'px'); look.style.setProperty('--py', py + 'px'); };
export function openSource(key, from) {
  const s = SOURCES[key]; if (!s) return; const seen = !!WORKS[key];
  $('h2', view).textContent = s.title; $('[data-v-by]').textContent = `${s.by}, ${s.date}`;
  $('[data-v-say]').textContent = s.say || 'A paper, so there is no picture to open. This is where to find it.';
  const fine = $('[data-v-fine]'); fine.replaceChildren(s.url ? make('a', { href: s.url, textContent: s.at }) : s.at, s.lic ? `. ${s.lic}` : '');
  view.classList.toggle('words-only', !seen); if (seen) { pic.src = `media/${key}.webp`; pic.alt = s.alt; } else { pic.removeAttribute('src'); pic.alt = ''; }
  zoom.value = 1; px = py = 0; place();
  const b = from?.getBoundingClientRect?.(); view.style.setProperty('--ox', (b ? b.x + b.width / 2 : innerWidth / 2) + 'px'); view.style.setProperty('--oy', (b ? b.y + b.height / 2 : innerHeight / 2) + 'px');
  view.showModal();
}
$('[data-shut]').addEventListener('click', () => view.close()); zoom.addEventListener('input', place);
const near = (z, x, y) => { const a = +zoom.value, b = clamp(z, 1, 6), cx = x - innerWidth / 2, cy = y - innerHeight / 2; px = cx - (cx - px) * b / a; py = cy - (cy - py) * b / a; zoom.value = b; place(); };
look.addEventListener('wheel', e => { e.preventDefault(); near(+zoom.value * Math.exp(-e.deltaY * .0016), e.clientX, e.clientY); }, { passive: false });
const fingers = new Map(); let spread = 0;
look.addEventListener('pointerdown', e => { look.setPointerCapture(e.pointerId); fingers.set(e.pointerId, e); spread = 0; });
look.addEventListener('pointermove', e => { const was = fingers.get(e.pointerId); if (!was) return; fingers.set(e.pointerId, e); if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (spread) near(+zoom.value * d / spread, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); spread = d; } else { px += e.clientX - was.clientX; py += e.clientY - was.clientY; place(); } });
for (const n of ['pointerup', 'pointercancel']) look.addEventListener(n, e => fingers.delete(e.pointerId));
look.addEventListener('dblclick', e => near(+zoom.value > 2 ? 1 : 3, e.clientX, e.clientY));
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openSource(b.dataset.open, b); });

/* ---------- the answer ---------- */
const said = $('[data-said]'); let sure = 1;
const stop = key => key ? Object.assign(make('button', { type: 'button', className: 'dot' + (WORKS[key] ? '' : ' paper') }), { style: WORKS[key] ? `background-image:${dotOf(key)}` : '' }) : make('span', { className: 'dot none' });
function answer(fresh) {
  const F = FIELDS[field]; $('[data-q]').textContent = F.q; const p = make('p');
  F.a.forEach(([words, key, level], i) => {
    const s = make('span', { className: 's' + (level < sure ? ' out' : '') + (fresh && motion ? ' in' : '') }); s.style.animationDelay = i * .12 + 's';
    const cut = words.lastIndexOf(' ') + 1, b = stop(key), end = make('span', { textContent: words.slice(cut) }); end.style.whiteSpace = 'nowrap';
    if (key) { b.dataset.open = key; b.setAttribute('aria-label', `Source: ${SOURCES[key].by}, ${SOURCES[key].title}, ${SOURCES[key].date}`); b.title = `${SOURCES[key].by}, ${SOURCES[key].date}`; } else b.append(make('span', { className: 'vh', textContent: '. This one is an open question.' }));
    end.append(b); s.append(words.slice(0, cut), end); p.append(s, ' ');
  });
  said.replaceChildren(p);
}
$$('input[name=sure]').forEach(i => i.addEventListener('change', () => { sure = +i.value; answer(false); }));

/* ---------- the four futures ---------- */
const reel = $('.reel'), film = $('[data-film]'), after = $('[data-after]'), years = $('[data-years]'); let want = still.matches ? 1 : 0, shown = 0, filmReady = false, near2 = false;
const run = make('div', { className: 'run' }); reel.before(run); run.append(reel);
const alts = { sea: after.alt, body: 'A person with a shaved head looks up at the bone-white prosthetic arm they are raising, in the pose of the engraving', land: 'A real field of wheat and cypresses in Van Gogh’s colours, with strips of olives and flowers and a small farm machine', sky: 'A night sky with stars where al-Sufi put his red dots, a faint horse between them, and observatory domes on the hill below' };
function futures() {
  const F = FIELDS[field]; $('[data-film-from]').textContent = F.film[0]; $('[data-film-say]').textContent = F.film[1]; after.src = `media/${field}-b.webp`; after.alt = alts[field]; pan();
  $('[data-uses] dl').replaceChildren(...F.uses.map(([a, b]) => make('div', {}, make('dt', { textContent: a }), make('dd', { textContent: b }))));
  filmReady = false; reel.classList.remove('playing'); if (near2) loadFilm();
}
// A narrow phone gets sheets of frames. A wider screen gets the film, fetched whole, since some hosts cannot send a film in pieces and it would stay on its first frame.
const narrow = matchMedia('(max-width: 700px) and (orientation: portrait)'), frames = $('[data-frames]'), brush = frames.getContext('2d'); let sheets = [], blob = '', asked = '';
function loadFilm() {
  const f = asked = field; sheets = []; reel.classList.remove('sheets', 'playing');
  if (narrow.matches) { for (const i of [0, 3, 1, 2]) { const s = new Image(); s.onload = () => { if (asked !== f) return; sheets[i] = s; reel.classList.add('sheets'); drawFrame(); }; s.src = `media/${f}-${i}.webp`; } return; }
  const start = src => { if (asked !== f || narrow.matches) return; film.src = src; film.preload = 'auto'; film.load(); film.play?.().then(() => film.pause()).catch(() => {}); };
  fetch(`media/${f}.mp4`).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { if (asked !== f) return; URL.revokeObjectURL(blob); start(blob = URL.createObjectURL(b.type ? b : new Blob([b], { type: 'video/mp4' }))); }).catch(() => start(`media/${f}.mp4`));
}
function drawFrame() {
  const w = frames.clientWidth, h = frames.clientHeight, d = Math.min(devicePixelRatio || 1, 2), at = clamp(want) * 31, a = Math.floor(at), W = Math.round(w * d), H = Math.round(h * d); if (!w) return;
  if (frames.width !== W || frames.height !== H) { frames.width = W; frames.height = H; }
  const put = (i, alpha) => { const s = sheets[i >> 3]; if (!s) return false; const n = i & 7, k = Math.max(W / 800, H / 1040), slip = (mix(...PAN[field], ease(at / 31)) - mix(...PAN[field], ease(i / 31))) / 100 * (1848 - 880), cw = W / k, ch = H / k; brush.globalAlpha = alpha; brush.drawImage(s, (n & 3) * 880 + clamp((880 - cw) / 2 + slip, 0, 880 - cw), (n >> 2) * 1040 + (1040 - ch) / 2, cw, ch, 0, 0, W, H); return true; };
  if (!put(a, 1)) { const near = sheets.map((s, i) => s && i).filter(i => i != null).sort((x, y) => Math.abs(x * 8 + 4 - a) - Math.abs(y * 8 + 4 - a))[0]; if (near != null) put(near * 8 + (near * 8 > a ? 0 : 7), 1); }
  else if (at > a) put(a + 1, at - a);
}
narrow.addEventListener('change', () => near2 && loadFilm());
addEventListener('pointerdown', () => { if (filmReady && film.paused) film.play().then(() => { film.pause(); seek(); }).catch(() => {}); }, { once: true });   // some phones paint nothing until a touch
film.addEventListener('loadeddata', () => { filmReady = true; film.pause(); shown = -1; seek(); reel.classList.add('playing'); wake(); });
const PAN = { sea: [8, 64], body: [0, 56], land: [30, 70], sky: [5, 36] }, pan = () => reel.style.setProperty('--side', mix(...PAN[field], ease(clamp(want))) + '%');   // on a phone the film is wider than the screen, so the view crosses it
const seek = () => { pan(); if (narrow.matches) drawFrame(); if (!filmReady || film.seeking) return; const t = clamp(want) * (film.duration - .06); if (Math.abs(t - film.currentTime) > .02) film.currentTime = t; };
film.addEventListener('seeked', seek);
new IntersectionObserver(([e]) => { if (e.isIntersecting && !near2) { near2 = true; loadFilm(); } }, { rootMargin: '120% 0px' }).observe(reel);
years.addEventListener('input', () => { want = years.value / 1000; say(); if (motion) { const r = run.getBoundingClientRect(), room = r.height - innerHeight; if (room > 50) scrollTo({ top: scrollY + r.top + room * clamp(want * .84 + .06), behavior: 'instant' }); } seek(); });
const say = () => years.setAttribute('aria-valuetext', want < .1 ? 'The work of art' : want > .9 ? 'The imagined future' : `${Math.round(want * 100)}% of the way`);

/* ---------- the field you ask about ---------- */
let from = null, turn = 1;
function setField(f) { if (f === field) return; from = field; field = f; turn = motion ? 0 : 1; root.dataset.field = f; const k = FIELDS[f].hero, s = SOURCES[k]; heroStill(k); $('[data-hero-cite]').textContent = FIELDS[f].film[0]; lens?.load(k, WORKS[k]).then(wake); answer(true); futures(); wake(); }
function heroStill(k) { const im = $('.hero .still'); im.srcset = `media/${k}-s.webp 1100w, media/${k}.webp 2560w`; im.src = `media/${k}.webp`; im.alt = SOURCES[k].alt; im.style.objectPosition = FRAMES[k].map(v => v * 100 + '%').join(' '); }
$$('input[name=field]').forEach(i => { i.addEventListener('change', () => setField(i.value)); i.closest('label').addEventListener('pointerenter', () => lens?.load(FIELDS[i.value].hero, WORKS[FIELDS[i.value].hero]), { once: true }); });

/* ---------- first screen: one full stop, large enough to look into ---------- */
const FRAMES = { wave: [.36, .42], vesalius: [.44, .23], wheat: [.7, .42], pegasus: [.46, .3] }, HERO = { wave: .92, vesalius: .86, wheat: .8, pegasus: .84 };   // centre, and how much of the work the circle holds
const heroEl = $('.hero'), heroCanvas = $('#stop'); let lens, mouse = null, glassAt = 0, glassTo = 0, gx = 0, gy = 0;
try { lens = new Lens(heroCanvas); lens.onfail = () => { lens = null; root.classList.remove('live'); root.classList.add('no-lens'); }; lens.onload = () => wake(); lens.load('wave', WORKS.wave).then(() => { if (lens) root.classList.add('live'); wake(); }); } catch { root.classList.add('no-lens'); }
heroCanvas.addEventListener('webglcontextlost', () => { root.classList.remove('live', 'falling'); root.classList.add('no-lens'); lens = null; });
const hole = () => { const cs = getComputedStyle($('.stage')), t = $('.hero .still'), w = t.offsetWidth; return { x: t.offsetLeft + w / 2, y: t.offsetTop + w / 2, r: w / 2 }; };
let home = hole();
function drawHero() {
  const p = motion ? clamp(scrollY / Math.max(1, heroEl.offsetHeight - innerHeight)) : 0, g = p * p * (3 - 2 * p), far = Math.hypot(lens.w, lens.h) * .56;
  const x = mix(home.x, lens.w / 2, g), y = mix(home.y, lens.h / 2, g), r = mix(home.r, far, g * g * .35 + g * .65);
  lens.clear(); const paint = (key, radius) => { const f = FRAMES[key], w = WORKS[key], short = Math.min(1, w.h / w.w) * HERO[key], k0 = short / (home.r * 2), wide = Math.min(1 / lens.w, w.h / w.w / lens.h) * .98, k = mix(k0, wide, g);
    const halfX = Math.min(r, lens.w / 2) * k, halfY = Math.min(r, lens.h / 2) * k * w.w / w.h; const fx = clamp(mix(f[0], .5, g * .6), Math.min(halfX, .5), Math.max(1 - halfX, .5)), fy = clamp(mix(f[1], .5, g * .3), Math.min(halfY, .5), Math.max(1 - halfY, .5));
    return lens.draw(key, { x, y, r: radius, focus: [fx, fy], k, rim: 1 - g, glass: glassAt > .01 && turn >= 1 ? [gx, gy, Math.min(home.r * .36, 130) * ease(glassAt)] : null }); };
  const now = FIELDS[field].hero, old = from && FIELDS[from].hero;
  if (turn < 1 && old) { paint(old, r); if (lens.tex[now]?.low) paint(now, r * ease(turn)); } else paint(now, r);
  const w = $('.words'), o = $('[data-open-hero]'); w.style.opacity = o.style.opacity = clamp(1 - p * 4.5); w.style.visibility = p > .24 ? 'hidden' : ''; w.style.translate = `0 ${-p * 160}px`;
  heroEl.dataset.r = r; heroEl.dataset.x = x; heroEl.dataset.y = y;
}
const stage = $('.stage'), inStop = e => { const b = stage.getBoundingClientRect(); return Math.hypot(e.clientX - b.left - heroEl.dataset.x, e.clientY - b.top - heroEl.dataset.y) < heroEl.dataset.r; };
stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = stage.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top]; glassTo = inStop(e) && !e.target.closest('.words *,.open') ? 1 : 0; if (glassAt < .02) [gx, gy] = mouse; stage.style.cursor = glassTo ? 'none' : ''; wake(); });
stage.addEventListener('pointerleave', () => { glassTo = 0; wake(); });
stage.addEventListener('click', e => { if (!e.target.closest('label,button,a,input') && inStop(e)) openSource(FIELDS[field].hero, { getBoundingClientRect: () => ({ x: e.clientX, y: e.clientY, width: 0, height: 0 }) }); });
$('[data-open-hero]').addEventListener('click', e => openSource(FIELDS[field].hero, e.currentTarget));

/* ---------- the fall: each work is found inside a full stop in the one before ---------- */
for (const s of ['[data-works]', '[data-unknown]', '[data-cited]', '[data-rail]']) $(s).replaceChildren();   // the lists in the page are for readers without JavaScript
const list = $('[data-works]'), rail = $('[data-rail]'), well = $('.well'), you = $('.you'); let fall, at = -1;
FALL.forEach((k, i) => { const s = SOURCES[k], w = WORKS[k]; const im = make('img', { src: `media/${k}-s.webp`, alt: s.alt, loading: 'lazy', width: w.w, height: w.h });
  list.append(make('li', { id: 'work-' + k }, make('figure', {}, im, make('figcaption', {}, make('b', { textContent: `${s.title}` }), make('i', { textContent: `${s.by}, ${s.date}` }), s.say))));
  const b = make('button', { type: 'button', textContent: s.year }); b.style.setProperty('--at', dotOf(k)); b.setAttribute('aria-label', `${s.title}, ${s.date}`); b.addEventListener('click', () => scrollTo({ top: well.offsetTop + (i + .001) / FALL.length * (well.offsetHeight - innerHeight) })); rail.append(b); });
if (lens && motion) { try { fall = new Lens($('#well')); fall.onfail = () => { fall = null; root.classList.remove('falling'); }; fall.onload = () => wake(); root.classList.add('falling'); $('#well').addEventListener('webglcontextlost', () => { fall = null; root.classList.remove('falling'); }); } catch { fall = null; } }
const GAP = 13;                                  // each work is this many times smaller than the one it sits in
function drawFall() {
  const box = well.getBoundingClientRect(), room = box.height - innerHeight, raw = clamp(-box.top / room) * FALL.length; if (box.top > innerHeight * 1.5 || box.bottom < -innerHeight) return;
  const i = Math.min(FALL.length - 1, Math.floor(raw)), t = raw - i, z = t < .2 ? 0 : (t - .2) / .8, e = z * z * (1.6 - .6 * z), W = fall.w, H = fall.h, tall = W < 760;
  for (const j of [i, i + 1, i + 2]) if (FALL[j]) fall.load(FALL[j], WORKS[FALL[j]], j === i + 2); FALL.forEach((k, j) => { if (j < i - 1 || j > i + 2) fall.drop(k); });
  fall.clear(); const key = FALL[i], w = WORKS[key], cover = Math.min(1 / W, w.h / w.w / H), big = Math.pow(GAP, e), k = cover / big, R = Math.hypot(W, H) * .56;
  // aim: the middle of the work at rest, sliding to the full stop within it as the fall begins; the point moves to the middle of the screen
  const hx = clamp(w.f[0], .5 * cover * W, 1 - .5 * cover * W), hy = clamp(w.f[1], .5 * cover * H * w.w / w.h, 1 - .5 * cover * H * w.w / w.h);
  const sx = (w.f[0] - hx) / cover, sy = (w.f[1] - hy) / (cover * w.w / w.h), s = Math.pow(1 - z, 1.5), cx = W / 2 + sx * s, cy = H / 2 + sy * s;
  fall.draw(key, { x: W / 2, y: H / 2, r: R, focus: [w.f[0] - (cx - W / 2) * k, w.f[1] - (cy - H / 2) * k * w.w / w.h], k, rim: 0, dim: 1 - .25 * ease(z) });
  const next = FALL[i + 1], start = Math.max(7, W * .006), r = start * Math.pow(R * 1.02 / start, next ? e : Math.min(1, e * 1.25)), pulse = z === 0 ? 1 + .22 * Math.sin(performance.now() / 420) : 1;
  if (next) { const n = WORKS[next], nc = Math.min(1 / W, n.h / n.w / H), nk = Math.min(nc * R * 1.02 / Math.max(r, 1), Math.max(nc, Math.min(1, n.h / n.w) / (2 * r))), ha = Math.min(r, W / 2) * nk, hb = Math.min(r, H / 2) * nk * n.w / n.h, nx = clamp(n.f[0], Math.min(ha, .5), Math.max(1 - ha, .5)), ny = clamp(n.f[1], Math.min(hb, .5), Math.max(1 - hb, .5));
    fall.draw(next, { x: cx, y: cy, r: r * pulse + 3, ink: [1, 1, 1] }); if (!fall.draw(next, { x: cx, y: cy, r: r * pulse, focus: [nx, ny], k: nk, rim: 1 - ease(clamp((z - .6) / .4)) })) fall.draw(next, { x: cx, y: cy, r, ink: [.1, .1, .1] }); }
  else { const c = getComputedStyle(root).getPropertyValue('--wall').trim(), v = parseInt(c.slice(1), 16); fall.draw(key, { x: cx, y: cy, r: r * pulse, ink: [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255] }); you.classList.toggle('on', r > R * .8); }
  if (next) you.classList.remove('on');
  const nowAt = t > .8 && next ? i + 1 : i, hide = t > .42 && (!next || t <= .8); if (nowAt !== at) { at = nowAt; $$('button', rail).forEach((b, j) => j === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
  [...list.children].forEach((li, j) => li.classList.toggle('on', j === at && !hide)); deep.style.setProperty('--gone', 0); rail.style.visibility = next || z < .7 ? '' : 'hidden';
  return z === 0 && t > 0;
}
const deep = $('.deep');
deep.addEventListener('click', e => { if (at >= 0 && !e.target.closest('button')) openSource(FALL[at], { getBoundingClientRect: () => ({ x: e.clientX, y: e.clientY, width: 0, height: 0 }) }); });

/* ---------- open questions ---------- */
let picked = '';
OPEN.forEach(q => { const cut = q.lastIndexOf(' ') + 1, end = make('span'); end.style.whiteSpace = 'nowrap'; end.append(q.slice(cut), make('i')); const b = make('button', { type: 'button' }, q.slice(0, cut), end); b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => { picked = picked === q ? '' : q; $$('[data-unknown] button').forEach(o => o.setAttribute('aria-pressed', String(o === b && !!picked))); const box = $('#question'); if (picked || OPEN.some(o => box.value === o + '?')) { box.value = picked && picked + '?'; clean(box); } }); $('[data-unknown]').append(make('li', {}, b)); });

/* ---------- where each pound goes ---------- */
const PARTS = [['Authors and artists still living', 9, 'noteg'], ['Museums, libraries and archives', 6, 'wave'], ['People who check the answers', 7, 'vesalius'], ['Computing and power', 6, 'hole'], ['Running Ibid.', 4, 'pearl']];
const PLANS = { reader: { price: 0 }, desk: { price: 32, parts: PARTS }, institute: { price: 26, min: 20, parts: PARTS.map(([a, n, k], i) => [a, [8, 5, 6, 4, 3][i], k]) } };
const coins = $('[data-coins]'), split = $('[data-split]'), seats = $('#seats'), pounds = n => '£' + n.toLocaleString('en-GB');
function plan(fresh) {
  const id = $('input[name=plan]:checked').value, P = PLANS[id];
  if (fresh) {
    coins.replaceChildren(); split.replaceChildren(); coins.classList.remove('dim');
    if (!P.parts) { coins.append(make('p', { textContent: 'Nothing to share out. Desk and Institute plans carry the cost.' })); split.append(make('div', {}, make('dt', { textContent: 'What you pay' }), make('dd', { textContent: '£0' }))); }
    else { let n = 0; P.parts.forEach(([name, amount, key], j) => { for (let c = 0; c < amount; c++) { const i = make('i'); i.style.cssText = `--c:${dotOf(key)};animation-delay:${n++ * 18}ms`; i.dataset.j = j; coins.append(i); }
      const row = make('div', {}, make('dt', { textContent: name }), make('dd', { textContent: '£' + amount })); row.style.setProperty('--c', dotOf(key)); const lit = on => { coins.classList.toggle('dim', on); $$('i', coins).forEach(i => i.classList.toggle('lit', on && +i.dataset.j === j)); }; row.addEventListener('pointerenter', () => lit(true)); row.addEventListener('pointerleave', () => lit(false)); split.append(row); });
      coins.onpointerover = e => { const j = e.target.dataset?.j; if (j == null) return; coins.classList.add('dim'); $$('i', coins).forEach(i => i.classList.toggle('lit', i.dataset.j === j)); }; coins.onpointerleave = () => coins.classList.remove('dim'); }
  }
  const n = Math.floor(+seats.value), out = $('[data-total]');
  if (!(n >= 1 && n <= 5000)) { out.textContent = 'Enter a number from 1 to 5,000.'; return; }
  if (id === 'reader') out.textContent = 'Free for everybody who asks.';
  else if (P.min && n < P.min) out.textContent = `Institute starts at ${P.min} people. For ${n}, Desk comes to ${pounds(n * 32)} a month.`;
  else out.textContent = `${pounds(n * P.price)} a month, of which ${pounds(n * (P.parts[0][1] + P.parts[1][1]))} goes to the people and places it cites.`;
}
$$('input[name=plan]').forEach(i => i.addEventListener('change', () => { if (i.value === 'institute' && +seats.value < 20) seats.value = 20; plan(true); })); seats.addEventListener('input', () => plan(false));

/* ---------- the question ---------- */
const form = $('[data-form]'), filed = $('[data-filed]'), WRONG = { question: 'Write the question you would bring.', name: 'Tell us who is asking.', email: 'Enter an email, such as name@example.org.' };
const bad = i => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value.trim())); function clean(i) { i.removeAttribute('aria-invalid'); $('#e-' + i.id).textContent = ''; }
const flag = i => { i.setAttribute('aria-invalid', 'true'); $('#e-' + i.id).textContent = WRONG[i.name]; }; let held = false; const boxes = $$('input,textarea', form);
boxes.forEach(i => { i.addEventListener('input', () => i.getAttribute('aria-invalid') && !bad(i) && clean(i)); i.addEventListener('blur', () => { const tell = () => i.value && bad(i) && flag(i); held ? addEventListener('pointerup', () => setTimeout(tell), { once: true }) : tell(); }); });
addEventListener('pointerdown', () => held = true, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => held = false, true);   // never move a button while it is being pressed
const texts = s => s.replace(/[{}\\]/g, '').replace(/[&%$#_]/g, '\\$&');
const bib = (who, q) => { const y = new Date().getFullYear(); const one = ([k, s]) => `@misc{${k},\n  author = {{${texts(s.by)}}},\n  title = {${texts(s.title)}},\n  year = {${texts(s.date)}},\n  howpublished = {${texts(s.at)}}${s.url ? `,\n  url = {${s.url}}` : ''}\n}`; return [`@unpublished{you,\n  author = {${texts(who)}},\n  title = {${texts(q)}},\n  year = {${y}},\n  note = {An open question}\n}`, ...Object.entries(SOURCES).filter(([, s]) => LIST.includes(s)).map(one)].join('\n\n') + '\n'; };
form.addEventListener('submit', e => { e.preventDefault(); boxes.forEach(clean); const wrong = boxes.filter(bad); wrong.forEach(flag); if (wrong.length) return wrong[0].focus();
  const who = form.elements.name.value.trim(), q = form.elements.question.value.trim(), n = LIST.length + 1;
  const h = make('h3', { textContent: 'The next source is ' }), last = make('span', { textContent: who.split(' ').pop() }); last.style.whiteSpace = 'nowrap'; last.append(make('i')); h.append(who.split(' ').slice(0, -1).join(' ') + ' ', last);
  const save = make('button', { className: 'go', type: 'button' }, 'Save the reading list', make('i')); save.addEventListener('click', () => { const a = make('a', { href: URL.createObjectURL(new Blob([bib(who, q)], { type: 'application/x-bibtex' })), download: 'ibid-reading-list.bib' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  const again = make('button', { className: 'again', type: 'button', textContent: 'Change the question' }); again.addEventListener('click', () => { filed.hidden = true; form.hidden = false; $('#question').focus(); });
  filed.replaceChildren(h, make('p', { className: 'cite', textContent: `${n}. ${who} (${new Date().getFullYear()}). ${q} Open question.` }), make('p', { textContent: `Yours now heads a list of ${n}. Save it as a .bib file for Zotero, EndNote or LaTeX. Nothing was sent.` }), save, again); form.hidden = true; filed.hidden = false; filed.focus({ preventScroll: true }); filed.scrollIntoView({ block: 'center' }); });

/* ---------- works cited ---------- */
const LIST = [...new Map(Object.values(SOURCES).map(s => [s.title, s])).values()];
LIST.sort((a, b) => a.by.localeCompare(b.by, 'en') || a.title.localeCompare(b.title)).forEach(s => { const li = make('li', {}, `${s.by.replace(/\.$/, '')}. `, make('em', { textContent: s.title }), `, ${s.date}. `); li.append(s.url ? make('a', { href: s.url, textContent: s.at }) : s.at, s.lic ? `. ${s.lic}.` : '.'); $('[data-cited]').append(li); });

/* ---------- one loop, asleep unless something moves ---------- */
const top = $('.top');
function frame(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let busy = false; const y = scrollY;
  if (Math.abs(y - lastY) > 4) { top.classList.toggle('away', y > lastY && y > innerHeight * .6); lastY = y; }
  if (turn < 1) { if (lens?.tex[FIELDS[field].hero]?.low || !lens) turn = Math.min(1, turn + dt / .95); busy = true; }
  if (Math.abs(glassTo - glassAt) > .004) { glassAt += (glassTo - glassAt) * (1 - Math.exp(-dt * 11)); busy = true; } else glassAt = glassTo;
  if (mouse && glassAt > 0) { const f = 1 - Math.exp(-dt * 18); if (Math.hypot(mouse[0] - gx, mouse[1] - gy) > .2) busy = true; gx += (mouse[0] - gx) * f; gy += (mouse[1] - gy) * f; }
  if (lens && y < heroEl.offsetHeight + 50) drawHero();
  const r = run.getBoundingClientRect(); if (motion && r.top < innerHeight && r.bottom > 0) { const goal = clamp((clamp(-r.top / Math.max(1, r.height - innerHeight)) - .06) / .84); want += (goal - want) * (1 - Math.exp(-dt * 12)); if (Math.abs(goal - want) > .001) busy = true; else want = goal; if (document.activeElement !== years || !years.matches(':active')) years.value = want * 1000; say(); seek(); }
  if (fall && drawFall()) busy = true;
  const sh = $('.sheet'), sr = sh.getBoundingClientRect(); if (motion && sr.top < innerHeight && sr.bottom > 0) sh.style.setProperty('--slip', `${-clamp((innerHeight - sr.top) / (innerHeight + sr.height)) * sr.height * .28}px`);
  if (busy && !document.hidden) wake();
}
function wake() { raf ||= requestAnimationFrame(frame); }
addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);
new ResizeObserver(() => { if (narrow.matches) drawFrame(); lens?.fit(); fall?.fit(); home = hole(); wake(); }).observe(stage);
still.addEventListener('change', () => location.reload());
years.value = want * 1000; setLight(root.dataset.theme); answer(false); plan(true); heroStill('wave'); say(); wake();
root.dataset.ready = 'true';
