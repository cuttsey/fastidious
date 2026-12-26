// Writes the finished lists into index.html, so the works, the questions and the sources can all be read without JavaScript.
// node static.js <address of the served page> ../site/index.html
const { chromium } = require('playwright'), fs = require('fs'), [,, url, file] = process.argv;
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } })).newPage(); await p.goto(url); await p.waitForSelector('html[data-ready]');
  let t = fs.readFileSync(file, 'utf8');
  for (const [name, tag] of [['works', 'ol'], ['unknown', 'ul'], ['cited', 'ol'], ['split', 'dl']]) { const inner = (await p.innerHTML(`[data-${name}]`)).replace(/<button[^>]*>/g, '').replace(/<\/button>/g, '').replace(/ style="[^"]*"/g, ''); t = t.replace(new RegExp(`(<${tag}[^>]*data-${name}[^>]*>)[\\s\\S]*?(</${tag}>)`), (_, a, z) => a + inner + z); }
  fs.writeFileSync(file, t); await b.close(); })();
