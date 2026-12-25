// The lighthouse lens for the scene-stage example, built as real geometry. MIT licence.

/** A soft light on a clear picture the size of `like`, to lay over a lamp in a photograph. at: [x, y] from the top left. */
export function lampGlow({ width = 1600, height = 900, at, size = 190 }) {
  const c = document.createElement('canvas'); c.width = width; c.height = height; const x = c.getContext('2d'), [u, v] = [at[0] * width, at[1] * height];
  const g = x.createRadialGradient(u, v, 0, u, v, size); [[0, .95], [.03, .7], [.1, .3], [.3, .1], [.6, .03], [1, 0]].forEach(([q, a]) => g.addColorStop(q, `rgba(255,249,214,${a})`)); x.fillStyle = g; x.fillRect(u - size, v - size, size * 2, size * 2);
  x.save(); x.translate(u, v); x.scale(1, .014); const s = x.createRadialGradient(0, 0, 0, 0, 0, size * .8); s.addColorStop(0, 'rgba(255,252,232,.5)'); s.addColorStop(1, 'rgba(255,249,214,0)'); x.fillStyle = s; x.fillRect(-size * .8, -size * .8, size * 1.6, size * 1.6); x.restore(); return c;
}

/** A drum lens: a barrel of thick glass with prisms above and below, a brass cage and a lamp, all turning about the lamp. */
export function buildLens(T, small) {
  const root = new T.Group(), turning = new T.Group(), seg = small ? 72 : 160; root.add(turning);
  const glass = new T.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: .015, ior: 1.52, thickness: .55, attenuationColor: new T.Color('#74c9b0'), attenuationDistance: 1.25, dispersion: small ? 0 : 4, specularIntensity: 1, envMapIntensity: 1, side: T.FrontSide });
  const brass = new T.MeshStandardMaterial({ color: '#cfae6c', metalness: 1, roughness: .24, envMapIntensity: 1.15 }), dark = new T.MeshStandardMaterial({ color: '#7d6e4c', metalness: 1, roughness: .42 });
  // brushed brass: fine turning marks from the lathe
  const marks = document.createElement('canvas'); marks.width = 8; marks.height = 256; const m = marks.getContext('2d'); for (let i = 0; i < 256; i++) { const v = 120 + Math.random() * 100 | 0; m.fillStyle = `rgb(${v},${v},${v})`; m.fillRect(0, i, 8, 1); } const tx = new T.CanvasTexture(marks); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(1, 3); brass.roughnessMap = tx; brass.roughness = .3;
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
    turning.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 60, .017, 12), brass));
    for (const y of [.312, -.312]) { const s = new T.Mesh(new T.SphereGeometry(.036, 16, 10), dark); s.position.set(Math.cos(a) * 1.165, y, Math.sin(a) * 1.165); turning.add(s); }
  }
  const lamp = new T.Mesh(new T.SphereGeometry(.1, 32, 24), new T.MeshBasicMaterial({ color: new T.Color('#fff1c2').multiplyScalar(1.5) })); lamp.scale.y = 1.5; root.add(lamp);
  const post = new T.Mesh(new T.CylinderGeometry(.045, .07, 1.35, 24), dark); post.position.y = -.88; root.add(post);
  const glow = (stops, w, h, o = 1) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, transparent: true, opacity: o, depthWrite: false, depthTest: false })); s.scale.set(w, h, 1); root.add(s); return s; };
  const halo = glow([[0, 'rgba(255,246,214,.9)'], [.07, 'rgba(255,240,190,.3)'], [.25, 'rgba(255,236,190,.08)'], [1, 'rgba(255,236,190,0)']], 6.4, 6.4), streak = glow([[0, 'rgba(255,248,226,.8)'], [.4, 'rgba(255,240,205,.15)'], [1, 'rgba(255,240,205,0)']], 9, .09, .8);
  // the beam: two soft blades that swing with the lens and flare when they cross the eye
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'), im = x.createImageData(512, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 512; i++) { const u = i / 511, v = (j - 63.5) / 63.5, w = .16 + u * .72, a = Math.exp(-Math.pow(v / w * 1.9, 2)) * Math.pow(1 - u, 1.7) * Math.min(1, u * 14) * (1 - Math.pow(Math.abs(v), 6)); const k = (j * 512 + i) * 4; im.data.set([255, 246, 214, a * 120], k); } x.putImageData(im, 0, 0);
  const bt = new T.CanvasTexture(c), beams = [0, Math.PI].map(a => { const g = new T.PlaneGeometry(9, 2.6); g.translate(5.4, 0, 0); const b = new T.Mesh(g, new T.MeshBasicMaterial({ map: bt, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); b.userData.a = a; root.add(b); return b; });
  return { object: root, update({ time, turn }) {
    turning.rotation.y = time * .22; const a = time * .22 + .4; const yaw = root.parent.rotation.y;
    beams.forEach(b => { const w = a + b.userData.a, world = w + yaw, toward = Math.sin(-world); b.rotation.set(0, w, 0); b.material.opacity = .25 + .75 * Math.pow(Math.abs(Math.cos(world)), .8); b.visible = true; b.userData.f = Math.max(0, toward); });
    const flash = Math.pow(Math.max(...beams.map(b => b.userData.f)), 26), flicker = 1 + Math.sin(time * 13) * .012 + Math.sin(time * 7.3) * .016;
    halo.scale.setScalar((5.6 + flash * 6) * flicker); halo.material.opacity = Math.min(1, .72 + flash * .5); streak.scale.x = 6 + flash * 12; streak.material.opacity = .45 + flash * .5;
  } };
}
