// The live lump: a ball of clay with springs. Pull it, poke it, squash it: some of it springs back and some of it stays.
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const CLAY = {            // colour, shadow, light: the shadow is always a warmer, richer colour and never grey
  coral: ['#fb3f49', '#d3143f', '#ff6a63'], custard: ['#ffc21a', '#f28a00', '#ffe573'], moss: ['#34ad4e', '#07664a', '#9fe052'],
  puddle: ['#5bb9ff', '#2e77e2', '#b9e9ff'], milk: ['#fff0ea', '#f49fb0', '#ffffff'], pink: ['#ff86a0', '#e8406f', '#ffc0c4'], ink: ['#2a0812', '#1a0208', '#5a2432'] };

const VERT = `attribute vec3 dir; attribute float cav; varying vec3 vN, vD, vP; varying float vC;
void main(){ vN = normalize(normalMatrix * normal); vD = dir; vC = cav; vec4 w = modelViewMatrix * vec4(position, 1.); vP = position; gl_Position = projectionMatrix * w; }`;
const FRAG = `precision highp float; varying vec3 vN, vD, vP; varying float vC;
uniform vec3 c, d, h, ground; uniform vec4 prints[8]; uniform float low, grain, body, rim;
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y), mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 n = normalize(vN); float ridge = 0.;
  if (body > .5) for (int i = 0; i < 8; i++) { vec4 p = prints[i]; if (p.w <= 0.) continue;       // a thumbprint: bent rings that fade at the edge
    vec3 q = vD - p.xyz; float r = length(q * vec3(1., .72, 1.)); float e = smoothstep(.17, .07, r) * p.w;
    ridge += sin((r + .012 * sin(q.x * 38. + p.x * 9.)) * 330.) * e; }
  n = normalize(n + vec3(ridge * .16, ridge * .18, 0.) + (vec3(ns(vD * 7.), ns(vD * 7. + 9.), 0.) - vec3(.5, .5, 0.)) * .07 * body);
  float w = dot(n, normalize(vec3(-.5, .72, .5))) * .5 + .5, edge = 1. - max(n.z, 0.);
  vec3 col = mix(d, c, smoothstep(.15, .8, w)); col = mix(col, h, smoothstep(.58, 1., w) * .7);
  col = mix(col, vec3(1., .88, .46), min(1., pow(edge, 1.75) * smoothstep(-.05, .62, -n.x * .85 + n.y * .38) * 1.25) * rim);   // the warm edge, upper left
  col = mix(col, vec3(.46, .78, 1.), min(1., pow(edge, 1.75) * smoothstep(-.02, .55, n.x) * 1.2) * rim);                      // the cool edge, right
  col = mix(col, ground, smoothstep(.2, 1., -n.y) * .22);
  col = mix(col, d, clamp(vC * 5., 0., .55)); col *= 1. - low * smoothstep(-.35, -.95, vP.y) * .16;
  vec3 hv = normalize(vec3(-.5, .72, .5) + vec3(0., 0., 1.)); col += h * pow(max(dot(n, hv), 0.), 9.) * .13;
  col += (hash(floor(vec3(gl_FragCoord.xy, 1.))) - .5) * grain + (ns(vD * 95.) - .5) * grain * 1.1 + ridge * .04;
  gl_FragColor = vec4(col, 1.);
}`;
const EYE = `precision highp float; varying vec3 vP; uniform vec2 gaze; uniform float lid, pupil;
void main(){ vec2 p = vP.xy; if (p.y > lid) discard; float r = length(p); vec3 col = mix(vec3(1.), vec3(1., .80, .82), smoothstep(.45, 1., r) * .75 + smoothstep(.2, -1., p.y) * .12);
  col = mix(col, vec3(1., .74, .76), smoothstep(.22, 0., lid - p.y) * .55);
  vec2 g = p - gaze; float k = smoothstep(pupil + .035, pupil - .035, length(g)); col = mix(col, vec3(.13, .03, .07), k);
  col = mix(col, vec3(1.), smoothstep(.13, .08, length(g - vec2(-.15, .17))) * k); gl_FragColor = vec4(col, 1.); }`;

const v3 = (x, y, z) => new T.Vector3(x, y, z), rgb = s => { const n = parseInt(s.slice(1), 16); return v3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
class Spring { constructor(v = 0, k = 170, c = 13) { this.v = this.to = v; this.s = 0; this.k = k; this.c = c; } step(t) { this.s += ((this.to - this.v) * this.k - this.s * this.c) * t; this.v += this.s * t; return this.v; } get busy() { return Math.abs(this.s) + Math.abs(this.to - this.v) > .003; } }

export default function createLump({ calm = false, small = false, onTouch = () => {}, onSound = () => {} } = {}) {
  const canvas = document.createElement('canvas'); canvas.className = 'lump3d'; canvas.setAttribute('aria-hidden', 'true');
  let gl; try { gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); } catch { return null; }
  gl.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.OrthographicCamera(-1.75, 1.75, 1.75, -1.75, -20, 20), all = new T.Group(), body = new T.Group(); scene.add(all); all.add(body);
  cam.position.set(0, .28, 3); cam.lookAt(0, .16, 0);
  const ground = { value: rgb('#ff86a0') }, prints = Array.from({ length: 8 }, () => new T.Vector4()), mats = [];
  const clay = (name, isBody) => { const [c, d, h] = CLAY[name].map(rgb); const m = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { c: { value: c }, d: { value: d }, h: { value: h }, ground, prints: { value: prints }, low: { value: isBody ? 1 : 0 }, grain: { value: .026 }, body: { value: isBody ? 1 : 0 }, rim: { value: 1 } } }); mats.push(m); return m; };
  const dress = g => { const n = g.attributes.position.count; g.setAttribute('dir', g.attributes.position.clone()); g.setAttribute('cav', new T.BufferAttribute(new Float32Array(n), 1)); return g; };
  const skin = clay('coral', true), limb = clay('coral'); limb.uniforms.c = skin.uniforms.c; limb.uniforms.d = skin.uniforms.d; limb.uniforms.h = skin.uniforms.h;

  // ---- the clay itself
  let geo = new T.IcosahedronGeometry(1, small ? 22 : 30); geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); geo = mergeVertices(geo, 1e-4);
  const N = geo.attributes.position.count, pos = geo.attributes.position.array, dir = new Float32Array(pos), base = new Float32Array(N * 3), kept = new Float32Array(N * 3), cav = new Float32Array(N), tmp = new Float32Array(N * 3), rest = new Float32Array(N * 3), idx = geo.index.array;
  geo.setAttribute('dir', new T.BufferAttribute(dir, 3)); geo.setAttribute('cav', new T.BufferAttribute(cav, 1));
  const near = Array.from({ length: N }, () => new Set()); for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]]; near[a].add(b).add(c); near[b].add(a).add(c); near[c].add(a).add(b); }
  const start = new Uint32Array(N + 1), list = []; near.forEach((s, i) => { start[i] = list.length; list.push(...s); }); start[N] = list.length;
  for (let i = 0; i < N; i++) { let [x, y, z] = [dir[i * 3], dir[i * 3 + 1], dir[i * 3 + 2]]; const p = 2.22, r = 1 / Math.pow(Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p, 1 / p) * (1 + .022 * Math.sin(x * 3.1 + 1) * Math.cos(y * 2.7) + .016 * Math.sin(z * 4 + x * 2));
    x *= r * 1.16; y *= r * .92; z *= r * 1.0; if (y < -.5) y = -.5 - .28 * (1 - Math.exp((y + .5) / .28)); const taper = 1 - .10 * Math.max(0, y); base[i * 3] = x * taper; base[i * 3 + 1] = y; base[i * 3 + 2] = z * taper; }
  const mesh = new T.Mesh(geo, skin); mesh.frustumCulled = false; body.add(mesh);
  const nearest = (x, y, z) => { const l = Math.hypot(x, y, z); let b = 0, m = -9; for (let i = 0; i < N; i++) { const q = (dir[i * 3] * x + dir[i * 3 + 1] * y + dir[i * 3 + 2] * z) / l; if (q > m) { m = q; b = i; } } return b; };
  const at = i => v3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), nor = i => { const n = geo.attributes.normal.array; return v3(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]); };

  // ---- the face, which rides on the surface
  const face = new T.Group(); body.add(face); const dark = new T.MeshBasicMaterial({ color: new T.Color().setRGB(.16, .03, .07, T.LinearSRGBColorSpace) }), pale = clay('milk');
  dark.toneMapped = false; const inkM = new T.ShaderMaterial({ vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(.165,.03,.07,1.);}' });
  const eyeGeo = new T.SphereGeometry(1, 40, 28), lineGeo = new T.CapsuleGeometry(.075, 2.25, 6, 12); lineGeo.rotateZ(Math.PI / 2);
  const makeEye = (x, y, size) => { const g = new T.Group(), m = new T.ShaderMaterial({ uniforms: { gaze: { value: new T.Vector2(.4, -.1) }, lid: { value: .1 }, pupil: { value: .46 } }, vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: EYE });
    const e = new T.Mesh(eyeGeo, m); e.scale.set(1, 1, .42); const l = new T.Mesh(lineGeo, inkM); l.position.z = .42; g.add(e, l); g.userData = { i: nearest(x, y, Math.sqrt(1 - x * x - y * y)), size, m, l }; face.add(g); return g; };
  const EYES = { two: [[-.42, .40, .17], [.42, .40, .17]], one: [[0, .48, .25]], three: [[-.47, .32, .13], [0, .50, .15], [.47, .32, .13]] }; let eyes = [];
  const bent = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - (p.getX(i) ** 2 + p.getY(i) ** 2) * .5); p.needsUpdate = true; return g; };
  const line = (f, r = .02) => { const pts = Array.from({ length: 21 }, (_, i) => { const t = i / 10 - 1; return v3(t * .12, f(t), 0); }), g = new T.Group(), c = new T.CatmullRomCurve3(pts); g.add(new T.Mesh(bent(new T.TubeGeometry(c, 40, r, 10)), inkM)); for (const p of [pts[0], pts[20]]) { const s = new T.Mesh(new T.SphereGeometry(r, 10, 8), inkM); s.position.copy(p); s.position.z -= p.x ** 2 * .5; g.add(s); } return g; };
  const mouth = new T.Group(), small_ = { sulk: line(t => .055 * (1 - t * t) - .03), flat: line(() => 0), tooth: line(t => .02 * (1 - t * t)) }; face.add(mouth); mouth.userData.i = nearest(0, .20, 1);
  { const g = dress(new T.CapsuleGeometry(.032, .03, 6, 14)); const t = new T.Mesh(g, pale); t.scale.set(1.1, 1.1, .6); t.position.set(.01, -.045, .012); small_.tooth.add(t); }
  const lines = new T.Group(); Object.values(small_).forEach(m => lines.add(m)); mouth.add(lines);
  const open = new T.Group(); { const s = new T.Shape(); s.moveTo(-.29, .07); s.quadraticCurveTo(0, .02, .29, .07); s.bezierCurveTo(.31, -.22, .15, -.30, 0, -.30); s.bezierCurveTo(-.15, -.30, -.31, -.22, -.29, .07);
    const o = new T.Mesh(bent(new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 4, curveSegments: 26 })), inkM); const t = new T.Mesh(dress(new T.SphereGeometry(.155, 26, 18)), clay('pink')); t.scale.set(1.05, .55, .25); t.position.set(0, -.2, .02); open.add(o, t); } mouth.add(open);

  // ---- arms, legs and whatever is on top
  const arm = () => { const m = new T.Mesh(dress(new T.CapsuleGeometry(1, 1, 14, 22)), limb); all.add(m); body.add(m); return m; }, arms = [arm(), arm()], armS = new Spring(0, 90, 11);
  const legs = [-1, 1].map(s => { const m = new T.Mesh(dress(new T.SphereGeometry(1, 26, 18)), limb); m.scale.set(.25, .2, .24); m.userData.s = s; all.add(m); return m; });
  const put = (m, a, b, r) => { const q = b.clone().sub(a), l = q.length() || .001; m.position.copy(a).addScaledVector(q, .5); m.quaternion.setFromUnitVectors(v3(0, 1, 0), q.normalize()); m.scale.set(r, l / 3 + r * .2, r); };
  const tops = {}, top = new T.Group(); body.add(top); const ball = (mat, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new T.Mesh(dress(new T.SphereGeometry(r, 26, 18)), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
  const pink = clay('pink'), sun = clay('custard'), leaf = clay('moss'), own = clay('coral'); own.uniforms.c = skin.uniforms.c; own.uniforms.d = skin.uniforms.d; own.uniforms.h = skin.uniforms.h;
  { const f = tops.flower = new T.Group(); const st = new T.Mesh(dress(new T.CylinderGeometry(.035, .04, .3, 14, 1)), leaf); st.position.y = .12; f.add(st); const h = new T.Group(); h.position.set(0, .4, .03); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; h.add(ball(pink, .115, Math.sin(a) * .155, Math.cos(a) * .155, 0, 1, 1, .6)); } h.add(ball(sun, .105, 0, 0, .06, 1, 1, .7)); f.add(h); f.userData.spin = h; f.add(ball(leaf, .1, -.12, .1, .02, 1.25, .5, .5), ball(leaf, .1, .12, .1, .02, 1.25, .5, .5)); }
  { const f = tops.bobble = new T.Group(); f.add(ball(pink, .2, 0, .14, 0)); }
  { const f = tops.curl = new T.Group(), pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 7.4, r = .23 * (1 - i / 40 * .78); pts.push(v3(Math.sin(a) * r - .02, .24 - Math.cos(a) * r, i / 40 * .05)); } f.add(new T.Mesh(dress(new T.TubeGeometry(new T.CatmullRomCurve3([v3(-.12, -.06, 0), ...pts]), 90, .085, 16)), own)); const e = pts[40]; f.add(ball(own, .085, e.x, e.y, e.z)); }
  { const f = tops.leaves = new T.Group(); const st = new T.Mesh(dress(new T.CylinderGeometry(.028, .036, .22, 12)), leaf); st.position.y = .08; f.add(st); const a = ball(leaf, .17, .17, .26, .02, 1.25, .62, .35), b = ball(leaf, .13, -.13, .21, .02, 1.2, .6, .35); a.rotation.z = .5; b.rotation.z = -.55; f.add(a, b); }
  Object.values(tops).forEach(t => { t.visible = false; top.add(t); }); const topI = nearest(0, 1, .12);

  // ---- state
  const armSkin = clay('coral'); for (const k of 'cdh') armSkin.uniforms[k] = skin.uniforms[k]; armSkin.uniforms.rim.value = .4; arms.forEach(a => { a.material = armSkin; });
  const st = { colour: 'coral', eyes: 'two', mouth: 'sulk', top: 'none' }, squash = new Spring(1, 210, 11), lean = new Spring(0, 120, 9), turn = new Spring(0, 60, 11), mood = new Spring(0, 80, 12), wake = new Spring(0, 130, 11), topS = new Spring(0, 160, 7), topG = new Spring(0, 200, 13);
  const colourNow = CLAY.coral.map(rgb), colourTo = CLAY.coral.map(rgb); let hop = 0, hopV = 0, dirty = true, stage = null, running = false, raf = 0, last = 0, blink = 2, lidB = 0, phase = 0, speed = 0, cheer = 0, smoothing = 0, clock = 0, cost = 8, seen = true, legOn = new Spring(0, 120, 12);
  const gaze = { x: .42, y: -.06, tx: .42, ty: -.06, hold: 0 }, pulls = [];
  const wakeUp = () => { if (!running && seen && !document.hidden) { running = true; last = 0; raf = requestAnimationFrame(tick); } dirty = true; };

  function shape(t) {
    const sq = squash.v, wide = 1 / Math.sqrt(Math.max(.35, sq)), breathe = calm ? 0 : Math.sin(clock * 1.7) * .008;
    for (let i = 0; i < N * 3; i++) tmp[i] = base[i] + kept[i];
    for (const p of pulls) { const { v, ids, ws } = p; for (let k = 0; k < ids.length; k++) { const i = ids[k] * 3, w = ws[k]; tmp[i] += v.x * w; tmp[i + 1] += v.y * w; tmp[i + 2] += v.z * w; } }
    for (let i = 0; i < N; i++) { const j = i * 3, y = tmp[j + 1] + .78, x = tmp[j] * (wide + breathe) + lean.v * y * y * .35; pos[j] = x; pos[j + 1] = Math.max(-.79, y * (sq - breathe) - .78); pos[j + 2] = tmp[j + 2] * wide; }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); const n = geo.attributes.normal.array;
    for (let i = 0; i < N; i++) { let x = 0, y = 0, z = 0; const a = start[i], b = start[i + 1]; for (let k = a; k < b; k++) { const j = list[k] * 3; x += pos[j]; y += pos[j + 1]; z += pos[j + 2]; } const m = 1 / (b - a), j = i * 3; cav[i] += (Math.max(0, ((x * m - pos[j]) * n[j] + (y * m - pos[j + 1]) * n[j + 1] + (z * m - pos[j + 2]) * n[j + 2])) * (small ? 14 : 24) - cav[i]) * .5; }
    geo.attributes.cav.needsUpdate = true;
  }
  function dressUp(t) {
    const m = Math.min(1, Math.max(0, mood.v)), wk = Math.max(0, wake.v), Q = new T.Quaternion(), Z = v3(0, 0, 1);
    for (const e of eyes) { const { i, size, m: mat, l } = e.userData, n = nor(i).lerp(Z, .45).normalize(); e.position.copy(at(i)).addScaledVector(n, -size * .02); Q.setFromUnitVectors(Z, n); e.quaternion.copy(Q);
      const s = size * wk * (1 + m * .22); e.scale.set(s, s, s); const lid = -1.02 + (1.02 + .14 + m * 1.1) * (1 - lidB); mat.uniforms.lid.value = lid; mat.uniforms.gaze.value.set(gaze.x * (1 - m * .35), gaze.y); mat.uniforms.pupil.value = .46 + m * .02;
      l.visible = lid < .96; l.position.y = Math.max(-.62, Math.min(lid, .98)); l.position.z = .43; l.scale.x = lid > .5 ? Math.max(.2, 1.25 - lid) : 1; }
    const mi = mouth.userData.i, mn = nor(mi).lerp(Z, .4).normalize(); mouth.position.copy(at(mi)).addScaledVector(mn, .012); mouth.quaternion.setFromUnitVectors(Z, mn); const o = Math.max(0, (m - .35) / .65); open.visible = o > .02; open.scale.set(.5 + o * .5, o, 1); lines.visible = o < .25; lines.scale.setScalar(1.25 * wk * (1 - o * 2)); Object.entries(small_).forEach(([k, g]) => g.visible = k === st.mouth);
    const a = Math.max(0, armS.v), up = m, sway = calm ? 0 : Math.sin(clock * 9) * .10 * up; const AB = [[v3(-.80, -.36, .60), v3(.38, -.40, 1.02), v3(-.98, -.02, .35), v3(-1.36, .66 + sway, .35)], [v3(.72, -.02, .78), v3(-.62, -.46, 1.04), v3(.98, -.02, .35), v3(1.36, .66 - sway, .35)]];
    arms.forEach((mm, k) => { const [s0, h0, s1, h1] = AB[k], sh = s0.clone().lerp(s1, up), hd = h0.clone().lerp(h1, up); for (const q of [sh, hd]) { q.y = (q.y + .78) * squash.v - .78; q.x = q.x / Math.sqrt(Math.max(.35, squash.v)) + lean.v * .2; } const bi = mm.userData.i ??= nearest(k ? .6 : -.6, -.25, .8), push = at(bi).sub(v3(base[bi * 3], base[bi * 3 + 1], base[bi * 3 + 2])).multiplyScalar(.8); sh.add(push); hd.add(push); mm.visible = a > .03; put(mm, sh, sh.clone().lerp(hd, Math.min(1, a)), .235 * Math.min(1.1, a)); });
    const lg = Math.max(0, legOn.v); legs.forEach(l => { const s = l.userData.s, ph = phase + (s > 0 ? Math.PI : 0), mv = Math.min(1, Math.abs(speed) * 1.4); l.visible = lg > .03; l.position.set(s * .46 + Math.sin(ph) * .16 * mv * Math.sign(speed || 1), -.665 + Math.max(0, Math.cos(ph)) * .14 * mv + (1 - lg) * .2, .12 + s * .02); l.scale.set(.25 * lg, .2 * lg, .24); });
    top.position.copy(at(topI)); const tn = nor(topI); Q.setFromUnitVectors(v3(0, 1, 0), tn.lerp(v3(0, 1, 0), .35).normalize()); top.quaternion.copy(Q); top.rotateZ(topS.v * .5 - lean.v * .3); const g = Math.max(0, topG.v); top.scale.setScalar(g); tops.flower.userData.spin.rotation.z = topS.v * .8 + clock * .12 * (calm ? 0 : 1);
  }
  function commit(p) { const keep = p.keep; for (let k = 0; k < p.ids.length; k++) { const i = p.ids[k] * 3, w = p.ws[k] * keep; kept[i] += p.v.x * w; kept[i + 1] += p.v.y * w; kept[i + 2] += p.v.z * w; } p.v.multiplyScalar(1 - keep);
    const a = new Float32Array(kept); for (let r = 0; r < 4; r++) { a.set(kept); for (const id of p.ids) for (let c = 0; c < 3; c++) { let s = 0; for (let k = start[id]; k < start[id + 1]; k++) s += a[list[k] * 3 + c]; kept[id * 3 + c] = a[id * 3 + c] * .45 + s / (start[id + 1] - start[id]) * .55; } }
    for (let i = 0; i < N; i++) { const j = i * 3, l = Math.hypot(kept[j], kept[j + 1], kept[j + 2]); if (l > .62) { const q = .62 / l; kept[j] *= q; kept[j + 1] *= q; kept[j + 2] *= q; } } }

  function step(t) {
    clock += t; [squash, lean, turn, mood, wake, topS, topG, armS, legOn].forEach(s => s.step(t)); topS.to = -lean.v * .8 - lean.s * .12;
    for (let c = 0; c < 3; c++) colourNow[c].lerp(colourTo[c], 1 - Math.exp(-t * 7)); [skin.uniforms.c, skin.uniforms.d, skin.uniforms.h].forEach((u, c) => u.value.copy(colourNow[c]));
    if (hop > 0 || hopV > 0) { hopV -= 9.5 * t; hop += hopV * t; if (hop <= 0) { hop = 0; const hit = Math.min(3.6, -hopV); hopV = 0; squash.s -= hit * 1.5; topS.s += hit; onSound('land', hit); } }
    for (let i = pulls.length; i--;) { const p = pulls[i]; if (p.held) { p.age += t; if (!p.moved) p.to.copy(p.n).multiplyScalar(-(.10 + Math.min(.24, p.age * .34))); p.v.lerp(p.to, 1 - Math.exp(-t * 20)); } else { p.s.addScaledVector(p.v, -230 * t).multiplyScalar(Math.exp(-t * 9)); p.v.addScaledVector(p.s, t); if (p.v.length() + p.s.length() * .05 < .004) pulls.splice(i, 1); } }
    if (smoothing > 0) { const k = Math.exp(-t * 6); for (let i = 0; i < N * 3; i++) kept[i] *= k; smoothing -= t; prints.forEach(p => p.w *= k); }
    if (cheer > 0 && (cheer -= t) <= 0) { mood.to = 0; armS.to = 1; onSound('huff'); }
    blink -= t; if (blink < 0) { blink = 2.2 + Math.random() * 3.6; } lidB = calm || wake.to < .5 ? (st.asleep ? 1 : 0) : st.asleep ? Math.min(1, lidB + t * 3) : blink < .16 ? 1 - Math.abs(blink - .08) / .08 : Math.max(0, lidB - t * 12);
    gaze.hold -= t; if (gaze.hold < 0 && !calm) { gaze.hold = 1.6 + Math.random() * 3; if (!gaze.led) { gaze.tx = Math.random() < .7 ? .42 : -.42; gaze.ty = -.1 + Math.random() * .12; } } gaze.x += (gaze.tx - gaze.x) * Math.min(1, t * 14); gaze.y += (gaze.ty - gaze.y) * Math.min(1, t * 14);
    phase += Math.abs(speed) * t * 11; speed *= Math.exp(-t * 5); const bob = Math.abs(Math.sin(phase)) * Math.min(1, Math.abs(speed) * 1.4) * .09; all.position.y = hop + bob; all.rotation.z = -Math.sin(phase) * .05 * Math.min(1, Math.abs(speed)); body.rotation.y = turn.v; body.position.y = 0;
  }
  const busy = () => [squash, lean, turn, mood, wake, topS, topG, armS, legOn].some(s => s.busy) || pulls.length || hop > 0 || smoothing > 0 || cheer > 0 || Math.abs(speed) > .01 || colourNow[0].distanceTo(colourTo[0]) > .004 || (st.asleep && lidB < 1);
  function draw() { shape(); dressUp(); gl.render(scene, cam); if (stage?.shade) { const s = stage.shade.style, h = 1 / (1 + hop * 1.3); s.transform = `translateX(-50%) scale(${(h * (1 + (1 - squash.v) * .7)).toFixed(3)},${h.toFixed(3)})`; s.opacity = (h * .95).toFixed(2); } }
  let idle = 0;
  function tick(now) {
    raf = 0; if (!running) return; if (document.hidden || !seen || !stage) { running = false; return; }
    const b = busy(); if (!b && !dirty) { if (calm) { running = false; return; } if (now - idle < Math.max(33, cost * 3)) { raf = requestAnimationFrame(tick); return; } }   // at rest it only breathes
    idle = now; let t = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; const t0 = performance.now(); if (calm) { for (let i = 0; i < 40 && (busy() || !i); i++) step(.03); } else for (let k = Math.ceil(t / .0125), i = 0; i < k; i++) step(t / k);
    dirty = false; draw(); cost += (performance.now() - t0 - cost) * .1; if (cost > 26 && gl.getPixelRatio() > 1) gl.setPixelRatio(1);
    if (cost > 34) setTimeout(() => { if (running && !raf) raf = requestAnimationFrame(tick); }, Math.min(120, cost)); else raf = requestAnimationFrame(tick);
  }

  // ---- hands
  const ray = new T.Raycaster(), cast = (x, y) => { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), cam); all.updateMatrixWorld(true); geo.computeBoundingSphere(); return ray.intersectObject(mesh)[0]; };
  const perPx = () => 3.5 / canvas.getBoundingClientRect().width, held = new Map(); let printAt = 0, stroke = 0, lx = 0;
  function reach(p, radius) { p.ids = []; p.ws = []; for (let i = 0; i < N; i++) { const j = i * 3, q = (rest[j] - p.at.x) ** 2 + (rest[j + 1] - p.at.y) ** 2 + (rest[j + 2] - p.at.z) ** 2, w = Math.exp(-q / (radius * radius)); if (w > .002) { p.ids.push(i); p.ws.push(w); } } }
  function grab(p0, n0, radius) { for (let i = 0; i < N * 3; i++) rest[i] = base[i] + kept[i]; const p = { at: p0, v: v3(0, 0, 0), s: v3(0, 0, 0), to: v3(0, 0, 0), n: n0, held: true, moved: false, age: 0, keep: .4 }; reach(p, radius); pulls.push(p); return p; }
  function down(e) { const h = cast(e.clientX, e.clientY); if (!h) return false; const n = h.face.normal.clone(), un = h.point.clone(); mesh.worldToLocal(un); un.y = (un.y + .78) / squash.v - .78; const p = grab(un, n, .27); p.x = e.clientX; p.y = e.clientY; held.set(e.pointerId, p); const d = v3(dir[h.face.a * 3], dir[h.face.a * 3 + 1], dir[h.face.a * 3 + 2]); prints[printAt++ % 8].set(d.x, d.y, d.z, 1); squash.s -= .5; onSound('press'); onTouch('press'); wakeUp(); return true; }
  function move(e) { const p = held.get(e.pointerId); look(e.clientX, e.clientY); if (!p) return; const k = perPx(), dx = (e.clientX - p.x) * k, dy = -(e.clientY - p.y) * k; if (!p.moved && Math.hypot(dx, dy) > .07) { p.moved = true; reach(p, .5); prints[(printAt - 1) % 8].w = .0; onTouch('pull'); } if (p.moved) { const l = Math.hypot(dx, dy), g = l ? 1.15 * (1 - Math.exp(-l / 1.15)) / l : 0; const q = v3(dx * g, dy * g, .08).applyAxisAngle(v3(0, 1, 0), -turn.v); p.to.copy(q); lean.to = Math.max(-.35, Math.min(.35, dx * .22)); } wakeUp(); }
  function up(e) { const p = held.get(e.pointerId); if (!p) return; held.delete(e.pointerId); p.held = false; const pull = p.v.length(); p.keep = p.moved ? .34 : .62; commit(p); lean.to = 0; squash.s += p.moved ? pull * 2 : .9; topS.s += pull * 4; onSound(p.moved ? 'twang' : 'pop', pull); onTouch(p.moved ? 'let go' : 'poke', pull); wakeUp(); }
  function look(x, y) { const r = canvas.getBoundingClientRect(), dx = (x - r.left - r.width / 2) / r.width, dy = (y - r.top - r.height * .45) / r.height; gaze.led = true; gaze.tx = Math.max(-.48, Math.min(.48, dx * 1.1)); gaze.ty = Math.max(-.42, Math.min(.2, -dy * .9)); if (!held.size) turn.to = Math.max(-.32, Math.min(.32, dx * .3)); clearTimeout(look.t); look.t = setTimeout(() => { gaze.led = false; turn.to = 0; wakeUp(); }, 2600); if (seen) wakeUp(); }

  const io = new IntersectionObserver(es => { for (const e of es) if (e.target === stage) { seen = e.isIntersecting; if (seen) wakeUp(); } }, { rootMargin: '60px' });
  const size = () => { if (!stage) return; const w = stage.clientWidth || 300; gl.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl.setSize(w, w, false); dirty = true; wakeUp(); }, ro = new ResizeObserver(size);
  const api = {
    canvas, state: st, get stage() { return stage; },
    place(el, { legs: lg = true, calmArms = false } = {}) { if (stage === el) return; if (stage) { io.unobserve(stage); ro.unobserve(stage); } held.clear(); pulls.forEach(p => p.held = false); stage = el; el.append(canvas); el.shade ??= el.querySelector('.shade'); io.observe(el); ro.observe(el); seen = true; legOn.to = lg ? 1 : 0; const r = el.getBoundingClientRect(); seen = r.bottom > -60 && r.top < innerHeight + 60; size(); },
    set(o) { Object.assign(st, o); if (o.colour) { CLAY[o.colour].map(rgb).forEach((c, i) => colourTo[i].copy(c)); squash.s -= 1.6; } if (o.eyes) { eyes.forEach(e => face.remove(e)); eyes = EYES[o.eyes].map(e => makeEye(...e)); wake.v = Math.min(wake.v, .25); squash.s += .8; } if (o.mouth) { squash.s += .6; } if (o.top) { Object.entries(tops).forEach(([k, g]) => g.visible = k === o.top); topG.v = 0; topG.to = o.top === 'none' ? 0 : 1; topS.s += 3; squash.s -= 1; } wakeUp(); },
    ground(hex) { ground.value = rgb(hex); wakeUp(); }, wake(on = true) { wake.to = on ? 1 : 0; armS.to = on ? 1 : 0; wakeUp(); }, sleep(on = true) { st.asleep = on; wakeUp(); },
    cheer(s = 3) { cheer = s; mood.to = 1; wakeUp(); }, get happy() { return mood.to > .5; }, jump(v = 3) { if (hop > .02) return; squash.s += v * .9; hopV = v; hop = .001; wakeUp(); }, squash(v) { squash.s -= v; wakeUp(); },
    walk(v) { speed = Math.max(-1.6, Math.min(1.6, v)); turn.to = Math.max(-.62, Math.min(.62, v * .8)); clearTimeout(look.t); look.t = setTimeout(() => { turn.to = 0; wakeUp(); }, 500); lean.s += v * .12; wakeUp(); }, smooth() { smoothing = 1; squash.s += 2; onSound('twang', .5); wakeUp(); },
    down, move, up, look, poke(x = 0, y = 0) { const i = nearest(x, y, Math.sqrt(Math.max(.05, 1 - x * x - y * y))), p = grab(v3(tmp[i * 3], tmp[i * 3 + 1], tmp[i * 3 + 2]), nor(i), .27); p.v.copy(p.n).multiplyScalar(-.36); p.held = false; p.keep = .6; commit(p); prints[printAt++ % 8].set(dir[i * 3], dir[i * 3 + 1], dir[i * 3 + 2], 1); squash.s -= 1.4; wakeUp(); },
    picture(px = 480) { const w = gl.getSize(new T.Vector2()), r = gl.getPixelRatio(); gl.setPixelRatio(1); gl.setSize(px, px, false); draw(); const u = canvas.toDataURL('image/png'); gl.setPixelRatio(r); gl.setSize(w.x, w.y, false); draw(); return u; },
    settle() { for (let i = 0; i < 160; i++) step(.0125); draw(); }, stats: () => ({ N, cost, running })
  };
  api.set({ eyes: 'two' }); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); document.documentElement.classList.add('no-gl'); });
  return api;
}
