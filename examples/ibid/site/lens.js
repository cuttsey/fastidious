// Draws works of art inside circles: a full stop, a reading glass, or a circle big enough to fall through.
// Works are only ever scaled, never warped, except in the thin rim of the glass.
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 size, c, focus; uniform float r, k, rim, solid, dim; uniform float aspect;
uniform sampler2D base, fine; uniform vec4 box; uniform float hasFine; uniform vec3 ink; uniform vec3 glass; uniform float mag;
vec3 smooth4(sampler2D s, vec2 uv){                                            // four soft taps, so a close look at a scan never shows its pixels
  vec2 z = vec2(textureSize(s, 0)), p = uv * z - .5, i = floor(p), f = p - i, a = f * f, b = a * f;
  vec2 w0 = (1. - 3. * f + 3. * a - b) / 6., w1 = (4. - 6. * a + 3. * b) / 6., w3 = b / 6., w2 = 1. - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, h0 = (i - .5 + w1 / g0) / z, h1 = (i + 1.5 + w3 / g1) / z;
  return (textureLod(s, h0, 0.).rgb * g0.x + textureLod(s, vec2(h1.x, h0.y), 0.).rgb * g1.x) * g0.y + (textureLod(s, vec2(h0.x, h1.y), 0.).rgb * g0.x + textureLod(s, h1, 0.).rgb * g1.x) * g1.y; }
vec3 take(sampler2D s, vec2 uv, vec2 dx, vec2 dy){ float m = dx.x * float(textureSize(s, 0).x); vec3 a = textureGrad(s, uv, dx, dy).rgb; return m < .7 ? mix(smooth4(s, uv), a, smoothstep(.35, .7, m)) : a; }
vec3 look(vec2 uv, vec2 dx, vec2 dy){
  vec3 a = take(base, clamp(uv, .001, .999), dx, dy);
  if (hasFine > 0.) { vec2 s = box.zw - box.xy, f = (uv - box.xy) / s; vec2 e = smoothstep(vec2(0.), vec2(.06), f) * smoothstep(vec2(0.), vec2(.06), 1. - f);
    if (e.x * e.y > 0.) a = mix(a, take(fine, f, dx / s, dy / s), e.x * e.y * hasFine); }
  return a; }
void main(){
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y), d = px - c; float l = length(d), cover = 1. - smoothstep(r - 1., r + .5, l);
  if (cover <= 0.) discard;
  if (solid > .5) { o = vec4(ink * cover, cover); return; }
  float edge = min(r * .13, 46.) * rim, t = edge > 0. ? smoothstep(r - edge, r, l) : 0.;
  vec2 q = d + (l > 0. ? d / l : vec2(0.)) * t * t * edge * 1.7;                 // the rim bends what is behind it outward
  vec2 toUv = vec2(k, k * aspect), uv = focus + q * toUv, dx = vec2(toUv.x, 0.), dy = vec2(0., toUv.y);
  float shade = 1. - t * .16;
  if (glass.z > 0.) { vec2 g = px - glass.xy; float gl = length(g);
    if (gl < glass.z) { float gt = smoothstep(glass.z * .8, glass.z, gl); vec2 h = g / mag + g / max(gl, 1.) * gt * gt * glass.z * .22; uv = focus + (glass.xy - c + h) * toUv; dx /= mag; dy /= mag; shade = 1. - gt * .2; }
    else shade *= 1. - .38 * (1. - smoothstep(glass.z, glass.z * 1.16, gl)) * smoothstep(-1., .4, dot(g / gl, normalize(vec2(.5, 1.)))); }
  vec3 a = look(uv, dx, dy) * shade * dim;
  a += vec3(1.) * t * .1 * smoothstep(.2, 1., dot(d / max(l, 1.), normalize(vec2(-.6, -.8))));
  if (glass.z > 0.) { float gl = length(px - glass.xy); a = mix(a, vec3(1.), .85 * (1. - smoothstep(.8, 2.4, abs(gl - glass.z)))); }
  o = vec4(a * cover, cover);
}`;
export const ready = src => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; if (location.protocol !== 'file:') i.crossOrigin = 'anonymous'; i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src; });

export class Lens {
  constructor(canvas) {
    this.el = canvas; const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no webgl2');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const P = this.P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.u = new Proxy({}, { get: (o, n) => o[n] ??= gl.getUniformLocation(P, n) });
    gl.uniform1i(this.u.base, 0); gl.uniform1i(this.u.fine, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.tex = {}; this.most = gl.getParameter(gl.MAX_TEXTURE_SIZE); this.fit();
  }
  fit() { const d = Math.min(devicePixelRatio || 1, 2), w = this.el.clientWidth, h = this.el.clientHeight; this.d = d; this.w = w; this.h = h; const W = Math.round(w * d), H = Math.round(h * d); if (this.el.width !== W || this.el.height !== H) { this.el.width = W; this.el.height = H; } this.gl.viewport(0, 0, W, H); }
  upload(img) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
  // The small file first, so a circle is never empty, then the large one and the close detail.
  load(key, work, small) {
    const T = this.tex[key] ??= { work }; const put = (slot, src) => T[slot + '?'] ??= ready(src).then(i => { if (T.gone) return; T[slot] && this.gl.deleteTexture(T[slot]); T[slot] = this.upload(i); T.at = performance.now(); this.onload?.(key); }).catch(() => { if (slot === 'low' && !T.gone) this.onfail?.(); });   // if the first picture cannot be used, the page shows the works as pictures
    const first = put('low', `media/${key}-s.webp`); if (small) return first;
    return first.then(() => Promise.all([put('high', `media/${key}.webp`), put('fine', `media/${key}-d.webp`)]));
  }
  drop(key) { const T = this.tex[key]; if (!T) return; T.gone = true; for (const s of ['low', 'high', 'fine']) T[s] && this.gl.deleteTexture(T[s]); delete this.tex[key]; }
  clear() { this.gl.clearColor(0, 0, 0, 0); this.gl.clear(this.gl.COLOR_BUFFER_BIT); }
  // c and r in CSS pixels; focus is the point of the work at the centre; k is how much of the work's width one pixel shows.
  draw(key, { x, y, r, focus = [.5, .5], k = .001, rim = 1, glass, mag = 2.6, ink, dim = 1 }) {
    const { gl, u, d } = this, T = this.tex[key];
    gl.uniform2f(u.size, this.el.width, this.el.height); gl.uniform2f(u.c, x * d, y * d); gl.uniform1f(u.r, r * d); gl.uniform1f(u.solid, ink ? 1 : 0); gl.uniform1f(u.dim, dim);
    if (ink) { gl.uniform3f(u.ink, ...ink); gl.drawArrays(gl.TRIANGLES, 0, 3); return true; }
    const t = T && (T.high || T.low); if (!t) return false;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.fine || t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform2f(u.focus, ...focus); gl.uniform1f(u.k, k / d); gl.uniform1f(u.aspect, T.work.w / T.work.h); gl.uniform1f(u.rim, rim); gl.uniform4f(u.box, ...T.work.d); gl.uniform1f(u.hasFine, T.fine ? 1 : 0);
    gl.uniform3f(u.glass, ...(glass ? glass.map(v => v * d) : [0, 0, 0])); gl.uniform1f(u.mag, mag); gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
  }
}
