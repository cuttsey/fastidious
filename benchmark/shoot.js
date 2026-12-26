// Used by bench.py. shots: node shoot.js shots <index.html> <out prefix>   faults: node shoot.js faults <index.html>
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [mode, file, out] = process.argv.slice(2), root = path.dirname(path.resolve(file));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
server.listen(0, '127.0.0.1', async () => {
  let code = 0; const browser = await chromium.launch();
  try {
    const faults = {};
    for (const [name, width, height] of [['phone', 390, 844], ['desktop', 1440, 900]]) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', bypassCSP: true });
      await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil: 'load' }); await page.waitForTimeout(1500);
      // Walk down the page first, so anything that appears on scroll has appeared.
      await page.evaluate(async () => { document.documentElement.style.scrollBehavior = 'auto'; for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 30000); y += innerHeight / 2) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); await new Promise(r => setTimeout(r, 400)); });
      if (mode === 'shots') { await page.screenshot({ path: `${out}-${name}.png`, fullPage: true }); await page.screenshot({ path: `${out}-${name}-first.png` }); }
      else { await page.addScriptTag({ path: require.resolve('axe-core') }); const v = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }).then(r => r.violations.map(x => [x.id, x.nodes.length]))); for (const [id, n] of v) faults[id] = Math.max(faults[id] || 0, n); }
      await page.close();
    }
    if (mode === 'faults') console.log(JSON.stringify(faults));
  } catch (e) { console.error(e.message.split('\n')[0]); code = 1; }
  await browser.close(); server.close(); process.exit(code);
});
