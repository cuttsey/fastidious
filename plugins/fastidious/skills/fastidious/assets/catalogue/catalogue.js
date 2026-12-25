/* Draws the shelves and the three directions, and dresses the page in whatever is chosen. */
{
  const D = window.FD_CATALOGUE, search = fdCatalogue(D), $ = s => document.querySelector(s), root = document.documentElement;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const add = (e, ...kids) => { e.append(...kids); return e; };
  const button = (cls, text) => { const b = el('button', cls, text); b.type = 'button'; return b; };
  const LABELS = ['The close fit', 'The other road', 'The surprise'];
  const BRIEFS = ['A quiet hotel on a cold beach', 'A loud festival in an old warehouse', 'A law firm that speaks plainly', 'A jiu jitsu club in Cornwall', 'A dark whisky bar', 'A nursery with a muddy garden',
    'A weather dashboard for sailors', 'A baker who opens at four', 'A record label for modern jazz', 'A telescope you can book', 'A jeweller, but not gold', 'A food bank that needs drivers'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const mix = {};

  /* Type: a face is fetched the first time something needs it */
  const asked = new Set();
  const fetchType = pair => Promise.all(pair.links.map(href => asked.has(href) ? 0 : new Promise(done => {
    asked.add(href); const l = el('link'); l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = done; document.head.append(l);
  }))).then(() => Promise.race([Promise.all([document.fonts.load(`${pair.display.italic ? 'italic ' : ''}${pair.display.weight} 40px '${pair.display.family}'`), document.fonts.load(`400 17px '${pair.body.family}'`)]), new Promise(r => setTimeout(r, 1500))])).catch(() => {});
  const stack = f => `'${f.family}', ${f.fallback}`;
  const inColour = (e, p) => { for (const [k, v] of Object.entries(p.colours)) e.style.setProperty('--' + k, v); };
  const inType = (e, t) => {
    const d = t.display, set = { display: stack(d), body: stack(t.body), dw: d.weight, ds: d.stretch + '%', di: d.italic ? 'italic' : 'normal', dt: d.tracking + 'em', dl: d.leading };
    for (const [k, v] of Object.entries(set)) e.style.setProperty('--' + k, v);
  };

  /* Style drawings are made at 400 by 250 and scaled to fill whatever holds them */
  const fill = new ResizeObserver(list => { for (const { target: t, contentRect: r } of list) {
    const k = Math.max(r.width / 400, r.height / 250), v = t.firstChild; v.style.transform = `translate(${(r.width - 400 * k) / 2}px,${(r.height - 250 * k) / 2}px) scale(${k})`; } });
  function drawing(style, cls) {
    const box = el('span', cls), v = el('div', 'vis ' + style.cls); v.innerHTML = style.vis; v.setAttribute('aria-hidden', 'true'); v.inert = true; box.append(v); fill.observe(box); return box;
  }

  function wear(part, from) {
    const r = from?.getBoundingClientRect(), change = () => {
      Object.assign(mix, part);
      inColour(root, mix.palette); inType(root, mix.pairing);
      $('#mStyle').textContent = mix.style.name; $('#mPalette').textContent = mix.palette.name; $('#mPairing').textContent = mix.pairing.name;
      for (const b of document.querySelectorAll('[data-id]')) {
        const [k, id] = b.dataset.id.split(':');
        b.setAttribute('aria-pressed', k === 'mix' ? id === [mix.style.id, mix.palette.id, mix.pairing.id].join('/') : mix[k].id === id);
      }
      size();
    };
    return fetchType(part.pairing || mix.pairing).then(() => {
      if (!r || calm.matches || !document.startViewTransition) return change();
      root.style.setProperty('--x', r.left + r.width / 2 + 'px'); root.style.setProperty('--y', r.top + r.height / 2 + 'px');
      return document.startViewTransition(change).ready.catch(() => {});
    });
  }

  /* The sentence */
  const brief = $('#brief');
  function size() { if (!CSS.supports('field-sizing', 'content')) { brief.style.height = 0; brief.style.height = brief.scrollHeight + 'px'; } }
  addEventListener('resize', size); document.fonts.addEventListener('loadingdone', size);
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

  function direction(m, i, sample) {
    const card = el('article', `dir f${m.style.family}`); card.style.setProperty('--i', i); inColour(card, m.palette); inType(card, m.pairing);
    const mini = el('div', 'mini'), txt = el('div', 'txt');
    add(txt, el('div', 'd', sample[0]), el('p', '', sample[1]), el('span', 'go', sample[2]));
    add(mini, drawing(m.style, 'pic'), txt); mini.setAttribute('role', 'img'); mini.setAttribute('aria-label', `A sample page: ${sample[0]}`);
    const bar = el('div', 'bar'); for (const [k, n] of [['ground', 9], ['surface', 6], ['ink', 4], ['main', 3], ['accent', 1.4]]) { const c = el('i'); c.style.cssText = `--n:${n};--c:${m.palette.colours[k]}`; bar.append(c); }
    const go = button('wear', 'Wear this'); go.dataset.id = 'mix:' + [m.style.id, m.palette.id, m.pairing.id].join('/'); go.setAttribute('aria-label', `Wear this: ${m.style.name}`); go.onclick = () => wear(m, go);
    const note = add(el('div', 'note'), el('span', 'fit', LABELS[i]), el('strong', '', m.style.name), el('span', '', `${m.palette.name}, set in ${m.pairing.display.family.replace(' Variable', '')}`), el('p', 'move', m.style.move), go);
    fetchType(m.pairing);
    return add(card, mini, bar, note);
  }

  let first = true;
  function answer(from) {
    const text = brief.value.trim(), { tags } = search.read(text), three = search.directions(text);
    const yes = [...tags].filter(([, w]) => w > 1), no = [...tags].filter(([, w]) => w < 0).map(([t]) => t);
    const subject = yes.filter(([t]) => D.tags[t].kind === 'subject').map(([t]) => t)[0] || 'any';
    $('#heard').textContent = yes.length || no.length ? `Heard ${[yes.length ? list(yes.map(([t]) => t)) : '', no.length ? 'not ' + list(no) : ''].filter(Boolean).join(', and ')}.` : 'No mood or subject heard yet, so these are open guesses. Try adding one, such as warm, loud, hotel or music.';
    const show = () => $('#three').replaceChildren(...three.map((m, i) => direction(m, i, D.samples[subject])));
    show(); wear(three[0], first ? null : from); first = false;
  }
  let wait; brief.addEventListener('input', () => { size(); clearTimeout(wait); wait = setTimeout(() => answer(brief), 700); });
  brief.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(wait); answer(brief); } });
  $('#ask').addEventListener('submit', e => { e.preventDefault(); answer(brief); });
  let turn = 0; $('#another').onclick = e => { turn = (turn + 1) % BRIEFS.length; brief.value = BRIEFS[turn]; size(); answer(e.currentTarget); };

  /* The shelves */
  const seen = new IntersectionObserver(all => { for (const e of all) if (e.isIntersecting) { seen.unobserve(e.target); fetchType(e.target.pair); } }, { rootMargin: '600px' });
  const DRAW = {
    styles: x => { const b = button('st'); b.dataset.id = 'style:' + x.id; b.onclick = () => wear({ style: x }, b); return add(b, drawing(x, 'tile'), el('b', '', x.name), el('span', '', x.move)); },
    palettes: x => {
      const c = x.colours, box = el('div', 'pal'), cols = el('div', 'cols');
      for (const [k, n, on, name] of [['ground', 5, 'ink', 'Ground'], ['surface', 3, 'ink', 'Surface'], ['muted', 1.2, 'ground', 'Muted'], ['ink', 2.4, 'ground', 'Ink'], ['main', 2.6, 'onMain', 'Main'], ['accent', 1.2, 'onAccent', 'Accent']]) {
        const b = button(''); b.style.cssText = `--n:${n};--c:${c[k]};--on:${c[on]}`; b.setAttribute('aria-label', `Copy ${name.toLowerCase()} ${c[k]} from ${x.name}`); const s = el('span', '', `${name} ${c[k]}`); b.append(s);
        b.onclick = () => copy(c[k], b, s); cols.append(b);
      }
      const put = button('put'); put.dataset.id = 'palette:' + x.id; put.onclick = () => wear({ palette: x }, put); add(put, el('b', '', x.name), el('span', '', x.from)); return add(box, cols, put);
    },
    pairings: x => {
      const b = button('pair'), subject = x.tags.find(t => D.samples[t]) || 'any'; b.pair = x; inType(b, x); b.dataset.id = 'pairing:' + x.id; b.onclick = () => wear({ pairing: x }, b);
      const name = f => f.family.replace(' Variable', ''), t = add(el('span', 'txt'), el('b', '', x.name), x.why, el('small', '', name(x.display) === name(x.body) ? name(x.body) : `${name(x.display)} with ${name(x.body)}`)); t.style.fontFamily = 'var(--body)';
      seen.observe(b); return add(b, el('span', 'say', D.samples[subject][0]), t);
    },
  };
  const STEP = { styles: 12, palettes: 16, pairings: 8 };
  function shelf(kind, query, count = STEP[kind]) {
    const home = $(`[data-shelf=${kind}]`), found = query.trim() ? search.search(query, kind).filter(r => r.n > 0).map(r => r.x) : D[kind];
    home.replaceChildren(...found.slice(0, count).map(DRAW[kind])); home.parentNode.querySelector('.more')?.remove(); home.parentNode.querySelector('.none')?.remove();
    if (!found.length) home.after(el('p', 'none', 'Nothing by that name. Try a mood, such as quiet or loud, or a subject, such as hotel or music.'));
    if (found.length > count) { const m = button('more', `Show all ${found.length}`); m.onclick = () => { shelf(kind, query, 999); home.children[count]?.querySelector('button')?.focus({ preventScroll: true }); home.children[count]?.focus?.({ preventScroll: true }); }; home.after(m); }
    if (mix.style) for (const b of home.querySelectorAll('[data-id]')) { const [k, id] = b.dataset.id.split(':'); b.setAttribute('aria-pressed', mix[k].id === id); }
  }
  for (const i of document.querySelectorAll('[data-find]')) { let t; i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => shelf(i.dataset.find, i.value), 160); }); }

  /* Taking it away */
  function css() {
    const { palette: p, pairing: t } = mix, c = p.colours, d = t.display;
    return [...t.links.map(u => `<link rel="stylesheet" href="${u}">`), '<style>', ':root {', `  --fd-ground: ${c.ground}; --fd-surface: ${c.surface}; --fd-ink: ${c.ink}; --fd-muted: ${c.muted};`,
      `  --fd-main: ${c.main}; --fd-on-main: ${c.onMain}; --fd-accent: ${c.accent}; --fd-on-accent: ${c.onAccent};`,
      `  --fd-display: ${stack(d)}; --fd-body: ${stack(t.body)};${t.third ? ` --fd-mono: ${stack(t.third)};` : ''}`, '}',
      'html { font-synthesis: none; color: var(--fd-ink); background: var(--fd-ground); font-family: var(--fd-body); }',
      `h1, h2 { font: ${d.italic ? 'italic ' : ''}${d.weight} 1em/${d.leading} var(--fd-display);${d.stretch !== 100 ? ` font-stretch: ${d.stretch}%;` : ''} letter-spacing: ${d.tracking}em; }`, '</style>'].join('\n');
  }
  function words() {
    const { style: s, palette: p, pairing: t } = mix, c = p.colours, job = brief.value.trim().replace(/[.\s]+$/, '');
    return [`Use Fastidious. I am making: ${job || 'a website'}.`, `Style: ${s.phrase}. Build this moment: ${s.move}`,
      `Colour (${p.name}): ground ${c.ground}, surface ${c.surface}, ink ${c.ink}, muted ${c.muted}, main ${c.main}, accent ${c.accent}.`,
      `Type (${t.name}): ${t.display.family.replace(' Variable', '')} for headlines, ${t.body.family.replace(' Variable', '')} for reading.`,
      `Catalogue: ${s.id}/${p.id}/${t.id}. Treat this as a start, and improve every detail until the page is astonishing.`].join('\n');
  }
  async function copy(text, b, label = b) {
    const was = label.dataset.was ??= label.textContent; let ok = true;
    try { await navigator.clipboard.writeText(text); } catch { const a = el('textarea'); a.value = text; a.className = 'off'; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); b.focus({ preventScroll: true }); }
    label.textContent = ok ? 'Copied' : 'Could not copy'; $('#said').textContent = label.textContent; clearTimeout(b.timer); b.timer = setTimeout(() => { label.textContent = was; $('#said').textContent = ''; }, 1600);
  }
  $('#copyCss').onclick = e => copy(css(), e.currentTarget); $('#copyBrief').onclick = e => copy(words(), e.currentTarget);

  answer(); for (const k of Object.keys(DRAW)) shelf(k, '');
}
