const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 800px)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
const wait = matchMedia('(prefers-reduced-data: reduce)').matches || navigator.connection?.saveData;
const file = n => `media/${n}${small ? '-small' : ''}.mp4`;

/* ---------- header ---------- */
const top_ = $('#top'), hero = $('.hero');
let lastY = scrollY;
const header = () => { const y = scrollY; top_.classList.toggle('solid', y > 24); if (Math.abs(y - lastY) > 6) { top_.classList.toggle('away', y > lastY && y > hero.offsetHeight); lastY = y; } };
const seen = new IntersectionObserver(es => es.forEach(e => { const a = $(`.top nav a[href="#${e.target.id}"]`); if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -50%' });
$$('#tern,#inside,#colours,#figures').forEach(s => seen.observe(s));

/* ---------- the road and the throttle ---------- */
const road = $('#road'), roadBox = $('.road');
road.src = file('road');
if (still || wait) { road.removeAttribute('autoplay'); road.pause(); } else road.play().catch(() => {});
new IntersectionObserver(([e]) => { if (still || wait) return; e.isIntersecting ? road.play().catch(() => {}) : (road.pause(), let_go()); }).observe(hero);
$('#ticks').innerHTML = Array.from({ length: 28 }, (_, i) => { const a = -120 + i * 240 / 27, big = i % 3 === 0; return `<path transform="rotate(${a} 80 80)" d="M80 ${big ? 13 : 14}V${big ? 26 : 20}"${big ? ' style="stroke-width:3.6"' : ''}/>`; }).join('') + '<path class="hot" transform="rotate(120 80 80)" d="M80 16v7"/><path class="hot" transform="rotate(111 80 80)" d="M80 16v7"/>';
const pedal = $('#throttle'), needle = $('#needle');
let held = false, rev = .13, gear = 1, cut = 0, speed = 0, turning = false, tPrev = 0;
/* sound: a V8 made from its firing pulses. It starts only when asked for. */
let snd = null, loud = false;
const engine = () => {
  const c = new AudioContext(), out = c.createGain(), low = c.createBiquadFilter(), bend = c.createWaveShaper(), mix = c.createGain();
  out.gain.value = 0; low.type = 'lowpass'; low.Q.value = 1.4;
  bend.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 2.6));
  const osc = [[.25, 'sawtooth', .42], [.5, 'sawtooth', .5], [1, 'square', .24], [1.503, 'sawtooth', .12]].map(([k, type, v]) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; g.gain.value = v; o.connect(g).connect(mix); o.start(); return [o, k]; });
  const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); let b = 0;
  for (let i = 0; i < d.length; i++) d[i] = b = b * .93 + (Math.random() * 2 - 1) * .24;
  const hiss = c.createBufferSource(), hg = c.createGain(); hiss.buffer = n; hiss.loop = true; hiss.connect(hg).connect(mix); hiss.start();
  mix.connect(bend).connect(low).connect(out).connect(c.destination);
  return { c, set(r, on) { const t = c.currentTime, f = (900 + r * 7700) / 60 * 4; osc.forEach(([o, k]) => o.frequency.setTargetAtTime(f * k, t, .02)); low.frequency.setTargetAtTime(380 + r * (held ? 3400 : 1300), t, .05); hg.gain.setTargetAtTime(.25 + r * .5, t, .05); out.gain.setTargetAtTime(on ? .05 + r * (held ? .13 : .05) : 0, t, .08); } };
};
const run = t => {
  const dt = Math.min(.05, (t - tPrev) / 1000 || .016); tPrev = t;
  if (cut > 0) { cut -= dt; rev += (.5 - rev) * dt * 14; }
  else if (held) { rev += dt * (1.05 / (1 + gear * .55)) * (1.12 - rev); if (rev > .95) { if (gear < 6) { gear++; cut = .16; } else rev = .95 - Math.random() * .03; } }
  else { rev += (.13 - rev) * dt * 1.7; if (rev < .3) gear = 1; }
  speed += ((held ? 1 : 0) - speed) * dt * (held ? .9 : 1.6);
  needle.style.setProperty('--rev', (-120 + rev * 240 + (held ? Math.sin(t / 23) * .8 : 0)) + 'deg');
  if (!still) { try { road.playbackRate = 1 + speed * 1.5; } catch {} roadBox.style.transform = `scale(${1 + speed * .055}) translate(${Math.sin(t / 47) * speed * .09}%, ${Math.sin(t / 31) * speed * .12}%)`; }
  snd?.set(rev, loud);
  if (held || speed > .004 || Math.abs(rev - .13) > .004) requestAnimationFrame(run); else { turning = false; roadBox.style.transform = ''; }
};
const press = () => { if (held) return; held = true; pedal.classList.add('on'); if (loud) snd?.c.resume(); if (wait) road.play().catch(() => {}); if (!turning) { turning = true; tPrev = performance.now(); requestAnimationFrame(run); } };
function let_go() { held = false; pedal.classList.remove('on'); }
pedal.addEventListener('pointerdown', e => { if (e.button) return; pedal.setPointerCapture(e.pointerId); press(); });
['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(n => pedal.addEventListener(n, let_go));
pedal.addEventListener('contextmenu', e => e.preventDefault());
pedal.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(); } });
pedal.addEventListener('keyup', let_go);
needle.style.setProperty('--rev', '-89deg');
$('#sound').addEventListener('click', e => {
  loud = !loud; e.currentTarget.setAttribute('aria-pressed', loud); $('b', e.currentTarget).textContent = loud ? 'on' : 'off';
  if (loud) { snd ??= engine(); snd.c.resume(); snd.set(rev, true); } else snd?.set(rev, false);
});
new IntersectionObserver(([e]) => { if (snd) e.isIntersecting && loud ? snd.c.resume() : snd.c.suspend(); }).observe(hero);
document.addEventListener('visibilitychange', () => { if (document.hidden) { let_go(); snd?.c.suspend(); } });

/* ---------- films that follow the scroll ---------- */
const reels = [];
const reel = (video, box, name, part, draw) => {
  const r = { video, box, part, draw, at: 0, p: 0, on: false, ready: false };
  if (still) { draw(1, true); return r; }
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); fetch(file(name)).then(x => x.blob()).then(b => { video.preload = 'auto'; video.src = URL.createObjectURL(b); video.load(); }).catch(() => {}); }, { rootMargin: '150% 0px' }).observe(box);
  new IntersectionObserver(([e]) => { r.on = e.isIntersecting; if (r.on) tick(); }).observe(box);
  video.addEventListener('loadeddata', () => { r.ready = true; video.play().then(() => video.pause()).catch(() => {}); tick(); }, { once: true });
  reels.push(r); return r;
};
let going = false;
const tick = () => { if (!going) { going = true; requestAnimationFrame(step); } };
const step = () => {
  let more = false;
  for (const r of reels) {
    if (!r.on) continue;
    const b = r.box.getBoundingClientRect(); r.p = clamp(-b.top / (b.height - innerHeight));
    const want = clamp(r.p / r.part); r.at += (want - r.at) * .2; if (Math.abs(want - r.at) < .0008) r.at = want; else more = true;
    if (r.ready && !r.video.seeking) { const t = r.at * (r.video.duration - .06); if (Math.abs(t - r.video.currentTime) > .02) r.video.currentTime = t; } else if (r.ready) more = true;
    r.draw(r.at, false);
  }
  going = false; if (more) tick();
};
const lines = $$('.cabin-words p');
reel($('#cabin'), $('.cabin'), 'cabin', 1, p => { if (!still) lines.forEach((l, i) => l.classList.toggle('on', i === Math.min(2, Math.floor(p * 3)))); });

/* ---------- inside the car ---------- */
const box = $('.inside'), rig = $('#rig'), panel = $('#part'), bar = $('#parts'), hint = $('#hint');
const PARTS = {   // name, words, facts, middle and size of the part in the picture
  engine: ['Engine', 'It sits behind the seats and ahead of the back wheels, so the heaviest thing in the car turns with you instead of after you. Each cylinder breathes through its own polished trumpet. You will hear all eight.', [['Layout', '4.0-litre V8'], ['Power', '485 hp'], ['Limit', '8,600 rpm']], .672, .415, 2.5],
  exhaust: ['Exhaust', 'Welded by hand from thin titanium, which turns bronze and then blue as it gets hot. By the end of the first summer, no two cars match.', [['Weight', '9 kg'], ['Colour', 'Your driving decides']], .765, .405, 2.7],
  tub: ['Carbon tub', 'The part that holds you, and everything else bolts to it. It is stiff enough that the springs do the moving and the car does not.', [['Weight', '78 kg'], ['Cured for', 'Six hours, under pressure']], .5, .47, 1.5],
  seats: ['Cabin', 'Two seats in leather that will crease and darken where you sit. They are fixed low in the tub. The pedals and the wheel move to meet you.', [['Seat weight', '11 kg each'], ['Adjusts', 'Wheel and pedals']], .525, .46, 2.1],
  front: ['Cooling and steering', 'The radiators sit in the nose, where the air is cold and there is plenty of it. The steering rack runs just behind them, joined to your hands by a plain steel column.', [['Radiators', 'Three'], ['Turns, lock to lock', '2.4']], .3, .6, 2.1],
  rear: ['Frame and springs', 'An aluminium frame carries the engine and the back suspension. The yellow springs are wound for British roads, which means bumps in the middle of corners.', [['Suspension', 'Double wishbone'], ['Settings', 'One, and it is right']], .755, .5, 2.4],
  wheels: ['Wheels and brakes', 'Forged wheels, with drilled discs you can see through the spokes. The pedal stays firm all the way down a long hill, and the wheels are easy to clean.', [['Front discs', '380 mm'], ['Tyres', '245 front, 305 back']], .39, .685, 2.1],
  lights: ['The light line', 'One slim lamp in each wing and one unbroken red line across the tail. It is how you will know a Tern in the mirror, briefly.', [['Reach', '350 metres'], ['Type', 'LED, dips by itself']], .27, .625, 3]
};
const KEYS = ['none', 'tub', 'seats', 'engine', 'exhaust', 'wheels', 'front', 'rear', 'lights'];
let picked = null, near = null, open_ = false;
bar.innerHTML = Object.entries(PARTS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false">${v[0]}</button>`).join('');
const btn = k => $(`[data-k="${k}"]`, bar);
const show = k => { if (k) rig.style.setProperty('--m', `url(media/part-${k}.webp)`); box.classList.toggle('picked', !!k); };
Object.keys(PARTS).forEach(k => { new Image().src = `media/part-${k}.webp`; });
const aim = () => {   // move the picture so the part stands clear of its words
  if (!picked) { rig.style.transform = ''; return; }
  const [, , , x, y, z0] = PARTS[picked], w = rig.offsetWidth, h = rig.offsetHeight, up = innerWidth <= 800, z = up ? Math.max(1.05, z0 * .78) : Math.max(1.1, z0 * .74);
  const tx = innerWidth * (up ? .5 : .37), ty = innerHeight * (up ? .36 : .5), ox = innerWidth / 2 - w / 2, oy = innerHeight / 2 - h / 2;
  let dx = tx - ox - x * w * z, dy = ty - oy - y * h * z;
  if (!up) { dx = clamp(dx, innerWidth - ox - w * z, -ox); dy = clamp(dy, innerHeight - oy - h * z, -oy); }
  rig.style.transform = `translate(${dx}px,${dy}px) scale(${z})`;
};
const pick = (k, focus) => {
  picked = k === picked ? null : k; $$('button', bar).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === picked));
  show(picked); aim(); panel.hidden = !picked; if (!picked) return;
  const [name, words, facts] = PARTS[picked];
  panel.innerHTML = `<h3>${name}</h3><p>${words}</p><dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><button type="button" class="btn small">See the whole car</button>`;
  panel.style.animation = 'none'; panel.offsetWidth; panel.style.animation = '';
  $('button', panel).onclick = () => { const b = btn(picked); pick(null); b.focus({ preventScroll: true }); };
  btn(picked).scrollIntoView({ block: 'nearest', inline: 'center', behavior: still ? 'auto' : 'smooth' });
};
bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.k); });
box.addEventListener('keydown', e => { if (e.key === 'Escape' && picked) { const b = btn(picked); pick(null); b.focus({ preventScroll: true }); } });
const explore = on => { if (on === open_) return; open_ = on; box.classList.toggle('explore', on); hint.textContent = on ? (matchMedia('(hover:hover)').matches ? 'Point at any part, then press it to go closer.' : 'Tap any part to go closer.') : 'Keep scrolling and the body lifts away.'; if (!on) { if (picked) pick(null); near = null; show(null); } };
/* a small map tells which part is under the pointer */
const map = new Image(); let px = null; map.onload = () => { const c = document.createElement('canvas'); c.width = map.width; c.height = map.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(map, 0, 0); try { px = x.getImageData(0, 0, c.width, c.height); } catch {} }; map.src = 'media/map.png';
const under = e => { if (!px) return null; const b = rig.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * px.width), y = Math.floor((e.clientY - b.top) / b.height * px.height); if (x < 0 || y < 0 || x >= px.width || y >= px.height) return null; const k = KEYS[Math.round(px.data[(y * px.width + x) * 4] / 28)]; return k && k !== 'none' ? k : null; };
const hover = k => { if (k === near) return; near = k; $$('button', bar).forEach(b => b.classList.toggle('near', b.dataset.k === k)); if (!picked) { show(k); box.classList.toggle('picked', !!k); } };
rig.addEventListener('pointermove', e => { if (open_ && e.pointerType === 'mouse') hover(under(e)); });
rig.addEventListener('pointerleave', () => hover(null));
bar.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') hover(e.target.closest('button')?.dataset.k || null); });
bar.addEventListener('pointerleave', () => hover(null));
rig.addEventListener('click', e => { if (!open_) return; const k = under(e); if (k) { if (k !== picked) pick(k); } else if (picked) pick(null); });
reel($('#open'), box, 'open', .62, (p, now) => { box.classList.toggle('flying', !now && p > .1 && p <= .985); explore(now || p > .985); });
addEventListener('resize', aim);

/* ---------- colours ---------- */
const PAINT = {
  gorse: ['Gorse', '#f0b51c', 'The hedges above the cliffs, any month of the year.'],
  slate: ['Slate', '#3d4a56', 'A Delabole roof just after rain.'],
  clay: ['China clay', '#e6e5dc', 'The white hills behind St Austell.'],
  kelp: ['Kelp', '#1f5a43', 'Low tide, looking straight down.'],
  heather: ['Heather', '#8a2f57', 'The moor in the last week of August.']
};
const booth = $('#booth'), over = $('#car'), under_ = $('.under', booth), sw = $('#swatches');
const pic = k => `media/car-${k}${small ? '-small' : ''}.webp`;
sw.insertAdjacentHTML('beforeend', Object.entries(PAINT).map(([k, v], i) => `<label style="--c:${v[1]}"><input type="radio" name="paint" value="${k}"${i ? '' : ' checked'}><span><i class="vh">${v[0]}</i></span></label>`).join(''));
const paint = k => {
  const [name, colour, note] = PAINT[k]; $('#paintName').classList.toggle('long', name.length > 8);
  $('#paintName').textContent = name; $('#paintNote').textContent = note; $('#yoursName').textContent = name; $('#yours').src = `media/car-${k}-small.webp`;
  document.documentElement.style.setProperty('--paint', k === 'slate' ? '#8598a8' : k === 'kelp' ? '#4f9c7c' : k === 'heather' ? '#c9608f' : colour);
  const im = new Image(); im.onload = () => { if ($(':checked', sw).value !== k) return; under_.src = over.src; over.src = im.src; over.alt = `The Tern in ${name}`; booth.classList.remove('wipe'); booth.offsetWidth; booth.classList.add('wipe'); }; im.src = pic(k);
};
sw.addEventListener('change', e => paint(e.target.value));
$('#paintNote').textContent = PAINT.gorse[2];
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); Object.keys(PAINT).forEach(k => { new Image().src = pic(k); }); } }, { rootMargin: '60% 0px' }).observe(booth);

/* ---------- harbour: the picture drifts a little ---------- */
const quay = $('.harbour');
const drift = () => { if (still || small) return; const b = quay.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) quay.style.setProperty('--drift', ((b.top + b.height / 2) / innerHeight - .5) * -2.4 + '%'); };
addEventListener('scroll', () => { header(); drift(); tick(); }, { passive: true }); header(); drift();

/* ---------- booking ---------- */
const days = $('#days'), form = $('#form'), day = new Date(); day.setDate(day.getDate() + 5);
for (let i = 0; i < 4; day.setDate(day.getDate() + 1)) { if (day.getDay() < 4 && day.getDay() !== 0) continue; const long = day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); days.insertAdjacentHTML('beforeend', `<label><input type="radio" name="day" value="${long}"${i ? '' : ' checked'}><span>${day.toLocaleDateString('en-GB', { weekday: 'short' })}<b>${day.getDate()}</b>${day.toLocaleDateString('en-GB', { month: 'short' })}</span></label>`); i++; }
const rules = { name: v => v.value.trim() ? '' : 'Tell us what to call you.', email: v => /^\S+@\S+\.\S+$/.test(v.value.trim()) ? '' : v.value.trim() ? 'That address is missing something. It should look like name@example.com.' : 'We need an email to confirm the time.', licence: v => v.checked ? '' : 'The insurers insist on two years. Tick this if you have them.' };
const check = id => { const el = $('#' + id), m = rules[id](el); $('#' + id + 'E').textContent = m; m ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); return !m; };
Object.keys(rules).forEach(id => $('#' + id).addEventListener(id === 'licence' ? 'change' : 'input', () => { if ($('#' + id).hasAttribute('aria-invalid')) check(id); }));
form.addEventListener('submit', e => {
  e.preventDefault(); const bad = Object.keys(rules).filter(id => !check(id)); if (bad.length) { $('#' + bad[0]).focus(); return; }
  const d = new FormData(form), done = $('#done'), h = document.createElement('h3'), p = document.createElement('p'), q = document.createElement('p');
  h.textContent = `See you on the quay, ${d.get('name').trim().split(/\s+/)[0]}.`;
  p.textContent = `The ${d.get('route')}, ${d.get('day')}, in the ${$('#yoursName').textContent} car. Bring your licence and shoes with thin soles.`;
  q.textContent = 'This is a showcase, so nothing was sent and no car is waiting. If it were real, your email would be on its way.';
  done.replaceChildren(h, p, q); form.hidden = true; done.hidden = false; done.focus();
});
