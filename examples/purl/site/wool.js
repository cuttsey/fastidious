/* The wool. Everything knitted on this page is drawn here, from photographs of real stitches.
   wool.ground  the page itself: one chart, one cell a stitch, painted with a tile of photographed knitting
   wool.wear    a jumper, flat or on a person: a map (see make/knit.py) says which stitch every pixel belongs to
   wool.yarn    a loose length of yarn, for pulling */
(() => {
const CHEV = 1.1, DYE = `
vec3 dye(vec3 c, float l){ float k = pow(clamp(l, 0., 1.), 1.35); vec3 deep = c * c * (1.2 - .2 * c); return mix(deep, c, smoothstep(.12, .72, k)) * mix(.3, 1.02, k) + .035 * smoothstep(.86, 1., l) * (1. - c * .6); }`;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function program(gl, vs, fs) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
}
const pictures = {}; const picture = src => pictures[src] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = no; i.src = src; });
function texture(gl, img, { repeat, near, mip = true } = {}) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  const w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (mip && !near && img) { gl.generateMipmap(gl.TEXTURE_2D); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 4); } return t;
}
/* the stitch map comes as three bytes a pixel: 12 bits of column, 12 of row */
function mapTexture(gl, img) {
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, f = new Float32Array(c.width * c.height * 2);
  for (let i = 0, j = 0; i < d.length; i += 4, j += 2) { f[j] = ((d[i] << 4) | (d[i + 1] >> 4)) / 4095 * 64; f[j + 1] = (((d[i + 1] & 15) << 8) | d[i + 2]) / 4095 * 96; }
  const t = texture(gl, null, { mip: false }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, c.width, c.height, 0, gl.RG, gl.FLOAT, f); return t;
}
const context = (canvas, o) => canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!wool.keep, ...o });

/* ---------- the page ---------- */
async function ground(canvas) {
  const gl = context(canvas, { antialias: false }); if (!gl) throw Error('no webgl');
  const { p, u } = program(gl, `in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`, `
uniform sampler2D tile, chart, next; uniform vec2 size, stitch, hand; uniform float top, dpr, wave, press, end; out vec4 o;${DYE}
void main(){
  vec2 q = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / dpr; q.y += top; vec2 d = q - hand; float r = length(d) / 120., g = exp(-r * r) * press; q -= d * g * .22;
  float U = q.x / stitch.x, V = q.y / stitch.y + ${CHEV} * abs(fract(U) - .5) - .3; ivec2 c = ivec2(floor(U), floor(V)), n = textureSize(chart, 0); c = clamp(c, ivec2(0), n - 1);
  float order = float(c.y) + (c.y % 2 == 0 ? float(c.x) : float(n.x - c.x)) / float(n.x);
  if (order > end) { float s = smoothstep(0., 1.6, order - end); o = vec4(0., 0., 0., .34 * (1. - s)); return; }
  vec3 k = (order < wave ? texelFetch(next, c, 0) : texelFetch(chart, c, 0)).rgb; float l = texture(tile, vec2(U / 12., V / 16.)).r;
  float hot = exp(-abs(order - wave) * 1.4); l = min(1.02, pow(l, .78) * 1.13 * (1. + .1 * g) + hot * .12);
  float fold = .97 + .03 * sin(q.x * .0052 + sin(q.y * .0041) * 1.7) * sin(q.y * .0063 + 1.);
  o = vec4(dye(k, l * fold), 1.);
}`);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); for (const n in u) u[n] = gl.getUniformLocation(p, n); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.useProgram(p);
  gl.activeTexture(gl.TEXTURE0); const tile = texture(gl, await picture('media/knit.webp'), { repeat: true }); let now = texture(gl, null, { near: true }), then = texture(gl, null, { near: true }), dims = '';
  gl.uniform1i(u.tile, 0); gl.uniform1i(u.chart, 1); gl.uniform1i(u.next, 2);
  const put = (t, c) => { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
  const g = { wave: -9, end: 1e6, press: 0, hand: [0, 0], dirty: true, stitch: [15, 10],
    chart(c, knit) { const d = c.width + 'x' + c.height; if (knit && d === dims) { if (g.wave > -9) [now, then] = [then, now]; put(then, c); g.wave = 0; } else { put(now, c); put(then, c); g.wave = -9; } dims = d; g.dirty = true; },
    settle() { if (g.wave > -9) { [now, then] = [then, now]; g.wave = -9; g.dirty = true; } },
    draw(top, dpr) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tile); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, now); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, then);
      gl.uniform2f(u.size, canvas.width, canvas.height); gl.uniform2f(u.stitch, ...g.stitch); gl.uniform2f(u.hand, ...g.hand); gl.uniform1f(u.top, top); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.wave, g.wave); gl.uniform1f(u.press, g.press); gl.uniform1f(u.end, g.end); gl.drawArrays(gl.TRIANGLES, 0, 3); g.dirty = false;
    } };
  return g;
}

/* ---------- a jumper ---------- */
const GRID = 33, COLS = 64, ROWS = 96;
let maps; const numbers = () => maps ||= fetch('media/map.json').then(r => r.json());
async function wear(canvas, sides, { deep = 1, mid = [0, 0], shift = 0, hold } = {}) {
  const gl = context(canvas); if (!gl) throw Error('no webgl'); const info = await numbers();
  const { p, u } = program(gl, `in vec2 at; in vec3 pos; in vec3 nor; uniform mat3 turn; uniform vec2 view; uniform vec3 place; out vec2 uv; out vec3 n;
void main(){ uv = at; n = turn * nor; vec3 q = turn * pos; float w = 1. - q.z / 3.4; gl_Position = vec4((q.xy * place.z + place.xy * w) * view, -q.z * .2 * w, w); }`, `
in vec2 uv; in vec3 n; uniform sampler2D photo, map, rib, wool, chart, next; uniform vec4 box; uniform vec3 main_, trim; uniform float wave, off, person, side, shade, bottom; uniform vec2 mid; out vec4 o;${DYE}
void main(){
  vec4 p = texture(photo, uv); if (p.a < .03) discard; bool back = !gl_FrontFacing; float w = person > .5 ? texture(wool, uv).r : 1.; float l = dot(p.rgb, vec3(.3, .59, .11)) / .935;
  vec2 b = (uv - box.xy) / (box.zw - box.xy), m = texture(map, clamp(b, 0., 1.)).rg; float U = m.x, V = m.y + max(0., b.y - 1.) * bottom, Vc = V + ${CHEV} * abs(fract(U) - .5); ivec2 c = ivec2(floor(U) - mid.x + 32., floor(Vc) + mid.y); float give = b.y > .52 ? .05 : 0.; bool in_ = b.x > -give && b.x < 1. + give && b.y > 0.;
  float order = floor(${ROWS}. - Vc) + (int(floor(Vc)) % 2 == 0 ? fract(U / 64.) : 1. - fract(U / 64.));
  if (in_ && off > 0. && b.y > .3 && order < off) discard;
  vec3 k = mix(main_, trim, person > .5 ? 0. : texture(rib, uv).r); float hot = 0.;
  if (in_ && b.y < 1. && !back) { float s = (${ROWS}. - float(c.y)) / ${ROWS}. + float(c.x) / 64. / ${ROWS}.; ivec2 e = clamp(c, ivec2(0), ivec2(${COLS - 1}, ${ROWS - 1})); vec4 z = s < wave ? texelFetch(next, e, 0) : texelFetch(chart, e, 0); k = mix(k, z.rgb, z.a); hot = exp(-abs(s - wave) * 70.) * step(-.5, wave) * .2; }
  float f = .82 + .2 * clamp(dot(normalize(n), normalize(vec3(-.35, .45, .9))) , 0., 1.); if (back) f *= .42; vec3 d = dye(k, l * mix(1., f, shade)) + hot * k;
  vec3 r = mix(p.rgb, d, w); o = vec4(r * p.a, p.a);
}`);
  const T = {}; let k = 0; const load = async (name, make) => make(await picture(`media/${name}`));
  const layers = await Promise.all(sides.map(async (s, i) => { const m = info[s], [photo, map, extra] = await Promise.all([picture(`media/${sides.length > 1 || !m.deep ? (m.deep ? 'jumper-' : '') : 'jumper-'}${s}.webp`), picture(`media/stitches-${s}.png`), picture(m.deep ? `media/rib-${s}.webp` : `media/${s}-wool.webp`)]); return { ...m, i, person: !m.deep, photo: texture(gl, photo), map: mapTexture(gl, map), extra: texture(gl, extra, { mip: false }) }; }));
  const ratio = layers[0].size[1] / layers[0].size[0], N = GRID, idx = new Uint16Array((N - 1) * (N - 1) * 6); for (let y = 0, i = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) { const a = y * N + x; idx.set([a, a + N, a + 1, a + 1, a + N, a + N + 1], i); i += 6; }
  const at = new Float32Array(N * N * 2), move = new Float32Array(N * N * 2), speed = new Float32Array(N * N * 2), pos = new Float32Array(N * N * 3), nor = new Float32Array(N * N * 3), loose = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; at[i * 2] = x / (N - 1); at[i * 2 + 1] = y / (N - 1); loose[i] = hold ? Math.max(0, Math.min(1, (y / (N - 1) - hold) * 7)) : 1; }
  const buf = (n, loc, size, data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); const l = gl.getAttribLocation(p, n); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); } return b; };
  buf('at', 0, 2, at); const bp = buf('pos', 1, 3, pos), bn = buf('nor', 2, 3, nor); const bi = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.useProgram(p); ['photo', 'map', 'rib', 'wool', 'chart', 'next'].forEach((n, i) => gl.uniform1i(u[n], i)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  const charts = layers.map(() => [texture(gl, null, { near: true }), texture(gl, null, { near: true })]), blank = new Uint8Array(COLS * ROWS * 4); const put = (t, d) => { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, COLS, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); }; charts.flat().forEach(t => put(t, blank));
  const j = { ry: 0, rx: 0, off: 0, main: [1, 1, 1], trim: [1, 1, 1], wave: layers.map(() => -1), zoom: 1, y: 0, dirty: true, ratio, canvas, layers, grab: null,
    chart(i, d, knit) { const c = charts[i]; if (knit) { if (j.wave[i] >= 0) c.reverse(); put(c[1], d); j.wave[i] = .2; } else { put(c[0], d); j.wave[i] = -1; } j.dirty = true; },
    /* where a point of the picture is on the canvas, in canvas widths */
    where(x, y) { const fx = Math.max(0, Math.min(N - 1.001, x * (N - 1))), fy = Math.max(0, Math.min(N - 1.001, y * (N - 1))), i = Math.round(fy) * N + Math.round(fx), s = Math.min(1 / 1, canvas.height / canvas.width / ratio) * j.zoom; return [.5 + (x - .5 + move[i * 2]) * Math.abs(Math.cos(j.ry)) * s, (canvas.height / canvas.width) / 2 + ((y - .5) * ratio + move[i * 2 + 1] + j.y) * s]; },
    find(cx, cy) { const s = Math.min(1, canvas.height / canvas.width / ratio) * j.zoom; return [(cx - .5) / s + .5, ((cy - canvas.height / canvas.width / 2) / s - j.y) / ratio + .5]; },
    poke(x, y, dx, dy, r = .12) { for (let i = 0; i < N * N; i++) { const ax = at[i * 2] - x, ay = (at[i * 2 + 1] - y) * ratio, g = Math.exp(-(ax * ax + ay * ay) / r / r) * loose[i]; speed[i * 2] += dx * g; speed[i * 2 + 1] += dy * g; } j.awake = 1; },
    step(dt) {
      let live = false; j.wave.forEach((w, i) => { if (w >= 0) { live = true; j.wave[i] = w + dt * .85; if (j.wave[i] > 1.02) { charts[i].reverse(); j.wave[i] = -1; } } });
      if (j.awake || j.grab) { const n = Math.min(4, Math.ceil(dt * 120)), h = dt / n; let e = 0; for (let k = 0; k < n; k++) {
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let c = 0; c < 2; c++) { const i = (y * N + x) * 2 + c, m = move[i]; let sum = 0, q = 0; if (x) { sum += move[i - 2]; q++; } if (x < N - 1) { sum += move[i + 2]; q++; } if (y) { sum += move[i - N * 2]; q++; } if (y < N - 1) { sum += move[i + N * 2]; q++; } speed[i] += ((sum / q - m) * 2600 - m * 34) * h * loose[i >> 1]; }
        if (j.grab) { const { x, y, dx, dy } = j.grab; for (let i = 0; i < N * N; i++) { const ax = at[i * 2] - x, ay = (at[i * 2 + 1] - y) * ratio, g = Math.exp(-(ax * ax + ay * ay) / .0045) * loose[i]; if (g > .02) { speed[i * 2] += (dx - move[i * 2]) * g * 1500 * h; speed[i * 2 + 1] += (dy - move[i * 2 + 1]) * g * 1500 * h; } } }
        const f = Math.exp(-h * (j.grab ? 22 : 6.5)); for (let i = 0; i < speed.length; i++) { speed[i] *= f; move[i] += speed[i] * h; e = Math.max(e, Math.abs(speed[i]), Math.abs(move[i])); } }
        j.awake = e > .0008 ? 1 : 0; if (!j.awake) { move.fill(0); speed.fill(0); } live = true; }
      return live;
    },
    draw() {
      const W = canvas.width, H = canvas.height, s = Math.min(1, H / W / ratio) * j.zoom; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const cy = Math.cos(j.ry), sy = Math.sin(j.ry), cx = Math.cos(j.rx), sx = Math.sin(j.rx); gl.uniformMatrix3fv(u.turn, false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]); gl.uniform2f(u.view, 2, 2 * W / H); gl.uniform3f(u.place, 0, -j.y * s, s); gl.uniform3f(u.main_, ...j.main); gl.uniform3f(u.trim, ...j.trim); gl.uniform1f(u.off, j.off); gl.uniform1f(u.shade, Math.min(1, Math.abs(sy) * 2 + (j.awake ? .25 : 0)));
      const show = layers.length < 2 ? [0] : cy > 0 ? (Math.abs(sy) > .35 || j.off ? [1, 0] : [0]) : (Math.abs(sy) > .35 || j.off ? [0, 1] : [1]);
      for (const q of show) {
        const L = layers[q], m = q ? -1 : 1, D = L.deep; for (let i = 0; i < N * N; i++) { const x = at[i * 2] - .5 + move[i * 2] * m, y = -((at[i * 2 + 1] - .5) * ratio + move[i * 2 + 1]), x_ = i % N, y_ = i / N | 0; pos[i * 3] = x * m; pos[i * 3 + 1] = y; pos[i * 3 + 2] = D ? D[i] / 99 * .15 * m * deep : 0; if (D) { nor[i * 3] = (D[y_ * N + Math.max(0, x_ - 1)] - D[y_ * N + Math.min(N - 1, x_ + 1)]) * .024 * m; nor[i * 3 + 1] = (D[Math.min(N - 1, y_ + 1) * N + x_] - D[Math.max(0, y_ - 1) * N + x_]) * .024; } nor[i * 3 + 2] = m; }
        gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.bindBuffer(gl.ARRAY_BUFFER, bn); gl.bufferSubData(gl.ARRAY_BUFFER, 0, nor);
        [L.photo, L.map, L.extra, L.extra, charts[q][0], charts[q][1]].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
        gl.uniform4f(u.box, ...L.box); gl.uniform1f(u.wave, j.wave[q]); gl.uniform1f(u.person, L.person ? 1 : 0); gl.uniform1f(u.side, m); gl.uniform2f(u.mid, Math.round(L.cols[1]) + (mid[q] || 0), shift); gl.uniform1f(u.bottom, L.rows[1] - L.rows[0]); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
      j.dirty = false;
    } };
  return j;
}

/* ---------- a loose length of yarn: a hanging chain, drawn as two twisted plies ---------- */
function yarn(n = 26, gap = 9) {
  const P = Array.from({ length: n }, () => ({ x: 0, y: 0, a: 0, b: 0 })); let set = false;
  return { P, held: null, gap, start(x, y) { P.forEach((p, i) => { p.x = p.a = x + Math.sin(i * .5) * 8; p.y = p.b = y + i * this.gap; }); set = true; },
    step(x, y, dt) { if (!set) this.start(x, y); const g = 1700 * dt * dt; for (const p of P) { const vx = (p.x - p.a) * .965, vy = (p.y - p.b) * .965; p.a = p.x; p.b = p.y; p.x += vx; p.y += vy + g; }
      for (let k = 0; k < 14; k++) { P[0].x = x; P[0].y = y; if (this.held) { P[n - 1].x = this.held[0]; P[n - 1].y = this.held[1]; } for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, q = (d - this.gap) / d * .5; a.x += dx * q; a.y += dy * q; b.x -= dx * q; b.y -= dy * q; } } P[0].x = x; P[0].y = y; },
    moving() { return P.some(p => Math.abs(p.x - p.a) + Math.abs(p.y - p.b) > .06); },
    draw(c, w, colour) { const pts = []; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(n - 1, i + 2)], m = Math.max(1, Math.round(Math.hypot(d.x - b.x, d.y - b.y) / (w * .42))); for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; pts.push([.5 * (2 * b.x + (d.x - a.x) * t + (2 * a.x - 5 * b.x + 4 * d.x - e.x) * t2 + (3 * b.x - a.x - 3 * d.x + e.x) * t3), .5 * (2 * b.y + (d.y - a.y) * t + (2 * a.y - 5 * b.y + 4 * d.y - e.y) * t2 + (3 * b.y - a.y - 3 * d.y + e.y) * t3)]); } }
      if (pts.length < 2) return; const path = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); }; c.lineCap = c.lineJoin = 'round'; c.save(); c.translate(3, 6); path(); c.strokeStyle = 'rgba(20,10,30,.2)'; c.lineWidth = w; c.stroke(); c.restore(); path(); c.strokeStyle = tone(colour, .62); c.lineWidth = w; c.stroke();
      for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i], a = Math.atan2(y - pts[i - 1][1], x - pts[i - 1][0]) + .62; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = tone(colour, .93); c.beginPath(); c.ellipse(0, 0, w * .56, w * .2, 0, 0, 7); c.fill(); c.fillStyle = tone(colour, 1.12); c.beginPath(); c.ellipse(-w * .06, -w * .06, w * .36, w * .07, 0, 0, 7); c.fill(); c.restore(); } } };
}
const tone = (h, k) => `rgb(${hex(h).map(v => Math.min(255, Math.round((k > 1 ? v + (1 - v) * (k - 1) * 1.6 : v * k) * 255))).join(',')})`;
window.wool = { ground, wear, yarn, hex, tone, picture, COLS, ROWS, CHEV };
})();
