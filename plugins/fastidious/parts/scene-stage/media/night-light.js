// Artwork for the scene-stage example, made in code: a painted coast at dusk, and a lighthouse lens. MIT licence.
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const wave = (seed, n = 7) => { const r = seeded(seed), a = Array.from({ length: n }, (_, i) => [(i + 1) * (1.1 + r()), r() * 6.28, 1 / Math.pow(i + 1, 1.15)]); return x => a.reduce((s, [f, p, k]) => s + Math.sin(x * f * 6.28 + p) * k, 0); };

/** A headland: a skyline, broken rock faces lit from the left, a wet foot and grass on top. */
function headland({ seed, w = 2048, h = 700, top, rough = 26, rock, lit, grass = 0, tower = 0, strokes = 5200 }) {
  return paint(w, h, (x) => {
    const r = seeded(seed), a = wave(seed), b = wave(seed + 9, 22), line = u => h * (1 - top(u)) + a(u) * rough + b(u * 2) * rough * .22;
    x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 2) x.lineTo(i, line(i / w)); x.lineTo(w, h); x.closePath();
    const g = x.createLinearGradient(0, h * .2, 0, h); g.addColorStop(0, rock[0]); g.addColorStop(.7, rock[1]); g.addColorStop(1, rock[2]); x.fillStyle = g; x.fill(); x.save(); x.clip();
    for (let i = 0; i < strokes; i++) {                                        // slabs, each catching the last light or losing it
      const u = r(), y0 = line(u), d = Math.pow(r(), 1.5) * (h - y0), px = u * w, py = y0 + d, l = 6 + r() * 46 * (1 - d / h * .5), lean = .25 + r() * .5, light = r() < .36 * (1 - d / (h * .9));
      x.strokeStyle = light ? lit : '#02070c'; x.globalAlpha = light ? .05 + r() * .26 : .08 + r() * .3; x.lineWidth = .7 + r() * (light ? 2.4 : 6);
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + l * lean, py + l); x.stroke();
    }
    x.globalAlpha = 1; x.restore();
    x.lineWidth = 2.2; x.strokeStyle = lit; x.globalAlpha = .55; x.beginPath(); for (let i = 0; i <= w; i += 3) x.lineTo(i, line(i / w) + 1); x.stroke(); x.globalAlpha = 1;
    for (let i = 0; i < grass; i++) { const u = r(), px = u * w, y = line(u) + 3 + r() * 14, l = 8 + r() * 22; x.strokeStyle = r() < .3 ? lit : '#081218'; x.globalAlpha = .75; x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(px, y); x.quadraticCurveTo(px + 3, y - l * .7, px + 6 + r() * 10, y - l); x.stroke(); }
    x.globalAlpha = 1;
    if (tower) {
      const u = tower, cx = u * w, y = line(u) + 8, H = 190, B = 21, T = 14, side = x.createLinearGradient(cx - B, 0, cx + B, 0); side.addColorStop(0, '#f1c9a4'); side.addColorStop(.3, '#a9b3b6'); side.addColorStop(1, '#1b2c38');
      x.fillStyle = side; x.beginPath(); x.moveTo(cx - B, y); x.lineTo(cx - T, y - H); x.lineTo(cx + T, y - H); x.lineTo(cx + B, y); x.fill();
      x.fillStyle = '#7d2a21'; x.globalAlpha = .82; const k = v => B + (T - B) * v; x.beginPath(); x.moveTo(cx - k(.32), y - H * .32); x.lineTo(cx - k(.6), y - H * .6); x.lineTo(cx + k(.6), y - H * .6); x.lineTo(cx + k(.32), y - H * .32); x.fill(); x.globalAlpha = 1;
      x.fillStyle = '#0c171f'; x.fillRect(cx - 20, y - H - 5, 40, 6); for (let i = -18; i <= 18; i += 6) x.fillRect(cx + i, y - H - 15, 1.4, 11); x.fillRect(cx - 20, y - H - 16, 40, 1.6);
      x.fillStyle = '#ffe2a6'; x.fillRect(cx - 10, y - H - 31, 20, 27); x.fillStyle = '#0c171f'; for (const i of [-10, -3.6, 2.6, 9]) x.fillRect(cx + i, y - H - 31, 1.3, 27);
      x.beginPath(); x.moveTo(cx - 13, y - H - 31); x.quadraticCurveTo(cx, y - H - 52, cx + 13, y - H - 31); x.fill(); x.fillRect(cx - .8, y - H - 56, 1.6, 14);
      x.globalCompositeOperation = 'lighter'; const gl = x.createRadialGradient(cx, y - H - 18, 0, cx, y - H - 18, 210); for (let q = 0; q <= 1; q += .05) gl.addColorStop(q, `rgba(255,${200 - q * 40 | 0},${120 - q * 40 | 0},${.62 * Math.pow(1 - q, 3.2)})`); x.fillStyle = gl; x.fillRect(cx - 210, y - H - 228, 420, 420);
      x.filter = 'blur(9px)'; for (const [s, len, al] of [[-1, 1300, .5], [1, 640, .3]]) { const bm = x.createLinearGradient(cx, 0, cx + s * len, 0); bm.addColorStop(0, `rgba(255,216,150,${al})`); bm.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = bm; x.beginPath(); x.moveTo(cx, y - H - 21); x.lineTo(cx + s * len, y - H - 92); x.lineTo(cx + s * len, y - H - 6); x.lineTo(cx, y - H - 15); x.fill(); } x.filter = 'none';
    }
  });
}
const sky = () => paint(2048, 1400, (x, w, h) => {
  const r = seeded(4), g = x.createLinearGradient(0, 0, 0, h); [[0, '#040b18'], [.3, '#0a2036'], [.5, '#1b4258'], [.61, '#6d6a68'], [.68, '#d98d5c'], [.73, '#f3b26f'], [.78, '#8d6a5c'], [1, '#142c3b']].forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) { const y = Math.pow(r(), 1.7) * h * .52; x.globalAlpha = (1 - y / (h * .56)) * (.25 + r() * .75); x.fillStyle = '#e8f3ff'; const s = r() < .05 ? 1.9 : .5 + r() * .7; x.beginPath(); x.arc(r() * w, y, s, 0, 7); x.fill(); }
  x.globalAlpha = 1; const sun = x.createRadialGradient(w * .36, h * .73, 0, w * .36, h * .73, w * .34); sun.addColorStop(0, 'rgba(255,214,150,.75)'); sun.addColorStop(.3, 'rgba(250,150,90,.26)'); sun.addColorStop(1, 'rgba(250,140,80,0)'); x.fillStyle = sun; x.fillRect(0, 0, w, h);
  for (let b = 0; b < 26; b++) { const cx = r() * w, y = h * (.34 + r() * .36), L = 160 + r() * 520, warm = y / h > .5; for (let i = 0; i < 95; i++) { const u = r() * 2 - 1; x.globalAlpha = .035; const px = cx + u * L, py = y + (r() - .5) * 26 * (1 - u * u) - u * 14, rx = 30 + r() * 90; const e = x.createRadialGradient(px, py, 0, px, py, rx); e.addColorStop(0, r() < .45 && warm ? '#ffb27a' : '#13293a'); e.addColorStop(1, 'rgba(20,40,56,0)'); x.fillStyle = e; x.save(); x.translate(0, py); x.scale(1, .16); x.translate(0, -py); x.fillRect(px - rx, py - rx, rx * 2, rx * 2); x.restore(); } }
  x.globalAlpha = 1;
});
const water = () => paint(2048, 640, (x, w, h) => {
  const r = seeded(77), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b98362'); g.addColorStop(.1, '#4b5f69'); g.addColorStop(.4, '#173749'); g.addColorStop(1, '#071722'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = Math.pow(r(), 1.6), y = v * h, px = r() * w, near = Math.exp(-Math.pow((px - w * .36) / (w * (.05 + v * .16)), 2)), l = 5 + v * 90 * r(); x.globalAlpha = .1 + r() * .3 + near * .4 * r(); x.strokeStyle = r() < .16 + near * .75 ? '#ffc68c' : r() < .5 ? '#04121c' : '#3f6b7e'; x.lineWidth = .6 + v * 2.6 * r(); x.beginPath(); x.moveTo(px, y); x.quadraticCurveTo(px + l / 2, y - 1 - v * 5, px + l, y); x.stroke(); }
  x.globalAlpha = 1;
});
const reeds = seed => paint(2048, 760, (x, w, h) => {
  const r = seeded(seed); for (let i = 0; i < 1500; i++) { const d = r(), px = r() * w, e = Math.abs(px / w - .5) * 2, l = (90 + r() * 330) * (.35 + e * e * .95), b = 26 + r() * 120, lit = r() < .13 * d;
    x.strokeStyle = lit ? '#e39a62' : `rgb(${3 + d * 7},${9 + d * 13},${14 + d * 16})`; x.lineWidth = 1 + d * 3.4; x.beginPath(); x.moveTo(px, h); x.quadraticCurveTo(px + b * .15, h - l * .65, px + b, h - l); x.stroke();
    if (r() < .1) { x.lineWidth = 5 + d * 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(px + b, h - l); x.lineTo(px + b + 7, h - l - 30); x.stroke(); x.lineCap = 'butt'; } } });

export function coastPlanes() {
  const hill = (...stops) => u => { let i = 1; while (i < stops.length - 1 && u > stops[i][0]) i++; const [a, x] = stops[i - 1], [b, y] = stops[i], k = Math.min(1, Math.max(0, (u - a) / (b - a))), s = k * k * (3 - 2 * k); return x + (y - x) * s; };
  return [
    { src: sky(), z: -90, width: 1.3, pin: [.285, .62], far: true },
    { src: headland({ seed: 11, h: 420, top: hill([0, .02], [.45, .05], [.62, .2], [.8, .27], [1, .34]), rough: 8, rock: ['#2c4d61', '#24465a', '#2b4c5e'], lit: '#e6a478', strokes: 1500 }), z: -39, width: 1.3, pin: [0, .6], far: true },
    { src: water(), z: -40, width: 1.6, pin: [1, .618], far: true },
    { src: headland({ seed: 23, h: 700, top: hill([0, .03], [.42, .04], [.6, .3], [.74, .44], [.88, .47], [1, .56]), rough: 20, rock: ['#17303f', '#102735', '#1b3542'], lit: '#f0a873', grass: 500, tower: .735, strokes: 5200 }), z: -24, width: 1.3, pin: [0, .2], far: true },
    { src: headland({ seed: 31, h: 620, top: hill([0, .74], [.12, .66], [.26, .36], [.4, .1], [.5, .02], [1, .01]), rough: 24, rock: ['#0d1f2a', '#081722', '#0e2430'], lit: '#e09560', grass: 900, strokes: 6400 }), z: -13, width: 1.35, pin: [0, .02] },
    { src: headland({ seed: 47, h: 460, top: hill([0, .1], [.3, .16], [.55, .2], [.78, .52], [1, .8]), rough: 22, rock: ['#07131b', '#040d14', '#02080d'], lit: '#b9764c', grass: 1800, strokes: 4200 }), z: -7.4, width: 1.4, pin: [0, -.08] },
    { src: reeds(5), z: -4.6, width: 1.5, pin: [0, -.05], sway: .006 },
    { src: reeds(8), z: -2.9, width: 1.7, pin: [0, -.14], sway: .012 },
  ];
}

/** A drum lens: a barrel of thick glass with prisms above and below, a brass cage and a lamp, all turning about the lamp. */
export function buildLens(T, small) {
  const root = new T.Group(), turning = new T.Group(), seg = small ? 64 : 112; root.add(turning);
  const glass = new T.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: .015, ior: 1.52, thickness: .55, attenuationColor: new T.Color('#8fd0bf'), attenuationDistance: 2.2, dispersion: small ? 0 : 4, specularIntensity: 1, envMapIntensity: 1.9, side: T.FrontSide });
  const brass = new T.MeshStandardMaterial({ color: '#c98a35', metalness: 1, roughness: .24, envMapIntensity: 1.5 }), dark = new T.MeshStandardMaterial({ color: '#5a3512', metalness: 1, roughness: .42 });
  // brushed brass: fine turning marks from the lathe
  const marks = document.createElement('canvas'); marks.width = 8; marks.height = 256; const m = marks.getContext('2d'); for (let i = 0; i < 256; i++) { const v = 120 + Math.random() * 100 | 0; m.fillStyle = `rgb(${v},${v},${v})`; m.fillRect(0, i, 8, 1); } const tx = new T.CanvasTexture(marks); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(1, 3); brass.roughnessMap = tx; brass.roughness = .5;
  const V = (r, y) => new T.Vector2(r, y), skin = pts => turning.add(new T.Mesh(new T.LatheGeometry(pts.map(p => V(...p)), seg), glass));
  const R = 1.06; { const p = []; for (let i = 0; i <= 18; i++) { const a = (i / 18 - .5) * 2; p.push([R + .2 * (1 - a * a), a * .3]); } skin(p); }
  for (const s of [1, -1]) for (let i = 0; i < 8; i++) {                       // each prism: a slope that bends the light, a shelf, an inner face
    const y0 = .325 + i * .142, r = R - Math.pow(i / 8, 1.9) * .44, d = .19 + i * .006, a = [r - d, y0], b = [r + .03, y0 + .012], c = [r - .055, y0 + .126];
    const f = [[a, b], [b, c], [c, a]]; for (const [p, q] of f) skin(s > 0 ? [p, q] : [[q[0], -q[1]], [p[0], -p[1]]]);
  }
  const ring = (r, y, t = .035, mat = brass) => { const o = new T.Mesh(new T.TorusGeometry(r, t, 18, seg), mat); o.rotation.x = Math.PI / 2; o.position.y = y; turning.add(o); return o; };
  ring(1.09, .312, .022); ring(1.09, -.312, .022); ring(.68, 1.49, .05); ring(.68, -1.49, .05);
  const turned = (pts, y, f) => { const o = new T.Mesh(new T.LatheGeometry(pts.map(p => V(p[0], p[1] * f)), seg), brass); o.position.y = y; brass.side = T.DoubleSide; turning.add(o); };
  const cap = [[0, .42], [.05, .42], [.07, .36], [.05, .3], [.1, .27], [.24, .22], [.4, .13], [.52, .1], [.62, .1], [.7, .06], [.72, 0], [.68, -.04]]; turned(cap, 1.55, 1);
  turned([[.68, 0], [.74, -.05], [.74, -.12], [.62, -.17], [.34, -.21], [.3, -.3], [.36, -.38], [.62, -.44], [.86, -.48], [.88, -.56], [0, -.56]], -1.52, 1);
  for (let i = 0; i < 6; i++) {                                               // the cage, bolted at each end
    const a = i / 6 * 6.283, p = [1.52, 1.2, .85, .5, .2, 0, -.2, -.5, -.85, -1.2, -1.52].map(y => { const k = Math.max(0, (Math.abs(y) - .3) / 1.14), r = Math.abs(y) < .3 ? 1.285 - y * y * 1.6 : 1.13 - Math.pow(k, 1.9) * .42; return new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); });
    turning.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 60, .021, 10), brass));
    for (const y of [.312, -.312]) { const s = new T.Mesh(new T.SphereGeometry(.036, 16, 10), dark); s.position.set(Math.cos(a) * 1.165, y, Math.sin(a) * 1.165); turning.add(s); }
  }
  const lamp = new T.Mesh(new T.SphereGeometry(.1, 32, 24), new T.MeshBasicMaterial({ color: new T.Color('#ffd28a').multiplyScalar(2.6) })); lamp.scale.y = 1.5; root.add(lamp);
  const post = new T.Mesh(new T.CylinderGeometry(.045, .07, 1.35, 24), dark); post.position.y = -.88; root.add(post);
  const glow = (stops, w, h, o = 1) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, transparent: true, opacity: o, depthWrite: false, depthTest: false })); s.scale.set(w, h, 1); root.add(s); return s; };
  const halo = glow([[0, 'rgba(255,226,170,.95)'], [.08, 'rgba(255,190,105,.34)'], [.3, 'rgba(255,150,60,.07)'], [1, 'rgba(255,140,50,0)']], 6.4, 6.4), streak = glow([[0, 'rgba(255,230,180,.9)'], [.4, 'rgba(255,180,90,.2)'], [1, 'rgba(255,150,60,0)']], 9, .09, .8);
  // the beam: two soft blades that swing with the lens and flare when they cross the eye
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'), im = x.createImageData(512, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 512; i++) { const u = i / 511, v = (j - 63.5) / 63.5, w = .16 + u * .72, a = Math.exp(-Math.pow(v / w * 1.9, 2)) * Math.pow(1 - u, 1.7) * Math.min(1, u * 14) * (1 - Math.pow(Math.abs(v), 6)); const k = (j * 512 + i) * 4; im.data.set([255, 208, 138, a * 150], k); } x.putImageData(im, 0, 0);
  const bt = new T.CanvasTexture(c), beams = [0, Math.PI].map(a => { const g = new T.PlaneGeometry(9, 2.6); g.translate(5.4, 0, 0); const b = new T.Mesh(g, new T.MeshBasicMaterial({ map: bt, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); b.userData.a = a; root.add(b); return b; });
  return { object: root, update({ time, turn }) {
    turning.rotation.y = time * .22; const a = time * .22 + .4; const yaw = root.parent.rotation.y;
    beams.forEach(b => { const w = a + b.userData.a, world = w + yaw, toward = Math.sin(-world); b.rotation.set(0, w, 0); b.material.opacity = .25 + .75 * Math.pow(Math.abs(Math.cos(world)), .8); b.visible = true; b.userData.f = Math.max(0, toward); });
    const flash = Math.pow(Math.max(...beams.map(b => b.userData.f)), 26), flicker = 1 + Math.sin(time * 13) * .012 + Math.sin(time * 7.3) * .016;
    halo.scale.setScalar((5.6 + flash * 6) * flicker); halo.material.opacity = Math.min(1, .72 + flash * .5); streak.scale.x = 6 + flash * 12; streak.material.opacity = .45 + flash * .5;
  } };
}
