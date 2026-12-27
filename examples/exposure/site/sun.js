/* Where the sun is, what stands in its way, and what an upright 0.8 kW panel makes of the rest. No page code in here. */
const R = Math.PI / 180, { sin, cos, tan, asin, atan, atan2, max, min } = Math;
// Yearly kWh from 0.8 kW of upright panels facing south, east and west: PVGIS figures published by Balcony Solar Guide, December 2026.
export const TOWNS = { Aberdeen: [57.15, 550, 350, 355], Birmingham: [52.48, 570, 395, 385], Brighton: [50.82, 660, 435, 460], Bristol: [51.45, 590, 405, 415], Cardiff: [51.48, 590, 395, 415], Edinburgh: [55.95, 555, 370, 365], Glasgow: [55.86, 505, 345, 350], Inverness: [57.48, 480, 325, 320], Leeds: [53.8, 565, 385, 380], Leicester: [52.63, 585, 405, 395], Liverpool: [53.41, 565, 375, 390], London: [51.5, 595, 420, 405], Manchester: [53.48, 520, 365, 355], Newcastle: [54.97, 570, 380, 380], Norwich: [52.63, 610, 420, 410], Nottingham: [52.95, 580, 400, 390], Plymouth: [50.37, 625, 430, 435], Sheffield: [53.38, 555, 380, 380], Southampton: [50.9, 620, 430, 435], Swansea: [51.62, 595, 405, 415] };
export const FACES = { south: 0, 'south-west': 45, west: 90, 'north-west': 135, north: 180, 'north-east': -135, east: -90, 'south-east': -45 };
export const DAY = m => Math.round(15 + m * 30.4); // the middle of month m, 0 to 11
// How much each month's direct sun counts for, fitted so that a clear south balcony matches the published month-by-month figures.
const SUNNY = [.57, .47, .54, .62, .53, .5, .49, .53, .55, .53, .62, .61], BARE = [0, 1, 2, 10, 11];

export function yearly(town, face) { // kWh a year with nothing in the way
  const [lat, s, e, w] = TOWNS[town], n = 161 - 2.5 * (lat - 51.5);
  return { south: s, east: e, west: w, north: n, 'south-east': s * .94, 'south-west': s * .9, 'north-east': s * .42, 'north-west': s * .41 }[face];
}
export function sun(day, hour, lat) { // degrees: az from south, west positive; alt above the horizon; hour is solar time
  const d = 23.44 * R * sin(2 * Math.PI * (284 + day) / 365), h = (hour - 12) * 15 * R, l = lat * R;
  return { alt: asin(sin(l) * sin(d) + cos(l) * cos(d) * cos(h)) / R, az: atan2(sin(h), cos(h) * sin(l) - tan(d) * cos(l)) / R };
}
export const turn = a => ((a + 540) % 360) - 180;
export function beam(p, face) { // direct sun on the panel under a clear sky, kW per square metre
  if (p.alt <= .5) return 0; const c = cos(p.alt * R) * cos((p.az - face) * R); if (c <= 0) return 0;
  return c * 1.353 * .7 ** ((1 / (sin(p.alt * R) + .0505 * (p.alt + 6.08) ** -1.636)) ** .678);
}
// A thing in the way is { k, x, h }: its picture, how far right of straight ahead it stands, and its height, both in degrees.
// SHAPES[k] = { ratio, w, h, a } holds its outline. Everything is worked out in degrees, so every screen gives one answer.
export function covered(things, slab, shapes, x, y, bare) {
  let open = 1; if (slab && atan(tan(y * R) / max(.02, cos(x * R))) / R > 58) return 1;
  for (const t of things) {
    const s = shapes[t.k]; if (!s) continue; const w = t.h * s.ratio, u = (x - t.x) / w + .5, v = 1 - y / t.h; if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
    open *= 1 - s.a[(v * s.h | 0) * s.w + (u * s.w | 0)] / 255 * (s.leafy && bare ? .5 : 1);
  }
  return 1 - open;
}
export function measure({ town, face, things, slab }, shapes) {
  const lat = TOWNS[town][0], f = FACES[face]; let all = 0, got = 0, sky = 0, seen = 0; const hours = [];
  for (let m = 0; m < 12; m++) { let hrs = 0; for (let t = 3; t < 21; t += .2) { const p = sun(DAY(m), t, lat), b = beam(p, f) * SUNNY[m]; if (!b) continue; const c = covered(things, slab, shapes, turn(p.az - f), p.alt, BARE.includes(m)); all += b; got += b * (1 - c); hrs += .2 * (1 - c); } hours.push(hrs); }
  for (let x = -88; x < 90; x += 4) for (let y = 2; y < 90; y += 4) { const w = cos(x * R) * cos(y * R) ** 2; sky += w; seen += w * (1 - covered(things, slab, shapes, x, y, false)); }
  const clear = yearly(town, face), glow = min(clear, 150 - 2.5 * (lat - 51.5)); // glow: the part that comes from the whole sky and not from the sun itself
  const kwh = glow * seen / sky + (clear - glow) * (all ? got / all : 0);
  return { kwh, clear, share: kwh / yearly(town, 'south'), hours, skySeen: seen / sky };
}
export function watts({ town, face, things, slab }, shapes, month, hour, cloudy, kw = .8) { // what the kit makes at one moment
  const p = sun(DAY(month), hour, TOWNS[town][0]); if (p.alt <= 0) return 0; const f = FACES[face], c = covered(things, slab, shapes, turn(p.az - f), p.alt, BARE.includes(month));
  return min(800, kw * 1000 * .8 * ((cloudy ? 0 : beam(p, f) * (1 - c)) + (cloudy ? .2 : .13) * sin(p.alt * R) ** .6));
}
