// node make/check-sums.mjs: compares the page's sums with published figures and checks that they behave.
import { FACES, TOWNS, measure, watts } from '../site/sun.js';
const wall = { ratio: 9, w: 1, h: 1, a: new Uint8Array([255]) }, at = (o = {}, s = { wall }) => measure({ town: 'London', face: 'south', things: [], slab: false, ...o }, s); let bad = 0;
const ok = (n, t) => { console.log(t ? 'ok  ' : 'FAIL', n); if (!t) bad++; };
const PUB = { south: 594, 'south-east': 559, 'south-west': 536, east: 416, west: 399, 'north-east': 249, 'north-west': 242, north: 161 };
for (const f in FACES) ok(`${f}: ${at({ face: f }).kwh.toFixed(0)} against ${PUB[f]} published`, Math.abs(at({ face: f }).kwh / PUB[f] - 1) < .03);
const low = at({ things: [{ k: 'wall', x: 0, h: 10 }] }).kwh, mid = at({ things: [{ k: 'wall', x: 0, h: 25 }] }).kwh, high = at({ things: [{ k: 'wall', x: 0, h: 60 }] }).kwh;
ok(`taller things cost more: ${[at().kwh, low, mid, high].map(Math.round).join(' > ')}`, at().kwh > low && low > mid && mid > high);
ok('left and right cost the same facing south', Math.abs(at({ things: [{ k: 'wall', x: -60, h: 20 }] }).kwh - at({ things: [{ k: 'wall', x: 60, h: 20 }] }).kwh) < 4);
ok('a balcony above costs something', at({ slab: true }).kwh < at().kwh);
ok('nothing at night, never above 800 W', Object.keys(TOWNS).every(town => { const s = { town, face: 'south', things: [], slab: false }; return watts(s, {}, 11, 2) === 0 && [...Array(12).keys()].every(m => watts(s, {}, m, 12, false, .93) <= 800); }));
process.exit(bad ? 1 : 0);
