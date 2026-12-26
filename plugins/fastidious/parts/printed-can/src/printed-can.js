/* printed-can: a drinks can in real 3D. Printed aluminium, a lid that opens, and cold drops that bend the label and can be wiped away.
   Part of the Fastidious parts library, MIT. Bundled with three.js to dist/printed-can.js; see PART.md. */
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, LatheGeometry, CylinderGeometry, CircleGeometry, ExtrudeGeometry, SphereGeometry, PlaneGeometry, BoxGeometry, Shape, Path, Vector2, Vector3, SplineCurve, MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial,
  PMREMGenerator, TextureLoader, CanvasTexture, DirectionalLight, Color, BackSide, DoubleSide, RepeatWrapping, ClampToEdgeWrapping, SRGBColorSpace, NeutralToneMapping, Raycaster, LinearMipmapLinearFilter } from 'three';

const LABEL_H = 4.19;   // the label's height when it is wrapped once round a can one unit in radius

export const SET = { ground: '#efe3dc', sky: '#dbe8f0', floor: '#d9b8a8', key: '#ffffff', fill: '#fff3dc', line: '#2a1a20', left: '#b9d3e2', right: '#f0cf9a' };   // tokens: tint these with the page's own colours
function room(k) {   // what the metal has to reflect: a bright pastel set, two tall windows, and something dark to give the edges their line
  const s = new Scene(), box = (c, glow, w, h, x, y, z) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(glow), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new Mesh(new SphereGeometry(30, 32, 16), new MeshBasicMaterial({ color: new Color(k.ground).multiplyScalar(.62), side: BackSide })));
  box(k.sky, 1.5, 60, 26, 0, 22, 0); box(k.floor, .75, 60, 26, 0, -14, 0);
  box(k.key, 9, 3.2, 17, -12, 4, 8); box(k.fill, 5, 1.6, 15, 13, 3, 5); box(k.key, 3.4, 7, 5, 1, 13, 7);
  box(k.line, .22, 2.4, 20, -7.5, 0, 11.5); box(k.line, .22, 3.4, 20, 9.5, 0, 10); box(k.right, 1.3, 8, 9, 10, -3, -10); box(k.left, 1.3, 8, 9, -11, -3, -9);
  return s;
}
const lathe = (pts, n = 128) => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), n);
const smooth = (pts, n) => new SplineCurve(pts.map(([r, y]) => new Vector2(r, y))).getSpacedPoints(n).map(p => [p.x, p.y]);

export function cans(canvas, { dew: drops, set = {}, dpr = Math.min(devicePixelRatio || 1, 2), keep = false } = {}) {
  set = { ...SET, ...set };
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: keep }); gl.setPixelRatio(dpr); gl.autoClear = false;
  gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.24; gl.outputColorSpace = SRGBColorSpace;
  const scene = new Scene(), cam = new PerspectiveCamera(20, 1, 1, 60), pm = new PMREMGenerator(gl); scene.environment = pm.fromScene(room(set), .012).texture; pm.dispose();
  const sun = new DirectionalLight('#fff6e8', 1.5); sun.position.set(-5, 7, 8); scene.add(sun);
  const load = new TextureLoader(), aniso = gl.capabilities.getMaxAnisotropy(), labels = {};
  const tex = (url, colour) => new Promise((ok, no) => load.load(url, t => { t.wrapS = RepeatWrapping; t.wrapT = colour ? ClampToEdgeWrapping : RepeatWrapping; if (colour) t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; t.minFilter = LinearMipmapLinearFilter; gl.initTexture(t); ok(t); }, undefined, no));
  const label = id => labels[id] ||= tex(id, true); let dew;
  const metal = new MeshStandardMaterial({ color: '#dfe3e8', metalness: 1, roughness: .2 }), brushed = new MeshStandardMaterial({ color: '#cfd5dc', metalness: 1, roughness: .27 }), dark = new MeshStandardMaterial({ color: set.line, metalness: .2, roughness: .5 });

  /* the walls: up from the foot, over the shoulder, to the neck; the label follows the length of the metal */
  const wall = [[.8, -2.49], ...smooth([[.8, -2.49], [.875, -2.4], [.955, -2.27], [1, -2.08]], 12), [1, -1], [1, 0], [1, 1], ...smooth([[1, 1.82], [.992, 1.92], [.955, 2.04], [.89, 2.17], [.852, 2.25], [.846, 2.31]], 18)];
  const body = lathe(wall, 160); { let l = [0]; for (let i = 1; i < wall.length; i++) l.push(l[i-1] + Math.hypot(wall[i][0] - wall[i-1][0], wall[i][1] - wall[i-1][1])); const uv = body.attributes.uv, off = (l.at(-1) - LABEL_H) / 2 + .05; for (let i = 0; i < uv.count; i++) uv.setY(i, (l[i % wall.length] - off) / LABEL_H); }
  const foot = lathe([...smooth([[0, -2.2], [.4, -2.24], [.66, -2.4], [.7, -2.5]], 14), ...smooth([[.7, -2.5], [.75, -2.53], [.8, -2.49]], 6)]);
  const rim = lathe(smooth([[.846, 2.31], [.872, 2.325], [.9, 2.36], [.902, 2.41], [.88, 2.445], [.85, 2.43], [.835, 2.38], [.822, 2.29], [.79, 2.25], [.758, 2.27], [.742, 2.315]], 44));
  const panel = lathe([[.742, 2.315], [.715, 2.326], [.7, 2.318], [.69, 2.304], [.66, 2.3], [.645, 2.312], [.63, 2.314], [.3, 2.314], [0, 2.314]]);
  const mouth = new CircleGeometry(1, 48); mouth.rotateX(-Math.PI / 2);
  const oval = (w, h, r) => { const s = new Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); return s; };
  const ring = oval(.2, .33, .17), hole = new Path(); hole.absellipse(0, -.13, .11, .12, 0, Math.PI * 2, true); ring.holes.push(hole);
  const tabG = new ExtrudeGeometry(ring, { depth: .012, bevelEnabled: true, bevelSize: .02, bevelThickness: .016, bevelSegments: 4, curveSegments: 20 }); tabG.rotateX(-Math.PI / 2); tabG.translate(0, 0, -.2);

  function printed(state) {
    const m = new MeshPhysicalMaterial({ metalness: .1, roughness: .36, clearcoat: .7, clearcoatRoughness: .1, envMapIntensity: 1.22 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, state.uniforms); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvDew = uv;').replace('#include <common>', '#include <common>\nvarying vec2 vDew;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vDew; uniform sampler2D dewMap, wipeMap, nextMap; uniform float cold, turn; vec3 dw; float wet, bead;`)
        .replace('#include <map_fragment>', `dw = texture2D(dewMap, vDew * vec2(1., .985)).rgb; float wiped = texture2D(wipeMap, vDew).r; wet = cold * (1. - wiped) * smoothstep(-.12, .02, vDew.y) * smoothstep(1.1, .98, vDew.y); bead = dw.b * wet;
vec2 bend = (dw.rg - .5) * bead * vec2(.024, .036); vec3 art = mix(texture2D(map, vMapUv - bend).rgb, texture2D(nextMap, vMapUv - bend).rgb, smoothstep(turn - .02, turn + .02, 1. - vDew.y * .98 - .01 + .02 * sin(vDew.x * 44.)) );
if (turn >= 1.) art = texture2D(map, vMapUv - bend).rgb; diffuseColor.rgb *= mix(art, vec3(1.), .05 * wet * (1. - bead)); diffuseColor.rgb *= 1. - .42 * bead * (dw.g - .5) * 2.;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor + .1 * wet, .05, bead);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - .85 * bead;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 upV = normalize((viewMatrix * vec4(axis, 0.)).xyz), tanV = normalize(cross(upV, normal)), bitV = cross(normal, tanV); vec2 dn = (dw.rg * 2. - 1.) * bead; vec3 beadN = normalize(normal + tanV * dn.x * 1.1 + bitV * dn.y * 1.1); normal = beadN;`)
        .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\nclearcoatNormal = beadN;').replace('uniform float cold, turn;', 'uniform float cold, turn; uniform vec3 axis;');
    };
    return m;
  }

  function can() {
    const wipe = document.createElement('canvas'); wipe.width = 512; wipe.height = 344; const w2 = wipe.getContext('2d'); w2.fillStyle = '#000'; w2.fillRect(0, 0, 512, 344); const wt = new CanvasTexture(wipe); wt.wrapS = RepeatWrapping;
    const state = { uniforms: { dewMap: { value: dew }, wipeMap: { value: wt }, nextMap: { value: null }, cold: { value: 1 }, turn: { value: 1 }, axis: { value: new Vector3(0, 1, 0) } } };
    const g = new Group(), spin = new Group(), skin = printed(state), shell = new Mesh(body, skin); spin.add(shell, new Mesh(foot, metal), new Mesh(rim, metal), new Mesh(panel, brushed)); g.add(spin); shell.rotation.y = Math.PI;
    const hole = new Mesh(mouth, dark); hole.scale.set(.27, 1, .29); hole.position.set(0, 2.316, .38); const lip = new Mesh(mouth, brushed); const flap = new Group(); flap.position.set(0, 2.319, .12); lip.scale.set(.262, 1, .282); lip.position.z = .26; flap.add(lip);
    const tab = new Group(); tab.position.set(0, 2.335, .02); const t = new Mesh(tabG, metal); t.rotation.y = 0; tab.add(t); const rivet = new Mesh(new CylinderGeometry(.055, .06, .05, 24), metal); rivet.position.set(0, 2.345, .02); spin.add(hole, flap, tab, rivet);
    let now, wiped = 0; const ray = new Raycaster(); let lastUv;
    return Object.assign(g, {
      spin, state, x: 0, y: 0, h: 100, rx: .16, ry: 0, rz: 0, open: 0, zoom: 1,
      async wear(id, quick) { const next = await label(id); if (now === id) return; now = id; if (!skin.map || quick) { skin.map = next; state.uniforms.nextMap.value = next; state.uniforms.turn.value = 1; skin.needsUpdate = true; } else { if (state.uniforms.turn.value < 1) skin.map = state.uniforms.nextMap.value; state.uniforms.nextMap.value = next; state.uniforms.turn.value = 0; this.turning = true; } },
      step(dt) {
        const u = state.uniforms; if (this.turning) { u.turn.value = Math.min(1, u.turn.value + dt * 1.7); if (u.turn.value >= 1) { skin.map = u.nextMap.value; this.turning = false; } }
        const o = this.open; tab.rotation.x = (o < .5 ? o * 2 * 1.25 : 1.25 - (o - .5) * 2 * .95); flap.rotation.x = Math.max(0, Math.min(1, (o - .22) / .35)) * 1.35;
        if (wiped > 0) { wiped -= dt; if ((this.fog = (this.fog || 0) + dt) > .12) { this.fog = 0; w2.fillStyle = 'rgba(0,0,0,.022)'; w2.fillRect(0, 0, 512, 344); wt.needsUpdate = true; } }
        spin.rotation.y = this.ry; g.rotation.set(this.rx, 0, this.rz); u.axis.value.set(0, 1, 0).applyEuler(g.rotation);
      },
      /* a finger drawn over the cold: nx, ny run from -1 to 1 across this can's own view */
      wipe(nx, ny, size = 26) { place(this); ray.setFromCamera(new Vector2(nx, ny), cam); g.updateMatrixWorld(true); const hit = ray.intersectObject(shell)[0]; if (!hit) { lastUv = null; return false; } const x = hit.uv.x * 512, y = (1 - hit.uv.y) * 344; w2.strokeStyle = w2.fillStyle = 'rgba(255,255,255,.5)'; w2.lineCap = 'round'; w2.lineWidth = size; w2.filter = 'blur(3px)'; w2.beginPath(); if (lastUv && Math.abs(lastUv[0] - x) < 120) w2.moveTo(...lastUv); else w2.moveTo(x, y); w2.lineTo(x + .1, y); w2.stroke(); w2.filter = 'none'; lastUv = [x, y]; wt.needsUpdate = true; wiped = 26; return true; },
      lift() { lastUv = null; },
    });
  }
  function place() { cam.position.set(0, 0, 17); cam.lookAt(0, 0, 0); cam.aspect = 1; cam.updateProjectionMatrix(); }
  const SPAN = 2 * 17 * Math.tan(Math.PI / 18), VIEW = SPAN / 5;   // how much taller the view is than the can
  let W = 0, H = 0;
  return {
    VIEW, gl, can, label, ready: tex(drops).then(t => { dew = t; }),
    size(w, h) { if (w === W && h === H) return; W = w; H = h; gl.setSize(w, h, false); },
    /* every can is drawn in its own square of the page, x and y its centre, h its height, in CSS pixels */
    draw(list) { gl.setScissorTest(false); gl.setViewport(0, 0, W, H); gl.clear(); gl.setScissorTest(true); place();
      for (const c of list) { const s = c.h * VIEW * c.zoom; if (c.y + s / 2 < 0 || c.y - s / 2 > H || c.x + s / 2 < 0 || c.x - s / 2 > W) continue; scene.add(c); gl.setViewport(c.x - s / 2, H - c.y - s / 2, s, s); gl.setScissor(c.x - s / 2, H - c.y - s / 2, s, s); gl.clearDepth(); gl.render(scene, cam); scene.remove(c); } },
  };
}

/* Puts a can in the page. `host` is a box holding a picture of the can, which stays until the 3D is ready and whenever it is not possible.
   Drag to turn, move a fingertip or pointer over it to wipe the cold away, press to open. Arrow keys and Enter do the same. */
export async function mountPrintedCan(host, { label, dew, set, cold = 1, tilt = .16, height = .8, swing = .42, onOpen } = {}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), still = host.querySelector('img'), canvas = document.createElement('canvas'); let world;
  Object.assign(canvas.style, { position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, transition: 'opacity .5s', touchAction: 'pan-y', cursor: 'grab' });
  try { world = cans(canvas, { dew, set, dpr: 1 }); await world.ready; } catch { canvas.remove(); return null; }   // no WebGL, or a file is missing: the picture stays
  const c = world.can(); await c.wear(label, true); c.state.uniforms.cold.value = cold; c.rx = tilt;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.tabIndex = 0; host.setAttribute('role', 'button'); host.setAttribute('aria-pressed', 'false'); if (!host.hasAttribute('aria-label')) host.setAttribute('aria-label', 'Open the can');
  host.append(canvas); if (still) still.style.transition = 'opacity .5s';
  let held = false, moved = 0, lx = 0, vy = 0, goal = 0, near = true, dirty = true, was = 0, id = 0, D = Math.min(devicePixelRatio || 1, 2), slow = 0, gone = false;
  const wake = () => { dirty = true; if (!id && near && !gone) { was = performance.now(); id = requestAnimationFrame(frame); } };
  const open = v => { goal = v ? 1 : 0; host.setAttribute('aria-pressed', !!v); if (calm.matches) c.open = goal; wake(); onOpen?.(!!v); };
  function frame(now) {
    id = 0; const dt = Math.min(.05, (now - was) / 1000); slow = slow * .95 + (now - was) * .05; was = now; if (slow > 34 && D > 1) { D = Math.max(1, D * .8); slow = 16; }
    if (!held) { vy *= Math.exp(-dt * 1.6); if (!calm.matches) { c.ry += vy * dt; if (Math.abs(vy) < .5) c.ry += (Math.round(c.ry / 6.2832) * 6.2832 + Math.sin(now / 1500) * swing - c.ry) * Math.min(1, dt * 1.2); } }   // it settles facing front and sways there const d = goal - c.open; c.open += Math.sign(d) * Math.min(Math.abs(d), dt * 1.9);
    const w = host.clientWidth * D, h = host.clientHeight * D; world.size(w, h); c.x = w / 2; c.y = h / 2; c.h = h * height; c.step(dt); world.draw([c]);
    if (canvas.style.opacity !== '1') { canvas.style.opacity = 1; if (still) still.style.opacity = 0; }
    dirty = false; if (near && !gone && (!calm.matches || held || c.turning || Math.abs(goal - c.open) > .001)) id = requestAnimationFrame(frame);
  }
  const at = e => { const r = host.getBoundingClientRect(), s = r.height * height * world.VIEW; return [(e.clientX - r.left - r.width / 2) / s * 2, -(e.clientY - r.top - r.height / 2) / s * 2]; };
  const on = (t, k, f) => { t.addEventListener(k, f); return () => t.removeEventListener(k, f); };
  const offs = [
    on(canvas, 'pointerdown', e => { held = true; moved = 0; lx = e.clientX; vy = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; wake(); }),
    on(canvas, 'pointermove', e => { if (held) { const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx); c.ry += dx * 4.6 / host.clientWidth; vy = vy * .6 + dx * 90 / host.clientWidth; } else c.wipe(...at(e)); wake(); }),
    on(canvas, 'pointerup', () => { held = false; canvas.style.cursor = 'grab'; if (moved < 6) open(!goal); wake(); }),
    on(canvas, 'pointercancel', () => { held = false; wake(); }), on(canvas, 'pointerleave', () => c.lift()),
    on(host, 'keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { c.ry += e.key === 'ArrowLeft' ? -.35 : .35; wake(); e.preventDefault(); } if (e.key === 'Enter' || e.key === ' ') { open(!goal); e.preventDefault(); } }),
    on(canvas, 'webglcontextlost', () => { gone = true; canvas.style.opacity = 0; if (still) still.style.opacity = 1; }), on(window, 'resize', wake),
  ];
  const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) wake(); else { cancelAnimationFrame(id); id = 0; } }, { rootMargin: '10%' }); io.observe(host); wake();
  return { can: c, open, wear: url => c.wear(url, calm.matches).then(wake), cold: v => { c.state.uniforms.cold.value = v; wake(); },
    destroy() { io.disconnect(); cancelAnimationFrame(id); offs.forEach(f => f()); world.gl.dispose(); canvas.remove(); if (still) still.style.opacity = ''; } };
}
