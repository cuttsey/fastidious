#!/usr/bin/env node
/*
  interface-check: uses a rendered product interface the way a person would, and measures its forms, tables and charts.

  Usage: node interface-check.js <url> [--widths 390,1280] [--setup "<js run after load>"] [--json]

  It tabs through the page and compares pictures to see whether focus shows, submits each empty form that has
  required fields and reads what comes back, clicks submit straight after a mistake to see whether the click lands, narrows the window to 320px, and compares chart colours as people with
  red-green colour blindness see them. Requests other than GET are blocked, and so is leaving the page, so an empty
  form never reaches a server.

  FAIL is a fault against a WCAG 2.2 A or AA criterion, named by its number. WARN is a convention that needs a
  reason if it is broken. Exit code 1 on any FAIL. It measures text contrast nowhere: legibility-check.js does that.
  A clean run is not a pass, because it cannot tell whether the form asks the right questions or the chart is true.
*/
const { chromium } = require('playwright');

const args = process.argv.slice(2), url = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
if (!url || url.startsWith('--')) { console.error('Usage: node interface-check.js <url> [--widths 390,1280] [--setup "..."] [--json]'); process.exit(2); }
const widths = opt('--widths', '390,1280').split(',').map(Number), setup = opt('--setup', ''), asJson = args.includes('--json');

// Runs in the page: everything that can be read without touching it.
function survey() {
  const out = [], add = (level, rule, el, msg) => out.push({ level, rule, where: label(el), msg });
  const text = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
  const label = e => { if (!e || !e.tagName) return 'page'; const n = e.tagName.toLowerCase(); return (e.id ? `${n}#${e.id}` : e.getAttribute('name') ? `${n}[name=${e.getAttribute('name')}]` : `${n}${e.classList[0] ? '.' + e.classList[0] : ''}`) + (text(e) && !/^(form|table|svg|input|select)$/.test(n) ? ` "${text(e).slice(0, 28)}"` : ''); };
  const byIds = v => (v || '').split(/\s+/).filter(Boolean).map(i => document.getElementById(i)).filter(Boolean);
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('[aria-hidden=true],[inert]'); };
  const tidy = e => e.getAttribute('aria-label')?.trim() || byIds(e.getAttribute('aria-labelledby')).map(text).join(' ').trim();
  const rgb = c => { const m = (c || '').match(/^rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return v.length > 3 && v[3] < .5 ? null : v.slice(0, 3); };
  const lin = c => c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const lum = c => { const [r, g, b] = lin(c); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  // The flat colour behind an element, or null when a picture or gradient makes it unknowable from the styles.
  const ground = e => { for (; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null; const c = rgb(s.backgroundColor); if (c) return c; } return [255, 255, 255]; };

  // Fields
  const fields = [...document.querySelectorAll('input:not([type=hidden],[type=submit],[type=button],[type=reset],[type=image]),select,textarea')].filter(e => shown(e) || (e.labels && [...e.labels].some(shown)));
  const purpose = [[/e-?mail/i, 'email', 'email'], [/\b(phone|mobile|telephone|tel)\b/i, 'tel', 'tel'], [/\b(your|full|first|last|sur)[ -]?name\b|^name\b/i, null, 'name'], [/post ?code|zip code/i, null, 'postal-code'], [/card number/i, null, 'cc-number']];
  for (const f of fields) {
    const lab = f.labels ? [...f.labels].map(text).join(' ').trim() : '', name = tidy(f) || lab, box = /^(checkbox|radio)$/.test(f.type);
    if (!name && !f.title) add('FAIL', '4.1.2', f, f.placeholder ? 'has only a placeholder, which goes as soon as someone types' : 'has no label');
    else if (!box && f.type !== 'search' && !(f.labels && [...f.labels].some(shown)) && !byIds(f.getAttribute('aria-labelledby')).some(shown)) add('WARN', 'label', f, 'is named for screen readers but shows no label');
    const personal = f.tagName === 'INPUT' && /^(text|email|tel|)$/.test(f.type) && purpose.find(p => p[0].test(name));
    if (personal) {
      if (!f.autocomplete || f.autocomplete === 'off' || f.autocomplete === 'on') add('FAIL', '1.3.5', f, `asks for personal details without autocomplete="${personal[2]}"`);
      if (personal[1] && f.type !== personal[1] && f.inputMode !== personal[1]) add('WARN', 'keyboard', f, `should be type="${personal[1]}", so phones offer the right keys`);
    }
    if (!shown(f) || box || f.type === 'range' || f.type === 'color' || f.type === 'file') continue;
    const s = getComputedStyle(f);
    if (innerWidth < 500 && parseFloat(s.fontSize) < 16) add('WARN', 'zoom', f, `text is ${parseFloat(s.fontSize)}px; iPhones zoom the page on fields under 16px`);
    const around = ground(f.parentElement), fill = rgb(s.backgroundColor);
    if (around) {
      const edge = ['Top', 'Right', 'Bottom', 'Left'].filter(k => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none').map(k => rgb(s[`border${k}Color`])).filter(Boolean).map(c => ratio(c, around));
      const best = Math.max(1, ...edge, fill ? ratio(fill, around) : 1);
      if (best < 3) add('WARN', '1.4.11', f, `edge is ${best.toFixed(2)}:1 against the page; 3:1 lets people see where the field is`);
    }
  }
  for (const g of new Set(fields.filter(f => f.type === 'radio' && f.name).map(f => f.name))) {
    const set = fields.filter(f => f.type === 'radio' && f.name === g);
    if (set.length > 1) { const h = set[0].closest('fieldset,[role=radiogroup],[role=group]'); if (!h || !(tidy(h) || text(h.querySelector('legend')))) add('FAIL', '1.3.1', set[0], 'is one of a set of choices with no group name (use a fieldset and legend)'); }
  }

  // Targets: 24 by 24 pixels, or a 24-pixel circle on the target that touches no other target (WCAG 2.5.8)
  const hit = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=checkbox],[role=switch]')].filter(e => shown(e) && !e.disabled);
  const boxes = hit.map(e => { let r = e.getBoundingClientRect(); if (/^(checkbox|radio)$/.test(e.type)) for (const l of e.labels || []) { const q = l.getBoundingClientRect(); if (q.width * q.height > r.width * r.height) r = q; } return r; });
  hit.forEach((e, i) => {
    const r = boxes[i]; if (r.width >= 23.5 && r.height >= 23.5) return;
    if (e.matches('a') && getComputedStyle(e).display === 'inline' && text(e.parentElement).length > text(e).length + 12) return; // in a sentence
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const near = boxes.some((q, j) => { if (j === i || hit[j].contains(e) || e.contains(hit[j])) return false; const small = q.width < 23.5 || q.height < 23.5;
      if (small) return Math.hypot(q.left + q.width / 2 - x, q.top + q.height / 2 - y) < 24;
      return Math.hypot(Math.max(q.left - x, 0, x - q.right), Math.max(q.top - y, 0, y - q.bottom)) < 12; });
    if (near) add('FAIL', '2.5.8', e, `is ${Math.round(r.width)} by ${Math.round(r.height)}px and crowded; targets need 24 by 24 or clear space`);
  });
  for (const b of hit.filter(e => e.matches('button,a,[role=button]'))) if (!text(b) && !tidy(b) && !b.title && ![...b.querySelectorAll('img[alt],svg title,[aria-label]')].some(e => e.getAttribute('alt') || e.getAttribute('aria-label') || text(e))) add('FAIL', '4.1.2', b, 'is a control with no name');

  // Label in name: a control must be announced by the words it shows, or people who speak to their device cannot press it (WCAG 2.5.3)
  const plain = t => t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const seenText = e => { const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), all = []; while (walk.nextNode()) { const t = walk.currentNode; if (t.data.trim() && shown(t.parentElement) && getComputedStyle(t.parentElement).clipPath === 'none') all.push(t.data); } return plain(all.join(' ')); };
  for (const b of hit.filter(e => e.matches('button,a,summary,[role=button],[role=tab],[role=checkbox],[role=switch]') && tidy(e))) {
    const says = seenText(b);
    if (says.length > 1 && !` ${plain(tidy(b))} `.includes(` ${says} `)) add('FAIL', '2.5.3', b, `shows "${says.slice(0, 40)}" but is announced as "${tidy(b).slice(0, 60)}"; keep the visible words together in the name`);
  }

  // Tables
  for (const t of [...document.querySelectorAll('table')].filter(t => shown(t) && !/^(presentation|none)$/.test(t.getAttribute('role')))) {
    const rows = [...t.rows], heads = t.querySelectorAll('th');
    if (rows.length > 1 && !heads.length) { add('FAIL', '1.3.1', t, 'has no header cells, so its numbers have no meaning read aloud'); continue; }
    if (!t.caption && !tidy(t)) add('WARN', 'caption', t, 'has no caption or name');
    if ([...t.querySelectorAll('tbody th')].some(h => !h.scope && h.parentElement.querySelector('td'))) add('WARN', 'scope', t, 'has row headers without scope="row"');
    const body = rows.filter(r => r.closest('tbody') && !r.querySelector('td[colspan]')), wide = Math.max(0, ...body.map(r => r.cells.length));
    for (let c = 0; c < wide; c++) {
      const cells = body.map(r => r.cells[c]).filter(e => e && text(e)); if (cells.length < 3) continue;
      if (!cells.every(e => /^[-+−£$€]?\s?[\d.,]+\s?(%|[a-zA-Z°]{1,3})?$/.test(text(e)))) continue;
      const s = getComputedStyle(cells[0]), lengths = new Set(cells.map(e => text(e).length));
      if (lengths.size > 1 && !/^(right|end)$/.test(s.textAlign)) add('WARN', 'figures', t, `column ${c + 1} holds figures of different lengths; align them right so they can be compared`);
      const ctx = document.createElement('canvas').getContext('2d'); ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      if (!/tabular/.test(s.fontVariantNumeric) && !/tnum/.test(s.fontFeatureSettings) && Math.abs(ctx.measureText('1111').width - ctx.measureText('0000').width) > 1) add('WARN', 'figures', t, `column ${c + 1} uses figures of uneven width; set font-variant-numeric: tabular-nums`);
    }
    for (const h of heads) if (h.querySelector('button') && !t.querySelector('th[aria-sort]')) { add('FAIL', '1.3.1', t, 'can be sorted, but no header says how with aria-sort'); break; }
    if ([...heads].some(h => !h.querySelector('button,a') && getComputedStyle(h).cursor === 'pointer')) add('FAIL', '2.1.1', t, 'sorts by clicking a header that is no button, so a keyboard cannot reach it');
  }

  // Charts: an SVG or canvas of some size that holds marks, or anything marked data-chart
  const marks = s => [...s.querySelectorAll('path,rect,circle,line,polyline,polygon')].filter(m => !m.closest('defs,clipPath,mask,pattern'));
  const charts = [...document.querySelectorAll('svg,canvas')].filter(s => { const r = s.getBoundingClientRect(); if (r.width < 160 || r.height < 90 || !s.checkVisibility()) return false;
    return s.closest('[data-chart]') || (s.tagName === 'svg' && s.querySelectorAll('text').length > 2 && marks(s).length > 2); });
  for (const s of charts) {
    const host = s.closest('[data-chart]') || s, fig = s.closest('figure'), name = tidy(s) || tidy(host) || text(s.querySelector('title')) || (fig && (tidy(fig) || text(fig.querySelector('figcaption'))));
    if (!name) add('FAIL', '1.1.1', s, 'is a chart with no name: say what it shows');
    const described = [s, host, fig].some(e => e && byIds(e.getAttribute('aria-describedby')).some(d => text(d).length > 20 || d.querySelector('td')));
    if (!described && !(fig && fig.querySelector('table')) && !host.querySelector('table')) add('WARN', 'data', s, 'gives no table or description of its data');
    if (s.tagName !== 'svg') continue;
    const g = ground(s), seen = new Map();
    for (const m of marks(s)) { if (m.closest('[data-grid],[aria-hidden=true]') && m.closest('[data-grid],[aria-hidden=true]') !== s && !m.closest('[data-series]')) continue;
      const c = getComputedStyle(m); for (const v of [c.fill, parseFloat(c.strokeWidth) > 0 ? c.stroke : '']) { const k = rgb(v); if (k && Math.max(...k) - Math.min(...k) > 40) seen.set(k.join(), k); } }
    const cols = [...seen.values()];
    if (g) for (const c of cols) if (ratio(c, g) < 3) add('WARN', '1.4.11', s, `draws data in rgb(${c.join(', ')}) at ${ratio(c, g).toFixed(2)}:1; marks need 3:1 unless they are labelled`);
    // Severe red-green colour blindness (Machado, Oliveira and Fernandes, 2009), compared in OKLab (Ottosson, 2020)
    const sims = { protanopia: [[.152286, 1.052583, -.204868], [.114503, .786281, .099216], [-.003882, -.048116, 1.051998]], deuteranopia: [[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.01182, .04294, .968881]] };
    const lab = v => { const [r, g, b] = v, q = [.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b].map(Math.cbrt); return [.2104542553 * q[0] + .793617785 * q[1] - .0040720468 * q[2], 1.9779984951 * q[0] - 2.428592205 * q[1] + .4505937099 * q[2], .0259040371 * q[0] + .7827717662 * q[1] - .808675766 * q[2]]; };
    const gap = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
    for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) for (const [kind, m] of Object.entries(sims)) {
      const see = c => m.map(r => Math.min(1, Math.max(0, r.reduce((t, k, n) => t + k * lin(c)[n], 0))));
      if (gap(lin(cols[i]), lin(cols[j])) > .1 && gap(see(cols[i]), see(cols[j])) < .06) { add('WARN', '1.4.1', s, `rgb(${cols[i].join(', ')}) and rgb(${cols[j].join(', ')}) look alike with ${kind}; label the series or change their lightness`); break; }
    }
  }
  return out;
}

// Tabs through the page as a keyboard user does, and compares a picture of each stop with and without focus.
async function focusShows(page, add) {
  await page.evaluate(() => { document.activeElement?.blur(); scrollTo(0, 0); });
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; e.dataset.fdStop ??= String(Math.random()); e.scrollIntoView({ block: 'center', behavior: 'instant' });
      let r = e.getBoundingClientRect(); const l = e.labels && e.labels[0]; if ((r.width < 2 || r.height < 2 || getComputedStyle(e).opacity === '0') && l) r = l.getBoundingClientRect();
      return { id: e.dataset.fdStop, name: e.id ? `${e.tagName.toLowerCase()}#${e.id}` : `${e.tagName.toLowerCase()} "${(e.textContent || e.name || '').trim().slice(0, 28)}"`, x: r.left, y: r.top, w: r.width, h: r.height }; });
    if (!at || seen.has(at.id)) break; seen.add(at.id);
    const v = page.viewportSize(), x = Math.max(0, at.x - 8), y = Math.max(0, at.y - 8), clip = { x, y, width: Math.min(v.width, at.x + at.w + 8) - x, height: Math.min(v.height, at.y + at.h + 8) - y };
    if (clip.width < 1 || clip.height < 1) { add('FAIL', '2.4.7', at.name, 'takes focus where nobody can see it'); continue; }
    const shot = async () => { await page.waitForTimeout(220); return page.screenshot({ clip, animations: 'disabled', caret: 'hide' }); };
    const on = await shot(); await page.evaluate(() => { window.fdStop = document.activeElement; window.fdStop.blur(); });
    const off = await shot(); await page.evaluate(() => window.fdStop.focus({ preventScroll: true, focusVisible: true }));
    if (on.equals(off)) add('FAIL', '2.4.7', at.name, 'looks the same with keyboard focus as without it');
  }
}

// Sends each empty form that has required fields and checks that the person is told what went wrong.
async function emptyForms(page, add) {
  const n = await page.evaluate(() => document.forms.length);
  for (let i = 0; i < n; i++) {
    const before = await page.evaluate(i => { const f = document.forms[i]; if (!f.checkVisibility()) return null; const need = [...f.elements].filter(e => (e.required || e.getAttribute('aria-required') === 'true') && !(/^(radio|checkbox)$/.test(e.type) ? e.checked : e.value));
      const b = [...f.elements].find(e => e.type === 'submit' && !e.disabled); if (!need.length) return null; if (!b) return { name: f.id || f.name || String(i), none: true };
      document.activeElement?.blur(); b.dataset.fdSend = '1'; return { name: f.id || f.name || String(i), native: !f.noValidate }; }, i);
    if (!before) continue; const where = `form ${before.name}`;
    if (before.none) { add('WARN', 'submit', where, 'has required fields but no working submit button; a disabled one never says what is missing'); continue; }
    await page.click('[data-fd-send]', { timeout: 5000 }).catch(() => {}); await page.waitForTimeout(600);
    const r = await page.evaluate(i => { const f = document.forms[i]; if (!f) return { gone: true }; f.querySelector('[data-fd-send]')?.removeAttribute('data-fd-send');
      const vis = e => e && e.checkVisibility() && e.textContent.trim(), bad = [...f.elements].filter(e => e.getAttribute('aria-invalid') === 'true'), a = document.activeElement;
      const told = e => `${e.getAttribute('aria-errormessage') || ''} ${e.getAttribute('aria-describedby') || ''}`.split(/\s+/).filter(Boolean).some(d => vis(document.getElementById(d)));
      return { bad: bad.length, silent: bad.filter(e => !told(e)).map(e => e.name || e.id), focus: a !== document.body && (f.contains(a) || !!a.closest('[role=alert],[role=group],[tabindex="-1"]')) && a.type !== 'submit', live: [...document.querySelectorAll('[role=alert],[role=status],[aria-live]')].some(vis) }; }, i);
    if (r.gone || (before.native && !r.bad && r.focus)) continue; // the browser's own messages did the job
    if (!r.bad) add('FAIL', '3.3.1', where, 'was sent empty and no field was marked as wrong');
    else if (r.silent.length) add('FAIL', '3.3.1', where, `marks ${r.silent.join(', ')} as wrong without tied, visible words saying why`);
    if (!r.focus && !r.live) add('FAIL', '4.1.3', where, 'shows its errors without moving focus or announcing them');
  }
}

// A message that appears as someone leaves a field can push the button away between mouse down and mouse up,
// and the browser then drops the click. Types half an address, clicks at a human speed and sees whether it lands.
async function lostClick(page, add) {
  const n = await page.evaluate(() => document.forms.length);
  for (let i = 0; i < n; i++) {
    const f = page.locator('form').nth(i), mail = f.locator('input[type=email]').first(), send = f.locator('button:not([type=button],[type=reset]),input[type=submit]').first();
    if (!await mail.isVisible().catch(() => false) || !await send.isVisible().catch(() => false) || !await send.isEnabled()) continue;
    await send.scrollIntoViewIfNeeded(); await mail.evaluate(e => e.focus({ preventScroll: true })); await page.keyboard.type('sam@');
    await send.evaluate(b => { window.fdHit = false; b.addEventListener('click', () => { window.fdHit = true; }, true); });
    const box = await send.boundingBox(); if (!box) continue;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.waitForTimeout(120); await page.mouse.up(); await page.waitForTimeout(200);
    if (!await page.evaluate(() => window.fdHit)) add('WARN', 'lost-click', `form ${i}`, 'loses the click on submit when an error message appears and moves the button; hold the message until the pointer is up');
  }
}

(async () => {
  const browser = await chromium.launch(), found = new Map();
  const add = (level, rule, where, msg, w) => { const k = [level, rule, where, msg.replace(/\d+/g, '#')].join('|'); if (!found.has(k)) found.set(k, { level, rule, where, msg, widths: [] }); const f = found.get(k); if (!f.widths.includes(w)) f.widths.push(w); };
  const open = async width => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(1000);
    if (setup) { await page.evaluate(setup); await page.waitForTimeout(600); }
    await page.route('**/*', r => r.request().method() !== 'GET' || r.request().isNavigationRequest() ? r.abort() : r.continue());
    return page;
  };
  const first = widths[0], jobs = widths.map(w => async () => {
    const page = await open(w);
    for (const f of await page.evaluate(survey)) add(f.level, f.rule, f.where, f.msg, w);
    await focusShows(page, (...a) => add(...a, w));
    await page.close();
  });
  jobs.push(async () => { const p = await open(first); await emptyForms(p, (...a) => add(...a, first)); await p.close(); });
  jobs.push(async () => { const p = await open(first); await lostClick(p, (...a) => add(...a, first)); await p.close(); });
  // Reflow: at 320px nothing but a table, chart or map may need sideways scrolling (WCAG 1.4.10)
  jobs.push(async () => {
    const slim = await open(320);
    const over = await slim.evaluate(() => { const d = document.documentElement; scrollTo(9999, 0); return scrollX > 1 ? d.scrollWidth - innerWidth : 0; });
    if (over) add('FAIL', '1.4.10', 'page', `scrolls ${over}px sideways in a 320px window`, 320);
  });
  await Promise.all(jobs.map(j => j()));
  await browser.close();
  const list = [...found.values()].sort((a, b) => a.level.localeCompare(b.level)), fails = list.filter(f => f.level === 'FAIL').length;
  if (asJson) console.log(JSON.stringify(list, null, 1));
  else { for (const f of list) console.log(`${f.level} ${f.rule} ${f.where} ${f.msg} [${f.widths.join(', ')}]`); console.log(`interface-check: ${fails} failed, ${list.length - fails} to justify`); }
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(`interface-check: could not finish: ${e.message.split('\n')[0]}`); process.exit(2); });
