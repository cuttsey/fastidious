/* Colour that a page and its picture share. The same sums as colour-director/scripts/picture.py: tests/test_catalogue.py compares them. */
(root => {
  const lin = c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  const enc = c => { c = Math.max(0, Math.min(1, c)); return 255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055); };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lab = ([r, g, b]) => {
    r = lin(r); g = lin(g); b = lin(b);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  };
  const unlab = ([L, a, b]) => {
    const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
  };
  const hex = l => '#' + unlab(l).map(c => { const v = enc(c), f = Math.floor(v), r = v - f; return (r > .5 || (r === .5 && f % 2) ? f + 1 : f).toString(16).padStart(2, '0'); }).join('');
  const lch = ([L, a, b]) => [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360];
  const at = (L, c, h) => [L, c * Math.cos(h * Math.PI / 180), c * Math.sin(h * Math.PI / 180)];
  const fits = l => unlab(l).every(c => c >= -1e-4 && c <= 1 + 1e-4);
  const from = (L, c, h) => { if (fits(at(L, c, h))) return hex(at(L, c, h)); let lo = 0, hi = c; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; fits(at(L, m, h)) ? lo = m : hi = m; } return hex(at(L, lo, h)); };
  const lum = h => { const [r, g, b] = rgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const L = h => lab(rgb(h)), chroma = l => Math.hypot(l[1], l[2]), de = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const best = (list, score) => list.map(h => [score(h), h]).reduce((a, b) => b[0] > a[0] || (b[0] === a[0] && b[1] > a[1]) ? b : a)[1];

  function move(h, against, need) {
    let [l, c, hue] = lch(L(h)); const step = lum(against[0]) < .2 ? .008 : -.008;
    while (Math.min(...against.map(g => contrast(h, g))) < need && l + step > 0 && l + step < 1) { l += step; h = from(l, Math.min(c, .06), hue); }
    return h;
  }
  function roles(colours, dark) {
    const by = [...colours].sort((a, b) => (L(a)[0] - L(b)[0]) * (dark ? 1 : -1)); let ground = by[0]; const g0 = lch(L(ground));
    if (dark && g0[0] > .34) ground = from(.23, Math.min(g0[1], .05), g0[2]);
    if (!dark && g0[0] < .88) ground = from(.95, Math.min(g0[1], .03), g0[2]);
    const [gl, gc, gh] = lch(L(ground)), surface = from(dark ? gl + .045 : Math.min(gl + .03, .992), dark ? gc : gc * .5, gh), last = by.at(-1);
    const ink = move(last, [ground, surface], 7.5); let left = by.slice(1).filter(h => h !== last); if (!left.length) left = by.slice(1);
    const main = best(left, h => chroma(L(h)) + .03 * Math.min(contrast(h, ground), 4.5));
    const accent = best(by.slice(1).filter(h => h !== main), h => de(L(h), L(main)) * .5 + chroma(L(h)) + .02 * Math.min(contrast(h, ground), 3) - (h === last ? .08 : 0) - (contrast(h, ground) < 1.6 ? .3 : 0));
    const on = f => { const own = [ink, ground, surface].filter(x => contrast(x, f) >= 4.5); return (own.length ? own : ['#ffffff', '#000000']).reduce((a, b) => contrast(b, f) > contrast(a, f) ? b : a); };
    const [il, ic, ih] = lch(L(ink)), muted = move(from(il + (gl - il) * .42, (ic + gc) / 2, ih), [ground, surface], 4.7);
    return { ground, surface, ink, muted, main, onMain: on(main), accent, onAccent: on(accent) };
  }

  function partners(have, want) {
    const a = have.map(L), b = want.map(L), rank = s => s.map(x => [...s].sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]).indexOf(x) / Math.max(1, s.length - 1)), ra = rank(a), rb = rank(b);
    const cost = a.map((x, i) => b.map((y, j) => 1.1 * Math.abs(ra[i] - rb[j]) + .5 * Math.abs(x[0] - y[0]) + 1.5 * Math.abs(chroma(x) - chroma(y)) + Math.hypot(x[1] - y[1], x[2] - y[2])));
    if (b.length < a.length) return cost.map(r => r.indexOf(Math.min(...r)));
    let low = Infinity, pick; const go = (i, used, sum) => { if (sum >= low) return; if (i === a.length) { low = sum; pick = [...used]; return; } for (let j = 0; j < b.length; j++) if (!used.includes(j)) { used.push(j); go(i + 1, used, sum + cost[i][j]); used.pop(); } };
    go(0, [], 0); return pick;
  }

  /* Five colours from a picture, dark to light, each with the place it was found */
  function five(image) {
    const W = 120, H = Math.round(W * image.height / image.width), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(image, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, px = [];
    for (let i = 0; i < d.length; i += 4) px.push(lab([d[i], d[i + 1], d[i + 2]]));
    let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    let pts = []; for (let i = 0; i < px.length; i += 3) for (let n = 1 + Math.floor(chroma(px[i]) * 26); n--;) pts.push(px[i]); const every = Math.max(1, Math.floor(pts.length / 3000)); pts = pts.filter((_, i) => i % every === 0);
    let cents = [pts[Math.floor(rnd() * pts.length)]];
    while (cents.length < 14) { const w = pts.map(p => Math.min(...cents.map(q => de(p, q) ** 2))); let r = rnd() * w.reduce((a, b) => a + b, 0); const i = w.findIndex(v => (r -= v) <= 0); cents.push(pts[Math.max(0, i)]); }
    const nearest = p => { let b = 0, n = 9; for (let i = 0; i < cents.length; i++) { const v = de(p, cents[i]); if (v < n) { n = v; b = i; } } return b; };
    for (let k = 0; k < 10; k++) { const sum = cents.map(() => [0, 0, 0, 0]); for (const p of pts) { const s = sum[nearest(p)]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; } cents = cents.map((q, i) => sum[i][3] ? sum[i].slice(0, 3).map(v => v / sum[i][3]) : q); }
    const area = cents.map(() => 0); for (let i = 0; i < px.length; i += 7) area[nearest(px[i])] += 7 / px.length;
    const top = (list, f) => list.reduce((a, b) => f(b) > f(a) ? b : a), broad = cents.filter((_, i) => area[i] > .025), picked = [];
    for (const q of [top(broad, v => -v[0]), top(broad, v => v[0]), top(cents, chroma), cents[area.indexOf(Math.max(...area))]]) if (picked.every(p => de(p, q) > .09)) picked.push(q);
    while (picked.length < 5) picked.push(top(cents.filter(q => !picked.includes(q)), q => Math.min(...picked.map(p => de(p, q))) + chroma(q)));
    return picked.sort((a, b) => a[0] - b[0]).map(q => {
      let low = 9, at = 0; for (let i = 0; i < px.length; i += 2) { const near = [i - 1, i + 1, i - W, i + W].filter(j => px[j]), v = de(px[i], q) + near.reduce((s, j) => s + de(px[j], q), 0) / near.length; if (v < low) { low = v; at = i; } }
      return { hex: hex(q), x: (at % W + .5) / W, y: (Math.floor(at / W) + .5) / H };
    });
  }
  const light = image => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(image, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += lab([d[i], d[i + 1], d[i + 2]])[0]; return s / 256; };
  root.fdColour = { lab: L, rgb, roles, partners, five, light, contrast };
})(globalThis);
