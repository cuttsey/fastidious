/*
  scene-stage.js: parallax worlds, scroll-scrubbed video, 3D objects and shaders on one canvas, on one scroll clock.
  Part of Fastidious. MIT licence. Needs three (0.180 or later) by bare specifier.

  A page is a list of chapters. A chapter is a stack of layers, drawn back to front, so any mix is possible: a glass
  object that refracts a parallax landscape, a film seen through a word, a model standing in a film. Chapters change
  through a shader transition. Native scrolling is never intercepted.

    import { mountStage, depth, film, object, shade } from './scene-stage.js';
    const stage = mountStage({
      canvas, track: document.querySelector('main'),
      chapters: [
        { id: 'coast', at: 0, len: .4, layers: [depth({ planes, camera }), object({ build, poses, refract: true })],
          out: { type: 'lens', len: .3, origin: [.5, .5] } },
        { id: 'sea', at: .4, len: .6, layers: [film({ src: 'sea.mp4', through: { text: 'SEA' } })] },
      ],
      grain: .03, exposure: 1,           // light: false draws at full quality even without a graphics card, for pictures and films
    });

  Leave out at and len, and each chapter lasts as long as its own section, the element with data-chapter="<id>".
  Otherwise they are fractions of the track's scroll range. out.len is the last fraction of the chapter.
  out.type: 'lens' a drop of glass opens · 'tide' a waterline rises, bending what is under it · 'ink' it soaks through
            'rush' the camera flies through · 'fade'.
  Every layer option that can move is a number, or a list of [t, value] stops eased between.

  The HTML carries all copy, and a still picture per chapter. <html> gets `stage-live` when drawing works and
  `stage-static` when it cannot. Elements with data-chapter="<id>" get `is-active` and --t (0 to 1).
  Reduced motion: each chapter holds its `still` moment (default .5) and changes by a fade.
*/
import * as THREE from 'three';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, k) => a + (b - a) * k;

/** A number, an array of numbers, or stops [[t, value], ...]: returns the value at t. Exported for tests. */
export function along(v, t) {
  if (!Array.isArray(v) || !Array.isArray(v[0])) return v;
  if (t <= v[0][0]) return v[0][1];
  for (let i = 1; i < v.length; i++) if (t <= v[i][0]) {
    const [a, x] = v[i - 1], [b, y] = v[i], k = smooth((t - a) / (b - a || 1));
    return Array.isArray(x) ? x.map((n, j) => lerp(n, y[j], k)) : lerp(x, y, k);
  }
  return v[v.length - 1][1];
}

/** Which chapter plays at progress p, how far through it is, and the change into the next. Exported for tests. */
export function locate(chapters, p) {
  let i = 0; chapters.forEach((c, k) => { if (p >= c.at) i = k; });
  const c = chapters[i], t = clamp((p - c.at) / c.len), next = i + 1 < chapters.length ? i + 1 : -1;
  const len = c.out ? c.out.len ?? .25 : 0;
  return { i, t, next, change: next > 0 && len ? clamp((t - (1 - len)) / len) : 0 };
}

const loader = new THREE.TextureLoader();
function picture(src, renderer) {
  const isDrawn = src instanceof HTMLCanvasElement || src instanceof HTMLImageElement;
  const done = isDrawn ? Promise.resolve(new THREE.CanvasTexture(src)) : loader.loadAsync(src);
  return done.then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; });
}
const FULL = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function quad(material) {
  const scene = new THREE.Scene(), mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false; scene.add(mesh);
  return { scene, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), material };
}
const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vnoise(p);p=p*2.03+7.1;a*=.5;}return v;}`;

/* ---------- layers ---------- */

/** A parallax world: pictures standing at real distances, seen by a camera that moves.
 *  planes: [{ src, z, y, x, pin, width, cover, sway, opacity, depthMap, relief, water, breeze, pulse }]  z is metres from the start point (negative is away);
 *  cover: grow to fill a tall phone screen; use it on every full photograph. water: height of the horizon in the picture (0 to 1): the sea below it moves, larger as it comes nearer. breeze: how far
 *  the top of a plant bends (.01 is a light wind). pulse: seconds between the sweeps of a lamp.
 *  width is in screen widths at that distance. depthMap with relief gives one photograph depth of its own.
 *  camera: { fov, x, y, z, look }  each a number or stops.  pointer: how far the visitor's own movement shifts the view.
 *  keep: how far across the pictures (0 to 1) the thing that must stay on a narrow phone screen stands. */
export function depth({ planes, camera = {}, pointer = .35, haze = null, keep = .5 }) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(camera.fov || 35, 1, .05, 400), items = [];
  let aspect = 1;
  const place = () => items.forEach(({ mesh, p, ratio }) => {
    const d = Math.abs(p.z), h = 2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), wide = Math.max(h * aspect, h * 1.1);
    let w = wide * (p.width || 1.25);
    // cover: a wide picture grows until it fills a tall screen above and below its pin
    if (p.cover) { const [a, b] = p.pin || [.5, .5]; w = Math.max(w, h * ratio * 1.08 * Math.max((1 - b) / (1 - a), b / a)); }
    mesh.scale.set(w, w / ratio, 1);
    // pin: [a, b] holds the point `a` up the picture at height `b` on the screen, whatever the window's shape: horizons stay level
    mesh.position.set((p.x || 0) * wide + (.5 - keep) * w * clamp(1.15 - aspect), p.pin ? (p.pin[1] - .5) * h + (.5 - p.pin[0]) * w / ratio : (p.y || 0) * h, p.z); mesh.userData.at = mesh.position.clone();
  });
  return {
    async init({ renderer }) {
      await Promise.all(planes.map(async (p, n) => {
        const map = await picture(p.src, renderer), bump = p.depthMap ? await picture(p.depthMap, renderer) : null;
        const material = new THREE.ShaderMaterial({
          transparent: true, depthWrite: false,
          uniforms: { map: { value: map }, bump: { value: bump }, relief: { value: p.relief ?? .04 }, time: { value: n * 3.7 }, eye: { value: new THREE.Vector2() }, opacity: { value: 1 },
            haze: { value: new THREE.Color(haze ? haze.colour : 0) }, amount: { value: haze ? clamp((Math.abs(p.z) - (haze.near || 0)) / ((haze.far || 100) - (haze.near || 0))) * (haze.max ?? .8) : 0 } },
          vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `${p.water ? NOISE : ''}uniform sampler2D map,bump;uniform float relief,opacity,amount,time;uniform vec2 eye;uniform vec3 haze;varying vec2 vUv;void main(){vec2 q=vUv;
            ${bump ? 'for(int i=0;i<6;i++){float d=texture2D(bump,q).r-.5;q=vUv+eye*d*relief;}' : ''}
            ${p.breeze ? `float up=q.y*q.y;q.x+=up*${(+p.breeze).toFixed(4)}*(sin(time*.9+q.x*5.)+.45*sin(time*2.3+q.x*17.)+.2*sin(time*5.1+q.x*41.));` : ''}
            ${p.water ? `float down=max(0.,${(+p.water).toFixed(4)}-q.y),near=down/${(+p.water).toFixed(4)};vec2 w=vec2(q.x*9./(.12+near),log(.02+near)*7.);
            float swell=vnoise(w*vec2(.5,1.)+vec2(time*.12,time*.55))-.5,chop=vnoise(w*vec2(3.1,3.4)+vec2(-time*.5,time*1.1))-.5;
            q+=smoothstep(0.,.06,near)*(.12+near)*vec2(swell*.006+chop*.0022,swell*.011+chop*.0035);` : ''}
            vec4 c=texture2D(map,q);
            ${p.water ? 'float glint=vnoise(w*vec2(9.,11.)+vec2(time*.9,-time*1.7));c.rgb*=1.+smoothstep(0.,.05,near)*(swell*.10+smoothstep(.80,.97,glint)*.38*(1.-near*.6));' : ''}
            gl_FragColor=vec4(mix(c.rgb,haze,amount),c.a*opacity);}`,
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material); mesh.renderOrder = p.z; scene.add(mesh);
        items.push({ mesh, p, n, ratio: map.image.width / map.image.height });
      }));
      place();
    },
    resize(w, h) { aspect = w / h; cam.aspect = aspect; cam.updateProjectionMatrix(); place(); },
    update({ t, time, eye, still }) {
      const look = along(camera.look ?? [0, 0], t), s = still ? 0 : pointer;
      cam.position.set((along(camera.x ?? 0, t)) + eye.x * s, (along(camera.y ?? 0, t)) + eye.y * s * .5, along(camera.z ?? 0, t));
      cam.rotation.set(look[1] - eye.y * s * .012, look[0] + eye.x * s * .012, 0);
      for (const { mesh, p, n } of items) {
        mesh.material.uniforms.eye.value.set(eye.x, eye.y); mesh.material.uniforms.opacity.value = along(p.opacity ?? 1, t) * (p.pulse ? (still ? .7 : .35 + .65 * Math.pow(.5 + .5 * Math.sin(time / p.pulse * 6.2832), 5)) : 1); mesh.material.uniforms.time.value = still ? n * 3.7 : time + n * 3.7;
        mesh.position.x = mesh.userData.at.x + (p.drift ? ((time * p.drift + mesh.scale.x) % (mesh.scale.x * 2)) - mesh.scale.x : 0);
        mesh.rotation.z = p.sway && !still ? Math.sin(time * .6 + n * 1.7) * p.sway : 0;
        mesh.visible = p.z < cam.position.z - .06;                       // the camera can fly past things
      }
    },
    render(r) { r.render(scene, cam); }, scene, camera: cam,
  };
}

/** The point in a drawn word with the most room round it, near the middle: where to fly in without clipping a letter. */
function widest(c) {
  const w = 480, h = Math.max(2, Math.round(w * c.height / c.width)), s = document.createElement('canvas'); s.width = w; s.height = h; const x = s.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, room = new Float32Array(w * h); let best = 0, at = [.5, .5];
  for (let j = 1; j < h; j++) for (let i = 1; i < w; i++) if (d[(j * w + i) * 4] > 128) {        // side of the largest square ending here
    const k = j * w + i, r = room[k] = 1 + Math.min(room[k - 1], room[k - w], room[k - w - 1]), px = i - r / 2, py = j - r / 2, score = r * (1 - .35 * Math.abs(px / w - .5));
    if (score > best) { best = score; at = [px / w, 1 - py / h]; }
  }
  return at;
}

/** Film driven by scrolling. src must be encoded with every frame a key frame: render-engineer/scripts/make_scrub.sh.
 *  range: the part of the chapter in which the film runs. through: see the film through a word or a picture's shape, and
 *  fly into it: { text, font, weight, src, zoom, colour, at: [from, to], origin: [x, y] }; without origin it finds the widest stroke itself. focus: point kept when cropped. */
export function film({ src, poster, range = [0, 1], through = null, focus = [.5, .5], live = 0 }) {
  let video, material, view, want = 0, length = 0, primed = false, W = 1, H = 1;
  const drawWord = () => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.min(4096, Math.round(W * 2)); c.height = Math.round(c.width * H / W);
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let size = c.height * (through.size || .8); const set = () => { x.font = `${through.weight || 900} ${size}px ${through.font || 'sans-serif'}`; if (through.stretch) x.fontStretch = through.stretch; };
    set(); const w = x.measureText(through.text).width, room = c.width * (through.fill || .9); if (w > room) { size *= room / w; set(); }
    const m = x.measureText(through.text); x.fillText(through.text, c.width / 2, c.height / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    if (!through.origin) material.uniforms.origin.value.set(...widest(c));
    return new THREE.CanvasTexture(c);
  };
  return {
    async init({ renderer, onDraw }) {
      material = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, vertexShader: FULL,
        uniforms: { map: { value: null }, size: { value: new THREE.Vector2(16, 9) }, res: { value: new THREE.Vector2(1, 1) }, focus: { value: new THREE.Vector2(focus[0], 1 - focus[1]) },
          mask: { value: null }, masked: { value: through ? 1 : 0 }, zoom: { value: 1 }, origin: { value: new THREE.Vector2(...(through?.origin || [.5, .5])) }, ready: { value: 0 },
          wall: { value: new THREE.Color(through?.colour || '#000') }, wallOn: { value: through?.colour ? 1 : 0 }, encoded: { value: 0 } },
        fragmentShader: `uniform sampler2D map,mask;uniform vec2 size,res,focus,origin;uniform float masked,zoom,ready,wallOn,encoded;uniform vec3 wall;
          vec3 linear(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}varying vec2 vUv;
          void main(){float s=res.x/res.y,v=size.x/size.y;vec2 k=s>v?vec2(1.,v/s):vec2(s/v,1.);vec2 q=(vUv-.5)*k+.5+(focus-.5)*(1.-k);
          // the picture itself pushes in a little as the opening grows, so the two do not feel glued together
          if(masked>.5)q=(q-.5)*(1.-.14*(1.-1./zoom))+.5;
          vec4 c=vec4(texture2D(map,q).rgb,ready);if(encoded>.5)c.rgb=linear(c.rgb);   // three leaves video undecoded in custom shaders
          if(masked>.5){vec2 o=(vUv-origin)/zoom+origin;float m=texture2D(mask,o).r;float e=clamp(fwidth(m)*1.2,.02,.5);m=smoothstep(.5-e,.5+e,m);
            // the cut edge has thickness: a line of light where the wall ends
            float rim=texture2D(mask,o+vec2(-.0016,.0022)/sqrt(zoom)).r;float lip=m*(1.-smoothstep(.3,.7,rim));c.rgb*=1.-lip*.55;
            c=wallOn>.5?vec4(mix(wall,c.rgb,m),1.):vec4(c.rgb,c.a*m);}
          gl_FragColor=c;}` });
      view = quad(material);
      if (through) {
        if (through.src) material.uniforms.mask.value = await picture(through.src, renderer);
        else if (document.fonts) await document.fonts.load(`${through.weight || 900} 40px ${through.font || 'sans-serif'}`, through.text).catch(() => {});
      }
      const show = (tex, w, h) => { tex.colorSpace = THREE.SRGBColorSpace; material.uniforms.map.value = tex; material.uniforms.size.value.set(w, h); material.uniforms.ready.value = 1; material.uniforms.encoded.value = tex.isVideoTexture ? 1 : 0; onDraw(); };
      if (poster) await picture(poster, renderer).then(t => show(t, t.image.width, t.image.height));
      // Fetching the whole file first makes every frame seekable on any host, and keeps scrubbing off the network
      const load = fetch(src).then(r => { if (!r.ok) throw new Error(`${src}: ${r.status}`); return r.blob(); }).then(b => new Promise((ok, no) => {
        video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: URL.createObjectURL(b) });
        video.onerror = () => no(new Error(`${src} cannot be played`));
        video.onloadeddata = () => { length = video.duration; const t = new THREE.VideoTexture(video); t.generateMipmaps = false; show(t, video.videoWidth, video.videoHeight); video.onseeked = () => { t.needsUpdate = true; onDraw(); }; ok(); };
      }));
      load.catch(e => console.warn('scene-stage:', e.message));
      if (!poster) await load.catch(() => {});
    },
    resize(w, h) { W = w; H = h; material.uniforms.res.value.set(w, h); if (through?.text) { material.uniforms.mask.value?.dispose(); material.uniforms.mask.value = drawWord(); } },
    update({ t, time }) {
      if (through) { const [a, b] = through.at || [.1, .7], k = clamp((t - a) / (b - a)); material.uniforms.zoom.value = Math.exp(Math.log(through.zoom || 60) * k * k * (1.6 - .6 * k)); }
      if (!video) return;
      if (!primed) { primed = true; video.play().then(() => video.pause()).catch(() => {}); }   // phones draw nothing until played once
      want = clamp((t - range[0]) / (range[1] - range[0])) * Math.max(0, length - .05); if (live) want = (want + time * live) % Math.max(.1, length - .05);
      if (!video.seeking && Math.abs(video.currentTime - want) > .012) video.currentTime = want;
    },
    settled: () => !video || (!video.seeking && Math.abs(video.currentTime - want) < .04),
    render(r) { r.render(view.scene, view.camera); }, dispose() { if (video) URL.revokeObjectURL(video.src); },
  };
}

/** A real object with real light. build(THREE) returns an Object3D, or { object, update }; or give model: 'thing.glb'.
 *  poses: { x, y, z, turn, tilt, roll, size } each a number or stops. lights: softboxes painted into the reflections,
 *  [{ at: [x, y, z], size: [w, h], colour, power }]. refract: glass in this layer bends the layers behind it.
 *  around: a landscape photograph for the object to stand in, so its metal and glass reflect the real scene; glow is its strength.
 *  drag: people can turn it and let it spin on. shadow: a contact shadow this far below. */
export function object({ build, model, poses = {}, lights, camera = {}, refract = false, drag = true, shadow = null, key = null, around = null, glow = 1 }) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(camera.fov || 30, 1, .1, 100), rig = new THREE.Group(), hold = new THREE.Group();
  cam.position.set(0, 0, camera.distance || 8); rig.add(hold); scene.add(rig);
  let extra, spin = 0, turn = 0, tilt = 0, narrow = 1, blob;
  return {
    refract, drag,
    async init({ renderer }) {
      const room = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); room.background = new THREE.Color(camera.ambient ?? '#0b0d12');
      for (const l of lights || [{ at: [-4, 5, 4], size: [4, 4], power: 14 }, { at: [6, 1, 2], size: [1, 7], power: 9 }, { at: [0, -5, 3], size: [8, 1], power: 2 }]) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(...l.size), new THREE.MeshBasicMaterial({ color: new THREE.Color(l.colour || '#ffffff').multiplyScalar(l.power || 5), side: THREE.DoubleSide }));
        m.position.set(...l.at); m.lookAt(0, 0, 0); room.add(m);
      }
      if (around) {
        const map = await picture(around, renderer); map.wrapS = THREE.MirroredRepeatWrapping; map.repeat.set(2, 1);
        room.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, color: new THREE.Color(glow, glow, glow) })));
      }
      scene.environment = pm.fromScene(room, .015).texture; pm.dispose();
      if (key) { const d = new THREE.DirectionalLight(key.colour || '#fff', key.power || 2); d.position.set(...key.at); scene.add(d); }
      if (model) {
        const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'), g = await new GLTFLoader().loadAsync(model);
        const box = new THREE.Box3().setFromObject(g.scene), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
        g.scene.position.sub(c); const fit = new THREE.Group(); fit.add(g.scene); fit.scale.setScalar(2 / Math.max(s.x, s.y, s.z)); hold.add(fit);
        if (g.animations.length) { const mix = new THREE.AnimationMixer(g.scene), a = mix.clipAction(g.animations[0]); a.play(); extra = ({ t }) => mix.setTime(t * g.animations[0].duration * .999); }
      }
      if (build) { const made = await build(THREE); hold.add(made.object || made); extra = made.update || extra; }
      if (shadow != null) {
        const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.4, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
        blob = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); blob.position.y = -shadow; rig.add(blob);
      }
    },
    resize(w, h) { cam.aspect = w / h; cam.updateProjectionMatrix(); narrow = Math.min(1, w / h / .95); },
    push(dx, dy) { spin += dx * .0045; turn += dx * .006; tilt = clamp(tilt + dy * .004, -.7, .7); },
    update({ t, time, dt, eye, held, still, under }) {
      if (!held) { turn += spin * dt * 60 * .5; spin *= Math.exp(-dt * 1.7); tilt *= Math.exp(-dt * 1.1); } else spin *= Math.exp(-dt * 9);
      const P = (n, d) => along(poses[n] ?? d, t), idle = still ? 0 : 1;
      rig.position.set(P('x', 0) * clamp((narrow - .45) / .55), P('y', 0) + Math.sin(time * .7) * .025 * idle, P('z', 0)); rig.scale.setScalar(P('size', 1) * lerp(.62, 1, narrow));
      hold.rotation.set(P('tilt', 0) + tilt + eye.y * -.06 * idle, P('turn', 0) + turn + eye.x * .12 * idle, P('roll', 0));
      if (extra) extra({ t, time, dt, eye, held, turn, THREE });
      scene.background = refract && under ? under : null;
    },
    render(r) { r.render(scene, cam); }, scene, camera: cam, object: hold,
  };
}

/** Any fragment shader as a layer: weather, light, liquid, a texture that breathes. Write `vec4 paint(vec2 uv)`, uv in
 *  screen heights from the centre. You have t, time, eye, res, under (what is behind), hash, vnoise and fbm. */
export function shade({ paint, uniforms = {} }) {
  const u = { t: { value: 0 }, time: { value: 0 }, eye: { value: new THREE.Vector2() }, res: { value: new THREE.Vector2(1, 1) }, under: { value: null }, ...uniforms };
  const view = quad(new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: FULL,
    fragmentShader: `uniform float t,time;uniform vec2 eye,res;uniform sampler2D under;varying vec2 vUv;${NOISE}\n${paint}\nvoid main(){gl_FragColor=paint((vUv-.5)*vec2(res.x/res.y,1.));}` }));
  return { refract: /\bunder\b/.test(paint), replaces: false, init() {}, resize(w, h) { u.res.value.set(w, h); },
    update({ t, time, eye, under }) { u.t.value = t; u.time.value = time; u.eye.value.set(eye.x, eye.y); u.under.value = under; }, render(r) { r.render(view.scene, view.camera); } };
}

/* ---------- the stage ---------- */

const CHANGES = { fade: 0, lens: 1, tide: 2, ink: 3, rush: 4 };
const FINISH = `uniform sampler2D a,b;uniform float k,mode,grain,time,speed,vignette,seen;uniform vec2 res,origin;varying vec2 vUv;${NOISE}
vec3 A(vec2 p){return texture2D(a,p).rgb;} vec3 B(vec2 p){return texture2D(b,p).rgb;}
void main(){vec2 p=vUv,asp=vec2(res.x/res.y,1.);vec3 c;
 // fast scrolling smears the glass a little, more towards the edges
 vec2 fromMid=p-.5;float edge=dot(fromMid,fromMid);vec2 smear=vec2(0.,speed*.012)*(.3+edge*3.);
 if(k<=0.){c=vec3(A(p+smear).r,A(p).g,A(p-smear).b);}
 else if(mode<.5)c=mix(A(p),B(p),smoothstep(0.,1.,k));
 else if(mode<1.5){ // a drop of glass opens: the next world is upside-down small at its rim, true at its heart
  float R=k*k*1.35*length(asp)*.62+k*.05;vec2 d=(p-origin)*asp;float r=length(d),wob=(vnoise(normalize(d+1e-5)*2.2+time*.5)-.5)*.014*sin(k*3.1416);R+=wob;
  float x=r/max(R,1e-4),in1=1.-smoothstep(1.-.004/max(R,.004),1.,x);float bend=pow(x,7.);
  vec2 dir=normalize(d+1e-5)/asp;vec2 q=p-dir*bend*R*1.15;float f=.010*bend;
  vec3 inside=vec3(B(q+dir*f).r,B(q).g,B(q-dir*f).b);inside+=pow(max(0.,x-.86)/.14,3.)*.35*max(0.,dot(normalize(d+1e-5),normalize(vec2(-.6,.8))));
  float halo=exp(-max(0.,r-R)*22.)*(1.-k)*.6;vec3 outside=A(p+dir*halo*.05)*(1.-halo*.55);c=mix(outside,inside,in1);}
 else if(mode<2.5){ // a waterline rises; what is under it bends, and light gathers along the edge
  float y=k*1.24-.12+(fbm(vec2(p.x*3.*asp.x+time*.35,time*.3))-.5)*.13*sin(k*3.1416)+sin(p.x*9.+time*1.6)*.006;float d=y-p.y;float under=smoothstep(-.0015,.0015,d);
  vec2 w=vec2(fbm(p*asp*5.+time*.25)-.5,fbm(p*asp*5.+9.-time*.2)-.5)*(.07*exp(-max(0.,d)*5.)+.012*(1.-k));
  vec3 lower=B(p+w);lower+=vec3(.75,.95,1.)*exp(-abs(d)*110.)*.55;lower+=pow(fbm(vec2(p.x*7.*asp.x+time*.5,p.y*4.-time*.25)),5.)*exp(-max(0.,d)*3.)*2.2*(1.-k);
  vec3 upper=A(vec2(p.x,p.y+exp(-max(0.,-d)*40.)*.02));c=mix(upper,lower,under);}
 else if(mode<3.5){ // it soaks through from the origin, along the fibres
  float n=fbm(p*asp*4.5)*.75+fbm(p*asp*vec2(60.,14.))*.25;float d=length((p-origin)*asp)*.55;float v=k*1.75-d-n*.62;float in1=smoothstep(0.,.012,v);
  float wet=exp(-abs(v)*26.)*(1.-smoothstep(.9,1.,k));c=mix(A(p),B(p),in1)*(1.-wet*.55);}
 else{ // the camera flies through: the old scene streaks past the edges, the new one arrives from the middle
  vec2 d=p-origin;vec3 sa=vec3(0.),sb=vec3(0.);float j=hash(gl_FragCoord.xy+fract(time)*61.);
  for(int i=0;i<12;i++){float s=(float(i)+j)/12.;sa+=A(origin+d/(1.+k*k*5.*(.75+s*.5)));sb+=B(origin+d*(1.+(1.-k)*(1.-k)*1.3*(.6+s*.8)*.55));}
  c=mix(sa,sb,smoothstep(.38,.72,k+(.5-length(d*asp))*.22))/12.;}
 c*=1.-vignette*smoothstep(.18,.75,edge*1.5);
 c+=(hash(gl_FragCoord.xy+fract(time*7.)*113.)-.5)*grain*(.35+.65*sqrt(max(0.,dot(c,vec3(.33)))));
 gl_FragColor=vec4(max(c,0.)*seen,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export function mountStage({ canvas, track = document.documentElement, chapters, ease = 7, grain = .025, vignette = .35, exposure = 1, tone = 'none', maxRatio = 2, light, onFrame }) {
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); if (!renderer.capabilities.isWebGL2) throw 0; }
  catch { root.classList.add('stage-static'); return { live: false, ready: Promise.resolve(), go() {}, turn() {}, destroy() {} }; }
  renderer.toneMapping = { none: THREE.NoToneMapping, film: THREE.ACESFilmicToneMapping, agx: THREE.AgXToneMapping, neutral: THREE.NeutralToneMapping }[tone]; renderer.toneMappingExposure = exposure; renderer.autoClear = false; renderer.setClearColor(0, 1);
  // Without a graphics card the processor draws every pixel, so draw fewer: remote desktops, test machines, old laptops
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info'), soft = light ?? /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');
  if (soft) maxRatio = Math.min(maxRatio, .5);
  const target = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: soft ? 0 : 4 });
  const buffers = [[target(), target()], [target(), target()]];
  const end = quad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: FULL, fragmentShader: FINISH, uniforms: {
    a: { value: null }, b: { value: null }, k: { value: 0 }, mode: { value: 0 }, grain: { value: grain }, time: { value: 0 }, speed: { value: 0 }, vignette: { value: vignette }, seen: { value: 0 },
    res: { value: new THREE.Vector2() }, origin: { value: new THREE.Vector2(.5, .5) } } }));
  const eye = new THREE.Vector2(), aim = new THREE.Vector2(), copies = [...document.querySelectorAll('[data-chapter]')];
  let W = 0, H = 0, ratio = Math.min(devicePixelRatio || 1, maxRatio), p = 0, last = 0, time = 0, raf = 0, dead = false, dirty = true, held = null, slow = 0, frames = 0, seen = 0, onScreen = true, jump = true;

  const progress = () => { const r = track.getBoundingClientRect(), top = track === root ? -scrollY : r.top, h = track === root ? root.scrollHeight : r.height; return clamp(-top / Math.max(1, h - innerHeight)); };
  const each = f => chapters.forEach(c => c.layers.forEach(l => f(l, c)));
  const measured = chapters.every(c => c.at == null);
  function measure() {
    if (!measured) return; const r = track.getBoundingClientRect(), range = Math.max(1, (track === root ? root.scrollHeight : r.height) - innerHeight), top = track === root ? -scrollY : r.top;
    const starts = chapters.map((c, i) => { const e = copies.find(x => x.dataset.chapter === c.id); if (!e) throw new Error(`scene-stage: no element has data-chapter="${c.id}"`); return i ? clamp((e.getBoundingClientRect().top - top) / range) : 0; });
    chapters.forEach((c, i) => { c.at = starts[i]; c.len = Math.max(1e-4, (starts[i + 1] ?? 1) - starts[i]); });
  }
  measure();
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const first = w !== W || Math.abs(h - H) > 90 || !W; if (!first) return;   // ignore a phone's address bar
    W = w; H = h; measure(); renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); buffers.flat().forEach(b => b.setSize(Math.round(w * ratio), Math.round(h * ratio)));
    end.material.uniforms.res.value.set(w * ratio, h * ratio); each(l => l.ok && l.resize(w, h)); dirty = true;
  }
  // Each chapter's layers are fetched when it is next, so the first one is never kept waiting
  function wake(c) {
    if (!c || c.waking) return c && c.waking;
    c.waking = Promise.all(c.layers.map(l => Promise.resolve(l.init({ renderer, onDraw: () => { dirty = true; } })).then(() => { l.ok = true; if (W) l.resize(W, H); }).catch(e => console.warn(`scene-stage: ${c.id}: ${e && e.message || e}`)))).then(() => { c.ready = true; dirty = true; });
    return c.waking;
  }
  function draw(c, t, dt, pair) {
    let at = 0; renderer.setRenderTarget(pair[0]); renderer.clear();
    for (const l of c.layers) {
      if (!l.ok) continue;
      const s = { t, time, dt, eye, held: held && held.layer === l, still: calm.matches, under: null };
      if (l.refract) { s.under = pair[at].texture; at = 1 - at; renderer.setRenderTarget(pair[at]); renderer.clear(); if (!l.object) { blit(s.under); } }
      else { renderer.setRenderTarget(pair[at]); renderer.clearDepth(); }
      l.update(s); l.render(renderer);
    }
    return pair[at].texture;
  }
  const copy = quad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { m: { value: null } }, vertexShader: FULL, fragmentShader: 'uniform sampler2D m;varying vec2 vUv;void main(){gl_FragColor=texture2D(m,vUv);}' }));
  const blit = m => { copy.material.uniforms.m.value = m; renderer.render(copy.scene, copy.camera); };

  function frame(now) {
    raf = 0; if (dead || !onScreen || document.hidden) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016), gap = now - last; last = now; resize();
    const want = progress(), still = calm.matches, before = p;
    p = jump || still ? want : p + (want - p) * (1 - Math.exp(-dt * ease)); if (Math.abs(want - p) < 1e-5) p = want; jump = false;
    if (!still) { time += dt; eye.lerp(aim, 1 - Math.exp(-dt * 4)); }
    const at = locate(chapters, p), c = chapters[at.i], n = chapters[at.next]; wake(c); if (c.ready) { wake(n); if (at.i) wake(chapters[at.i - 1]); }
    // Reduced motion shows stills, so it only draws when something has changed
    const shown = still ? Math.abs(at.change) > 0 || dirty || frame.i !== at.i || seen < 1 : true; frame.i = at.i;
    if (shown && c.ready) {
      dirty = false; const u = end.material.uniforms, change = n && n.ready ? at.change : 0, T = q => still ? (q.still ?? .5) : null;
      u.a.value = draw(c, T(c) ?? at.t, dt, buffers[0]); u.b.value = change > 0 ? draw(n, T(n) ?? 0, dt, buffers[1]) : u.a.value;
      u.k.value = change; u.mode.value = still ? 0 : CHANGES[c.out?.type || 'fade']; u.origin.value.set(...(c.out?.origin || [.5, .5])); if (c.out?.origin) u.origin.value.y = 1 - c.out.origin[1];
      u.time.value = still ? 0 : time; u.speed.value = still ? 0 : lerp(u.speed.value, clamp((p - before) / dt * 2.2, -1, 1), .25); u.grain.value = still ? 0 : grain;
      seen = still ? 1 : Math.min(1, seen + dt * 1.6); u.seen.value = smooth(seen);
      renderer.setRenderTarget(null); renderer.render(end.scene, end.camera); root.classList.add('stage-live');
    }
    copies.forEach(e => { const m = chapters.find(q => q.id === e.dataset.chapter); if (!m) return; const on = m === c; e.classList.toggle('is-active', on); e.style.setProperty('--t', clamp((p - m.at) / m.len).toFixed(4)); });
    if (onFrame) onFrame({ p, chapter: c.id, t: at.t, change: at.change, time });
    // Step the sharpness down on slow devices before anybody feels it
    if (++frames > 40 && gap < 200) { slow = slow * .95 + (gap > 24 ? .05 : 0); const least = soft ? .35 : .75; if (slow > .6 && ratio > least) { ratio = Math.max(least, ratio * .8); slow = 0; frames = 0; W = 0; } }
    ask();
  }
  const ask = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  const abort = new AbortController(), on = (el, ev, f, o) => el.addEventListener(ev, f, { signal: abort.signal, passive: true, ...o });
  const grab = () => { const c = chapters[locate(chapters, p).i]; return [...c.layers].reverse().find(l => l.push && l.drag !== false); };
  on(window, 'pointermove', e => {
    if (e.pointerType !== 'touch') aim.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    if (held) { held.layer.push(e.clientX - held.x, e.clientY - held.y); held.x = e.clientX; held.y = e.clientY; dirty = true; }
  });
  on(canvas, 'pointerdown', e => { const layer = grab(); if (layer) { held = { layer, x: e.clientX, y: e.clientY }; root.classList.add('stage-held'); } });
  for (const ev of ['pointerup', 'pointercancel', 'blur']) on(window, ev, () => { held = null; root.classList.remove('stage-held'); });
  canvas.style.touchAction = 'pan-y';
  on(document, 'visibilitychange', () => { last = performance.now(); ask(); }); on(window, 'resize', ask); on(calm, 'change', () => { dirty = true; });
  on(canvas, 'webglcontextlost', e => { e.preventDefault(); root.classList.remove('stage-live'); root.classList.add('stage-static'); dead = true; }, { passive: false });
  const watch = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; last = performance.now(); ask(); }); watch.observe(canvas);
  p = progress(); const ready = wake(chapters[locate(chapters, p).i]); ask();
  return {
    live: true, ready, chapters, renderer,
    /** Turn the object from a button or the arrow keys: the drag, for people who cannot drag. */
    turn(dx, dy = 0) { const l = grab(); if (l) { for (let i = 0; i < 6; i++) l.push(dx / 6, dy / 6); dirty = true; } },
    /** Go straight to a point, without easing, once everything there is loaded. For links and for pictures in tests. */
    async go(to) { const r = track.getBoundingClientRect(), top = track === root ? 0 : r.top + scrollY, h = track === root ? root.scrollHeight : r.height; scrollTo({ top: top + to * (h - innerHeight), behavior: 'instant' }); jump = true; const a = locate(chapters, to); await wake(chapters[a.i]); if (a.next > 0 && a.change > 0) await wake(chapters[a.next]); jump = true; dirty = true; ask(); },
    settled: () => { const a = locate(chapters, p); return Math.abs(progress() - p) < 1e-3 && [a.i, a.change > 0 ? a.next : a.i].every(i => chapters[i].layers.every(l => !l.settled || l.settled())); },
    destroy() { dead = true; cancelAnimationFrame(raf); abort.abort(); watch.disconnect(); each(l => { l.dispose?.(); l.scene?.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => m.dispose()); }); }); buffers.flat().forEach(b => b.dispose()); renderer.dispose(); root.classList.remove('stage-live', 'stage-held'); },
  };
}
