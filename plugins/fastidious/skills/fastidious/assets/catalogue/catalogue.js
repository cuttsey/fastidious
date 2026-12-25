/* The page: a sentence finds three directions, a picture wears whichever is chosen, and the page wears the same colours. */
{
  const D = window.FD_CATALOGUE, search = fdCatalogue(D), $ = s => document.querySelector(s), root = document.documentElement, C = fdColour;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const add = (e, ...kids) => { e.append(...kids); return e; };
  const button = (cls, text) => { const b = el('button', cls, text); b.type = 'button'; return b; };
  const LABELS = ['The close fit', 'The other road', 'The surprise'];
  const BRIEFS = ['A quiet hotel on a cold beach', 'A loud festival in an old warehouse', 'A sports car built by six people', 'A jiu jitsu club in Cornwall', 'A dark whisky bar', 'A nursery with a muddy garden',
    'A weather dashboard for sailors', 'A baker who opens at four', 'A record label for modern jazz', 'A pottery you can hire', 'A jeweller, but not gold', 'A food bank that needs drivers'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* How each style remakes the picture (stage.js holds the looks) and how it sets the words: look, layout, size, two switches */
  const LOOKS = { swiss: [24, 'mass', 1, 0, 0], bauhaus: [17, 'side', 1, 1, 0], bento: [15, 'side', 1, 0, 0], modernist: [4, 'side', 1, 0, 0], metro: [15, 'mass', 1, 1, 0], editorial: [0, 'mast', 1, 0, 0], scandi: [0, 'side', 1, 0, 1], ma: [0, 'ma', 1, 0, 1],
    bigtype: [24, 'mass', 1, 0, 0], mono1: [24, 'full', 1, 1, 0], brutalist: [12, 'mast', 1, 0, 0], neobrutalism: [2, 'slab', .8, 1, 0], antidesign: [16, 'slab', 1.6, 0, 0], grunge: [12, 'slab', 1, 1, 0], zine: [12, 'frame', 1, 1, 0], acid: [10, 'side', 1, 0, 0], newwave: [16, 'mass', .8, 1, 0],
    glass: [7, 'full', 1, 0, 0], neumorphism: [22, 'side', 1, 1, 0], clay: [22, 'side', 1, 1, 0], skeuo: [19, 'frame', 1, 1, 0], flat: [4, 'mass', 1.4, 0, 0], aurora: [6, 'frame', 1, 1, 0], papercut: [4, 'mass', 1, 1, 0], isometric: [25, 'side', 1, 0, 0], pastelsoft: [13, 'side', 1.5, 1, 0], holo: [10, 'frame', 1, 1, 0],
    kawaii: [22, 'frame', 1, 1, 0], memphis: [17, 'mass', 1, 1, 0], y2k: [10, 'mass', 1, 1, 0], pixel: [5, 'mass', 1, 0, 0], dopamine: [2, 'mass', 1.2, 0, 0], glitch: [21, 'full', 1, 0, 0], vaporwave: [21, 'frame', 1, 0, 0], synthwave: [18, 'mass', 1, 0, 0], psychedelic: [6, 'frame', 1, 0, 0], seventies: [6, 'side', .6, 0, 0], popart: [2, 'slab', 1, 1, 0], doodle: [11, 'side', 1, 1, 1],
    deco: [26, 'frame', 1, 0, 0], riso: [1, 'mass', 1, 0, 0], organic: [13, 'side', 1, 1, 0], fieldguide: [3, 'side', 1, 1, 0], constructivist: [16, 'slab', 1, 1, 0], isotype: [4, 'mast', .4, 0, 0], luxury: [9, 'full', 1, 0, 0], nouveau: [14, 'frame', 1, 0, 0], victorian: [3, 'frame', 1.15, 0, 0], arts: [26, 'side', .8, 0, 0], woodcut: [3, 'mass', .62, 0, 0],
    blueprint: [11, 'mass', 1, 0, 0], travel: [4, 'side', .2, 1, 0], letterpress: [24, 'mast', 1, 0, 1], cyber: [21, 'slab', 1, 0, 0], darktech: [23, 'mass', 1.2, 0, 0], liquid: [7, 'full', 1, 1, 0], terminal: [8, 'full', 1, 0, 0], spatial: [7, 'side', 1, 1, 0], generative: [20, 'mass', 1, 0, 0], wireframe: [18, 'side', .8, 0, 0], spaceage: [17, 'side', 1, 0, 0], dataviz: [23, 'side', .7, 0, 0] };
  /* where the picture sits: left, top, width, height; and how much ground is laid behind the words */
  const small = matchMedia('(max-width: 640px)');
  const FRAME = { full: [[0, 0, 1, 1], 1], side: [[.45, 0, .55, 1], 0], mass: [[0, 0, 1, .6], 0], mast: [[0, .36, 1, .64], 0], ma: [[.5, .14, .42, .72], 0], slab: [[0, 0, 1, 1], 0], frame: [[0, 0, 1, 1], 0] };
  const PHONE = { full: [[0, 0, 1, 1], 2], side: [[0, 0, 1, .54], 0], mass: [[0, 0, 1, .56], 0], mast: [[0, .46, 1, .54], 0], ma: [[.3, .03, .7, .46], 0], slab: [[0, 0, 1, 1], 0], frame: [[0, 0, 1, 1], 0] };

  /* on its shelf each style wears a palette that suits it, and the palettes are shared out */
  const suits = {}, worn = {}; for (const s of D.styles) { const p = D.palettes.filter(p => p.styles.includes(s.id)).reduce((a, b) => (worn[b.id] || 0) < (worn[a.id] || 0) ? b : a); suits[s.id] = p; worn[p.id] = (worn[p.id] || 0) + 1; }

  const PICTURES = Object.entries(window.FD_PHOTOS).map(([id, p]) => Object.assign(p, { id }));
  const mix = { lead: 'palette' }; let stage, stills;

  /* Type: a face is fetched the first time something needs it */
  const asked = new Set();
  const fetchType = pair => Promise.all(pair.links.map(href => asked.has(href) ? 0 : new Promise(done => {
    asked.add(href); const l = el('link'); l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = done; document.head.append(l);
  }))).then(() => Promise.race([Promise.all([document.fonts.load(`${pair.display.italic ? 'italic ' : ''}${pair.display.weight} 40px '${pair.display.family}'`), document.fonts.load(`400 17px '${pair.body.family}'`)]), new Promise(r => setTimeout(r, 1500))])).catch(() => {});
  const stack = f => `'${f.family}', ${f.fallback}`;
  const inType = (e, t) => {
    const d = t.display, set = { display: stack(d), body: stack(t.body), dw: d.weight, ds: d.stretch + '%', di: d.italic ? 'italic' : 'normal', dt: d.tracking + 'em', dl: Math.max(d.leading, .92) };
    for (const [k, v] of Object.entries(set)) e.style.setProperty('--' + k, v);
  };

  /* Colour: either the palette leads and the picture is regraded into it, or the picture leads and the page takes its colours */
  const byLight = set => [...set].sort((a, b) => C.lab(a)[0] - C.lab(b)[0]);
  const shades = set => { const s = byLight(set); return s.length === 5 ? s : [0, 1, 2, 3, 4].map(i => s[Math.round(i * (s.length - 1) / 4)]); };
  function scheme(lead, palette, picture) {
    const own = picture.five.map(f => f.hex);
    if (lead === 'picture') return { set: own, colours: picture.colours ??= C.roles(own, C.light(picture.image) < .5), want: own, mixed: 0 };
    const key = picture.id + picture.src.length + palette.id, to = scheme.known.get(key) || C.partners(own, palette.set); scheme.known.set(key, to);
    return { set: palette.set, colours: palette.colours, want: to.map(j => palette.set[j]), mixed: 1 };
  }
  scheme.known = new Map();
  const scene = (style, s, picture, more) => { const [mode, , ...k] = LOOKS[style.id]; return { picture, want: s.want, mixed: s.mixed, colours: s.colours, shades: shades(s.set), mode, k, ...more }; };

  /* The stage */
  const view = $('#view'), box = $('#stage'), show = { rect: [0, 0, 1, 1], ptr: [0, 0], aim: [0, 0], wipe: 1, focused: 0, origin: [.5, .5] }; let now, visible = true, last = 0;
  function measure() { const r = box.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.75, 1900 / r.width); view.width = Math.round(r.width * k); view.height = Math.round(r.height * k); fit(); once(); }
  function paint(t) {
    if (!now || !stage) return; const e = calm.matches ? 1 : .07;
    show.ptr = show.ptr.map((v, i) => v + (show.aim[i] - v) * e); show.focused += ((show.focus ? 1 : 0) - show.focused) * (calm.matches ? 1 : .14); if (show.focused < .004) show.focused = 0; if (show.focus) show.held = show.focus;
    stage.draw({ ...now, mode: show.focused > .03 ? 0 : now.mode, t: calm.matches ? 4 : t / 1000, rect: show.rect, scrim: show.scrim, ptr: show.ptr, wipe: show.wipe, origin: show.origin, focus: show.held, focused: show.focused, push: Math.min(1, scrollY / innerHeight) }, view.width, view.height);
  }
  function loop(t) { requestAnimationFrame(loop); if (!visible || document.hidden || calm.matches || t - last < 15) return; if (show.started != null) { show.wipe = Math.min(1, (t - show.started) / 1500); show.wipe = 1 - (1 - show.wipe) ** 2.4; if (show.wipe >= .999) { show.wipe = 1; show.started = null; } } last = t; paint(t); }
  const once = () => requestAnimationFrame(t => calm.matches && paint(t));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
  box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); show.aim = [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5]; });
  box.addEventListener('pointerleave', () => { show.aim = [0, 0]; });

  /* The headline is broken into lines and made as large as its place allows */
  function fit() {
    const type = $('#type'), say = $('#say'), rest = type.querySelector('.rest'); if (!say.firstChild) return;
    const cs = getComputedStyle(type), w = type.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = type.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - rest.offsetHeight - 26;
    const words = say.dataset.text.split(' '), lead = parseFloat(getComputedStyle(root).getPropertyValue('--dl')) || 1; let best = { size: 0 };
    const cap = mix.style && LOOKS[mix.style.id][1] === 'ma' ? 64 : 400; say.style.fontSize = '100px';
    const probe = el('span'); probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;display:block'; say.append(probe);
    const wide = {}, width = t => { if (!(t in wide)) { probe.textContent = t; wide[t] = probe.offsetWidth; } return wide[t]; };
    for (let n = 1; n <= Math.min(5, words.length); n++) {
      const all = width(words.join(' ')), lines = []; let line = '';
      for (const [i, x] of words.entries()) { const next = line ? line + ' ' + x : x; if (line && lines.length < n - 1 && width(next) > all / n * 1.12) { lines.push(line); line = x; } else line = next; } lines.push(line);
      const size = Math.min(cap, 100 * w / Math.max(...lines.map(width)) * .985, Math.max(30, h / (lines.length * lead + .12))); if (size > best.size) best = { size, lines };
    }
    probe.remove(); say.style.fontSize = best.size + 'px';
    const key = say.dataset.text + '|' + best.lines.join('|'); if (say.dataset.key === key && say.querySelector('i')) return; if (say.dataset.key?.split('|')[0] === say.dataset.text) $('#type').classList.remove('in'); say.dataset.key = key;
    say.replaceChildren(...best.lines.map((l, i) => { const s = el('span'), t = el('i', '', l); t.style.setProperty('--n', i); return add(s, t); }));
  }

  const pressed = () => { for (const b of document.querySelectorAll('[data-id]')) { const [k, id] = b.dataset.id.split(':'); b.setAttribute('aria-pressed', k === 'mix' ? id === [mix.style.id, mix.palette.id, mix.pairing.id].join('/') : (mix[k].id ?? mix[k]) === id); } };
  let latest = 0;
  function wear(part, from) {
    const turn = ++latest;
    const type = fetchType(part.pairing || mix.pairing);
    type.then(() => { if (turn === latest) requestAnimationFrame(fit); });
    return (mix.style ? type : Promise.resolve()).then(() => {
      if (turn !== latest) return; const first = !mix.style; Object.assign(mix, part);
      const s = mix.scheme = scheme(mix.lead, mix.palette, mix.picture), [, layout] = LOOKS[mix.style.id], [rect, scrim] = (small.matches ? PHONE : FRAME)[layout];
      if (!first && stage && !calm.matches) { stage.keep(); const r = box.getBoundingClientRect(), f = from?.getBoundingClientRect(); show.origin = f ? [(f.left + f.width / 2 - r.left) / r.width, Math.max(-.1, Math.min(1.1, (f.top + f.height / 2 - r.top) / r.height))] : [.5, .5]; show.wipe = 0; show.started = performance.now(); }
      for (const [k, v] of Object.entries(s.colours)) root.style.setProperty('--' + k, v); inType(root, mix.pairing);
      now = scene(mix.style, s, mix.picture); show.rect = rect; show.scrim = scrim; show.focus = null;
      box.className = 'stage l-' + layout; const type = $('#type'); type.classList.remove('in'); $('#say').dataset.text = mix.words[0]; $('#say').dataset.key = ''; $('#say').textContent = mix.words[0]; $('#sub').textContent = mix.words[1]; $('#go').textContent = mix.words[2]; fit(); void type.offsetWidth; type.classList.add('in');
      const name = f => f.family.replace(' Variable', ''), a = name(mix.pairing.display), b = name(mix.pairing.body);
      $('#nowName').textContent = mix.style.name; $('#nowMove').textContent = mix.style.move; $('#nowMade').textContent = `${mix.lead === 'palette' ? mix.palette.name : 'Colours from the picture'}, set in ${a === b ? a : `${a} and ${b}`}.`;
      $('#why').textContent = mix.lead === 'palette' ? `The palette leads, so the photograph has been regraded into ${mix.palette.name}. The page and the picture share one set of colours.` : 'The picture leads. These five colours were found in the photograph, and the whole page is set in them. Hover over a colour to see where it lives.';
      $('#byPalette').setAttribute('aria-pressed', mix.lead === 'palette'); $('#byPicture').setAttribute('aria-pressed', mix.lead === 'picture');
      chips($('#chips'), mix.lead === 'picture' ? s.set : byLight(s.set), true); pins(part.lead === 'picture' || (mix.lead === 'picture' && part.picture)); pressed(); once(); if (!first && (part.picture || part.lead)) refresh();
    });
  }

  /* Pins stand where each colour was found */
  function pins(flash) {
    const r = show.rect, W = box.clientWidth, H = box.clientHeight, ar = W * r[2] / (H * r[3]), ratio = mix.picture.image.width / mix.picture.image.height, k = ar > ratio ? [1, ratio / ar] : [ar / ratio, 1];
    $('#pins').replaceChildren(...(mix.lead !== 'picture' ? [] : mix.picture.five.map((f, i) => { const p = el('i', 'pin'), half = k[0] * .4585 + .007, mid = Math.min(1 - half, Math.max(half, (mix.picture.at || [.5])[0])), x = (f.x - mid) / k[0] / .93 + .5, halfY = k[1] * .4585 + .007, midY = Math.min(1 - halfY, Math.max(halfY, (mix.picture.at || [.5, .5])[1])), y = (f.y - midY) / k[1] / .93 + .5; if (x < .02 || x > .98 || y < .03 || y > .97) p.hidden = true; p.style.cssText = `--c:${f.hex};--n:${i};left:${(r[0] + x * r[2]) * 100}%;top:${(r[1] + y * r[3]) * 100}%`; return p; })));
    clearTimeout(pins.timer); if (flash) { requestAnimationFrame(() => requestAnimationFrame(() => $('#pins').classList.add('all'))); pins.timer = setTimeout(() => $('#pins').classList.remove('all'), 3200); }
  }
  function chips(home, set, live) {
    home.replaceChildren(...set.map((h, i) => {
      const b = button(''), s = el('span', '', h); b.style.cssText = `--c:${h};--o:${C.contrast(h, '#000000') > 4.6 ? '#000' : '#fff'}`; b.setAttribute('aria-label', `Copy ${h}`); b.append(s); b.onclick = () => copy(h, b, s);
      if (live) { const on = () => { show.focus = mix.lead === 'picture' ? h : h; $('#pins').children[i]?.classList.add('on'); once(); }, off = () => { show.focus = null; $('#pins').children[i]?.classList.remove('on'); once(); }; b.onpointerenter = e => e.pointerType === 'mouse' && on(); b.onpointerleave = off; b.onfocus = () => b.matches(':focus-visible') && on(); b.onblur = off; }
      return b;
    }));
  }
  $('#byPalette').onclick = e => wear({ lead: 'palette' }, e.currentTarget); $('#byPicture').onclick = e => wear({ lead: 'picture' }, e.currentTarget);

  /* Stills for the shelves and the dock are drawn when they come near, a few at a time */
  const queue = []; let drawing = false;
  const later = new IntersectionObserver(all => { for (const e of all) { e.target.near = e.isIntersecting; if (e.isIntersecting && e.target.stale) push(e.target); } }, { rootMargin: '400px' });
  function push(c) { if (!queue.includes(c)) queue.push(c); if (!drawing) { drawing = true; requestAnimationFrame(work); } }
  function work() { const until = performance.now() + 9; while (queue.length && performance.now() < until) { const c = queue.shift(); if (c.isConnected && stills) { stills.still(c, c.scene()); c.stale = false; } } queue.length ? requestAnimationFrame(work) : drawing = false; }
  function still(w, h, make) { const c = el('canvas'); c.width = w; c.height = h; c.scene = make; c.stale = true; c.setAttribute('aria-hidden', 'true'); later.observe(c); return c; }
  function refresh() { for (const c of document.querySelectorAll('canvas:not(#view)')) { c.stale = true; if (c.near) push(c); } }

  /* The pictures */
  const load = async p => {
    if (!p.src) await new Promise((done, fail) => { const s = el('script'); s.src = `photo/${p.id}.js`; s.onload = done; s.onerror = () => { s.remove(); fail(); }; document.head.append(s); });
    p.image = new Image(); p.image.src = p.src; await p.image.decode(); p.five = C.five(p.image); return p; };
  function pictures() {
    const input = el('input', 'off'), label = add(el('label'), 'Use your own', input); input.type = 'file'; input.accept = 'image/*'; input.onchange = () => input.files[0] && own(input.files[0], label);
    $('#pics').replaceChildren(...PICTURES.map(p => { const b = button(''), i = el('img'); i.src = p.small || p.src; i.style.objectPosition = `${(p.at || [.5])[0] * 100}% 50%`; i.alt = p.name; b.dataset.id = 'picture:' + p.id; b.onclick = async () => { try { if (!p.five) await load(p); } catch { $('#why').textContent = 'That picture did not arrive. Check your connection, then choose it again.'; return; } wear({ picture: p }, b); }; return add(b, i); }), label); if (mix.style) pressed();
  }
  async function own(file, from) {
    if (!file.type.startsWith('image/')) return; const url = URL.createObjectURL(file), raw = new Image(); raw.src = url;
    try { await raw.decode(); } catch { $('#why').textContent = 'That file would not open as a picture. Try a JPEG, PNG or WebP.'; return; }
    const k = Math.min(1, 1800 / Math.max(raw.width, raw.height)), c = el('canvas'); c.width = raw.width * k; c.height = raw.height * k; c.getContext('2d').drawImage(raw, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    const old = PICTURES.findIndex(p => p.id === 'own'); if (old >= 0) { const [p] = PICTURES.splice(old, 1); stage?.forget(p); stills?.forget(p); }
    const p = await load({ id: 'own', name: 'Your picture', tags: [], src: c.toDataURL('image/jpeg', .9) }); scheme.known.clear(); PICTURES.unshift(p); await wear({ picture: p, lead: 'picture' }, from); pictures(); scrollTo({ top: 0 });
  }
  addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) own(f, null); });

  /* The sentence */
  const brief = $('#brief'); let ownPicture = false;
  async function answer(from) {
    const text = brief.value.trim(), { tags } = search.read(text), three = search.directions(text);
    let picture = PICTURES.find(p => p.id === 'own'); if (!picture) { const score = p => p.tags.reduce((s, t, i) => s + Math.max(0, tags.get(t) || 0) * (D.tags[t].kind === 'subject' ? 3 : 1) * (1 - i * .06), 0); picture = PICTURES.reduce((a, b) => score(b) > score(a) ? b : a); }
    if (!picture.five) await load(picture);
    /* the words follow the picture: of the subjects named, the one this picture suits best */
    const near = t => (picture.tags.indexOf(t) + 1) || 99, subject = [...tags].filter(([t, w]) => w > 1 && D.tags[t].kind === 'subject').sort((a, b) => near(a[0]) - near(b[0]) || b[1] - a[1])[0]?.[0] || 'any';
    mix.words = D.samples[subject]; mix.picture = picture;
    $('#three').replaceChildren(...three.map((m, i) => {
      const b = button(''); b.dataset.id = 'mix:' + [m.style.id, m.palette.id, m.pairing.id].join('/'); b.onclick = () => wear({ ...m, lead: 'palette' }, b);
      return add(b, still(208, 136, () => scene(m.style, scheme('palette', m.palette, mix.picture), mix.picture, { t: 4 })), add(el('span'), el('small', '', LABELS[i]), el('b', '', m.style.name)));
    }));
    const { style, palette, pairing } = three[0]; await wear({ style, palette, pairing, lead: 'palette', picture }, from);
  }
  let wait; brief.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => answer(brief), 700); });
  $('#ask').addEventListener('submit', e => { e.preventDefault(); clearTimeout(wait); answer(brief); });
  let turn = 0; $('#another').onclick = e => { turn = (turn + 1) % BRIEFS.length; brief.value = BRIEFS[turn]; answer(e.currentTarget); };
  addEventListener('keydown', e => { if (e.target.matches('input') || e.ctrlKey || e.metaKey || e.altKey) return; const b = $('#three').children[+e.key - 1]; if (b) b.click(); });

  /* The shelves */
  const seen = new IntersectionObserver(all => { for (const e of all) if (e.isIntersecting) { seen.unobserve(e.target); fetchType(e.target.pair); } }, { rootMargin: '600px' });
  const top = () => scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
  const DRAW = {
    styles: x => { const b = button('st'), c = still(720, 450, () => scene(x, scheme('palette', suits[x.id], mix.picture), mix.picture, { t: 4 })); b.dataset.id = 'style:' + x.id; b.onclick = () => { wear({ style: x, palette: suits[x.id], lead: 'palette' }); top(); };
      return add(b, c, add(el('span'), el('b', '', x.name), add(el('em'), el('i', '', x.move)))); },
    palettes: x => { const e = el('article', 'pal'), b = button('put'), c = el('div', 'chips'), a = el('a', '', 'Coolors'); b.dataset.id = 'palette:' + x.id; b.setAttribute('aria-label', `Regrade the picture into ${x.name}`); b.onclick = () => { wear({ palette: x, lead: 'palette' }); top(); };
      b.append(still(640, 360, () => ({ ...scene(D.styles[0], scheme('palette', x, mix.picture), mix.picture, { t: 4 }), mode: 0, k: [1, 0, 0] }))); chips(c, x.set); a.href = x.link; a.setAttribute('aria-label', `${x.name} on Coolors`); return add(e, b, c, add(el('p'), el('b', '', x.name), a)); },
    pairings: x => { const b = button('pair'), subject = x.tags.find(t => D.samples[t]) || 'any'; b.pair = x; inType(b, x); b.dataset.id = 'pairing:' + x.id; b.onclick = () => { wear({ pairing: x }); top(); };
      const name = f => f.family.replace(' Variable', ''), t = add(el('span', 'txt'), el('b', '', x.name), x.why, el('small', '', name(x.display) === name(x.body) ? name(x.body) : `${name(x.display)} with ${name(x.body)}`)); t.style.fontFamily = 'var(--body)'; seen.observe(b); return add(b, el('span', 'word', D.samples[subject][0]), t); },
  };
  const STEP = { styles: 14, palettes: 12, pairings: 8 };
  function shelf(kind, query, count = STEP[kind]) {
    const home = $(`[data-shelf=${kind}]`), found = query.trim() ? search.search(query, kind).filter(r => r.n > 0).map(r => r.x) : D[kind];
    home.replaceChildren(...found.slice(0, count).map(DRAW[kind])); home.parentNode.querySelector('.more')?.remove(); home.parentNode.querySelector('.none')?.remove();
    if (!found.length) home.after(el('p', 'none', 'Nothing by that name. Try a mood, such as quiet or loud, or a subject, such as hotel or music.'));
    if (found.length > count) { const m = button('more', `Show all ${found.length}`); m.onclick = () => { shelf(kind, query, 999); const n = home.children[count]; (n?.querySelector('button') || n)?.focus({ preventScroll: true }); }; home.after(m); }
    if (mix.style) pressed();
  }
  for (const i of document.querySelectorAll('[data-find]')) { let t; i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => shelf(i.dataset.find, i.value), 160); }); }

  /* Taking it away */
  function css() {
    const t = mix.pairing, c = mix.scheme.colours, d = t.display;
    return [...t.links.map(u => `<link rel="stylesheet" href="${u}">`), '<style>', ':root {', `  --fd-ground: ${c.ground}; --fd-surface: ${c.surface}; --fd-ink: ${c.ink}; --fd-muted: ${c.muted};`,
      `  --fd-main: ${c.main}; --fd-on-main: ${c.onMain}; --fd-accent: ${c.accent}; --fd-on-accent: ${c.onAccent};`,
      `  --fd-display: ${stack(d)}; --fd-body: ${stack(t.body)};${t.third ? ` --fd-mono: ${stack(t.third)};` : ''}`, '}',
      'html { font-synthesis: none; color: var(--fd-ink); background: var(--fd-ground); font-family: var(--fd-body); }',
      `h1, h2 { font: ${d.italic ? 'italic ' : ''}${d.weight} 1em/${d.leading} var(--fd-display);${d.stretch !== 100 ? ` font-stretch: ${d.stretch}%;` : ''} letter-spacing: ${d.tracking}em; }`, '</style>'].join('\n');
  }
  function words() {
    const { style: s, palette: p, pairing: t } = mix, c = mix.scheme.colours, job = brief.value.trim().replace(/[.\s]+$/, ''), own = mix.lead === 'picture';
    return [`Use Fastidious. I am making: ${job || 'a website'}.`, `Style: ${s.phrase}. Build this moment: ${s.move}`,
      own ? `Colour: the picture leads. Read the palette from the real hero picture with picture.py read, and set the page in it. In the sample picture that gave ${mix.scheme.set.join(' ')}.`
        : `Colour: the palette leads (${p.name}, ${p.link}). Regrade every picture into it with picture.py grade, so page and pictures share one set of colours.`,
      `Roles: ground ${c.ground}, surface ${c.surface}, ink ${c.ink}, muted ${c.muted}, main ${c.main}, accent ${c.accent}.`,
      `Type (${t.name}): ${t.display.family.replace(' Variable', '')} for headlines, ${t.body.family.replace(' Variable', '')} for reading.`,
      `Catalogue: ${s.id}/${p.id}/${t.id}. The style must change how the picture is made, as well as the type around it. Improve every detail until the page is astonishing.`].join('\n');
  }
  async function copy(text, b, label = b) {
    const was = label.dataset.was ??= label.textContent; let ok = true;
    try { await navigator.clipboard.writeText(text); } catch { const a = el('textarea'); a.value = text; a.className = 'off'; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); b.focus({ preventScroll: true }); }
    label.textContent = ok ? 'Copied' : 'Could not copy'; $('#said').textContent = label.textContent; clearTimeout(b.timer); b.timer = setTimeout(() => { label.textContent = was; $('#said').textContent = ''; }, 1600);
  }
  $('#copyCss').onclick = e => copy(css(), e.currentTarget); $('#copyBrief').onclick = e => copy(words(), e.currentTarget);

  stage = fdStage(view); stills = stage && fdStage(el('canvas')); root.classList.toggle('nogl', !stage);
  answer().then(() => { measure(); new ResizeObserver(measure).observe(box); small.addEventListener('change', () => wear({})); document.fonts.addEventListener('loadingdone', () => { clearTimeout(fit.t); fit.t = setTimeout(fit, 60); }); requestAnimationFrame(loop); pictures(); for (const k of Object.keys(DRAW)) shelf(k, ''); refresh(); });
}
