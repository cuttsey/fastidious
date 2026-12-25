#!/usr/bin/env node
// Shows how things move: a strip of frames for every control at rest, hovered, pressed and released.
// Usage: node filmstrip.js <url> [--out dir] [--only "css"] [--drag dx,dy] [--width 1440] [--max 24] [--setup "<js>"]
// Saves sheet-1.png, sheet-2.png ... and lists controls where hovering or pressing changes nothing you can see.
// Exit 1 if any such control is found, 2 if it could not run. Pages that move by themselves can hide a dead control: look.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), url = args[0];
const opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; };
if (!url || url.startsWith('--')) { console.error('usage: node filmstrip.js <url> [--out dir] [--only css] [--drag dx,dy]'); process.exit(2); }
const out = opt('out', '.film'), max = +opt('max', 24), pad = 48, drag = opt('drag', '').split(',').map(Number);
const pick = opt('only', 'a[href], button, [role=button], [role=tab], summary, input, select, textarea, [draggable=true], [data-touch]');

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), W = +opt('width', 1440), H = 900;
  const page = await b.newPage({ viewport: { width: W, height: H } });
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(1200);
  if (opt('setup')) { await page.evaluate(opt('setup')); await page.waitForTimeout(600); }
  // Look at each kind of control once: the same tag, classes and parent count as one kind
  const n = await page.evaluate(([sel, max]) => {
    const seen = new Set(); let n = 0;
    for (const e of document.querySelectorAll(sel)) {
      const r = e.getBoundingClientRect(), key = e.tagName + e.className + (e.parentElement ? e.parentElement.className : '');
      if (r.width < 4 || r.height < 4 || seen.has(key) || n >= max || !e.checkVisibility({ visibilityProperty: true })) continue;
      seen.add(key); e.setAttribute('data-film', n++);
    }
    addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a && !a.getAttribute('href').startsWith('#')) e.preventDefault(); }, true);
    addEventListener('submit', e => e.preventDefault(), true);
    return n;
  }, [pick, max]);
  if (!n) throw new Error('nothing to film matches ' + pick);
  const rows = [], dead = [];
  for (let i = 0; i < n; i++) {
    const el = page.locator(`[data-film="${i}"]`), frames = [];
    try {
      await page.mouse.move(2, 2); await el.scrollIntoViewIfNeeded({ timeout: 1500 }); await page.waitForTimeout(450);
      const r = await el.boundingBox(); if (!r) continue;
      const name = await el.evaluate(e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '') + ' ' + (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30));
      const cx = Math.min(W - 3, Math.max(3, r.x + r.width / 2)), cy = Math.min(H - 3, Math.max(3, r.y + r.height / 2));
      const w = Math.min(W, 520, r.width + pad * 2), h = Math.min(H, 420, r.height + pad * 2 + Math.abs(drag[1] || 0));
      const clip = { x: Math.max(0, Math.min(W - w, cx - w / 2)), y: Math.max(0, Math.min(H - h, cy - h / 2 + (drag[1] || 0) / 2)), width: w, height: h };
      const shot = async label => { const s = await page.screenshot({ clip, animations: 'allow' }); frames.push([label, s]); return s; };
      const rest = await shot('rest'), still = (await shot('rest, later')).equals(rest);
      await page.mouse.move(cx, cy, { steps: 6 }); await shot('hover');
      await page.waitForTimeout(120); await shot('hover +'); await page.waitForTimeout(400); const over = await shot('hover held');
      await page.mouse.down(); await page.waitForTimeout(30); await shot('press');
      if (drag.length === 2) { await page.mouse.move(cx + drag[0], cy + drag[1], { steps: 12 }); await shot('dragged'); }
      await page.waitForTimeout(140); const down = await shot('press held');
      await page.mouse.up(); await shot('release'); await page.waitForTimeout(160); await shot('settling'); await page.waitForTimeout(700); await shot('after');
      if (still && over.equals(rest)) dead.push(`${name}: hovering changes nothing`);
      if (still && down.equals(over)) dead.push(`${name}: pressing changes nothing`);
      rows.push([name, frames]);
      await page.keyboard.press('Escape');
    } catch (e) { console.log(`skipped ${i}: ${e.message.split('\n')[0].slice(0, 120)}`); }
  }
  if (!rows.length) throw new Error('no control could be filmed');
  const sheet = await b.newPage({ viewport: { width: 1900, height: 600 } });
  for (let s = 0; s * 6 < rows.length; s++) {
    const esc = t => t.replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;');
    await sheet.setContent('<style>body{margin:12px;font:13px sans-serif;background:#777;color:#fff}div{display:flex;gap:6px;margin:4px 0 16px}figure{margin:0;flex:1 1 0;min-width:0}img{width:100%;max-height:300px;object-fit:contain;display:block}</style>' +
      rows.slice(s * 6, s * 6 + 6).map(([t, f]) => `<b>${esc(t)}</b><div>${f.map(([l, p]) => `<figure><img src="data:image/png;base64,${p.toString('base64')}">${l}</figure>`).join('')}</div>`).join(''));
    await sheet.screenshot({ path: path.join(out, `sheet-${s + 1}.png`), fullPage: true });
  }
  await b.close();
  dead.forEach(d => console.log('DEAD  ' + d));
  console.log(`filmstrip: ${rows.length} controls filmed, ${dead.length} dead responses. Look at ${out}/sheet-*.png`);
  process.exit(dead.length ? 1 : 0);
})().catch(e => { console.error('filmstrip: ' + e.message.split('\n')[0]); process.exit(2); });
