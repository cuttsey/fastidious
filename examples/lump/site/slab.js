// A slab of clay as wide as the screen. Every tool presses a height map; the light does the rest.
(() => {
'use strict';
const VS = 'attribute vec2 p; varying vec2 u; void main(){ u = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const PRESS = `precision highp float; varying vec2 u; uniform sampler2D h; uniform vec2 px, a, b; uniform float s, ang, kind;
float seg(vec2 p, vec2 a, vec2 b){ vec2 q = b - a; float t = clamp(dot(p - a, q) / max(dot(q, q), 1e-4), 0., 1.); return length(p - a - q * t); }
void main(){ vec2 p = u * px; float now = texture2D(h, u).r, o = now;
  float ca = cos(ang), sa = sin(ang); vec2 q = p - b; q = vec2(ca * q.x + sa * q.y, -sa * q.x + ca * q.y);
  if (kind < .5) {            // comb: six grooves across the way you are going
    vec2 d = b - a; float L = length(d); vec2 dir = L > .5 ? d / L : vec2(ca, sa); vec2 n = vec2(-dir.y, dir.x); vec2 r = p - a; float al = dot(r, dir), ac = dot(r, n);
    if (al > -s * .10 && al < L + s * .10 && abs(ac) < s * .95) { float g = abs(fract(ac / (s * .38) + .5) - .5) * 2.; float edge = smoothstep(s * .95, s * .84, abs(ac)); float t = mix(.60, .16, smoothstep(.62, .12, g)); o = mix(now, min(now, t) + smoothstep(.62, .95, g) * .05, edge * .85); }
  } else if (kind < 1.5) {    // poker: a round groove with a raised lip
    float d = seg(p, a, b) / (s * .34); float t = .06 + .54 * d * d; if (d < 1.) o = min(now, t); o += .045 * exp(-pow((d - 1.22) * 4.2, 2.)) * step(1., d) * step(now, .68) * smoothstep(.5, .6, now);
  } else if (kind < 2.5) {    // flower stamp
    float r = length(q) / s, an = atan(q.y, q.x); float petal = .60 + .27 * abs(cos(an * 2.5)); float in1 = smoothstep(petal + .05, petal - .05, r), rim = smoothstep(1.02, .96, r); float t = mix(.60, .20, rim); t = mix(t, .46, in1); t = mix(t, .20, smoothstep(.27, .22, r)); o = r < 1.02 ? mix(now, t, rim) : now + .05 * exp(-pow((r - 1.1) * 14., 2.));
  } else if (kind < 3.5) {    // star cutter: a deep line with soft edges
    float an = atan(q.x, q.y), k = 6.28318 / 5.; an = mod(an + k * .5, k) - k * .5; vec2 w = length(q) * vec2(abs(sin(an)), cos(an)) / s; vec2 A = vec2(0., .98), B = vec2(sin(k * .5), cos(k * .5)) * .56; float d = seg(w, A, B); float t = .08 + d * d * 62.; if (d < .1) o = min(now, t); o += .04 * exp(-pow((d - .125) * 30., 2.));
  } else if (kind < 4.5) {    // roller: presses everything flat, not quite evenly
    vec2 d = b - a; float L = length(d); vec2 dir = L > .5 ? d / L : vec2(1., 0.), n = vec2(-dir.y, dir.x), r = p - a; float al = dot(r, dir), ac = abs(dot(r, n)); float e = smoothstep(s * 1.5, s * 1.38, ac) * step(-s * .2, al) * step(al, L + s * .2);
    float m = 0.; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) m += texture2D(h, u + vec2(float(i), float(j)) * 4. / px).r; m /= 25.; o = mix(now, mix(m, .58, .28), e * .8) + .022 * exp(-pow((ac - s * 1.46) / (s * .05), 2.)) * step(-s * .2, al) * step(al, L + s * .2);
  } else {                    // an eye socket
    float r = length(q) / (s * .62); if (r < 1.) o = min(now, .30 + .28 * r * r); o += .05 * exp(-pow((r - 1.12) * 9., 2.));
  }
  gl_FragColor = vec4(clamp(o, 0., 1.), 0., 0., 1.); }`;
const LIGHT = `precision highp float; varying vec2 u; uniform sampler2D h; uniform vec2 px, lamp; uniform vec3 c, d, hi;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ns(vec2 x){ vec2 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float H(vec2 q){ return texture2D(h, q).r; }
void main(){ vec2 e = 1.5 / px; float m = H(u), k = 44.; vec2 g = vec2(H(u + vec2(e.x, 0.)) - H(u - vec2(e.x, 0.)), H(u + vec2(0., e.y)) - H(u - vec2(0., e.y))) * .5; vec2 U = u * px;
  g += (vec2(ns(U / 90.), ns(U / 90. + 40.)) - .5) * .009 + (vec2(ns(U / 9.), ns(U / 9. + 7.)) - .5) * .0035; vec3 n = normalize(vec3(-g * k, 1.));
  vec3 L = normalize(vec3(lamp, .78)); float w = dot(n, L); vec2 to = normalize(lamp) / px; float sh = 0.; for (int i = 1; i <= 9; i++) { float t = float(i); sh = max(sh, H(u + to * t * 3.2) - m - t * .018); }
  float ao = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .7854; ao += max(0., H(u + vec2(cos(a), sin(a)) * 13. / px) - m); } ao /= 8.;
  float lit = smoothstep(.12, .92, w) * (1. - smoothstep(0., .26, sh) * .62); vec3 col = mix(d, c, lit); col = mix(col, hi, smoothstep(.86, 1.02, w) * .55); col = mix(col, d * .92, clamp(ao * 2.6, 0., .75)); col = mix(col, d * .72, smoothstep(.56, .12, m) * .62);
  col = mix(col, vec3(1., .88, .5), smoothstep(.25, .9, dot(n.xy, normalize(vec2(-.7, .7)))) * .55); col = mix(col, vec3(.62, .87, 1.), smoothstep(.22, .9, dot(n.xy, normalize(vec2(.8, -.35)))) * .32);
  col += (hash(U) - .5) * .045 + (ns(U / 2.2) - .5) * .03; vec2 v = u - vec2(.32, .7); col = mix(col, hi, .22 * exp(-dot(v, v) * 3.)); gl_FragColor = vec4(col, 1.); }`;
const KIND = { comb: 0, poker: 1, stamp: 2, star: 3, roller: 4, eyes: 5 };
window.makeSlab = (canvas, { words = [], font = 'Chango', calm = false, busy = () => {} } = {}) => {
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true }); if (!gl) return null;
  const half = gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_half_float_linear');
  const make = (fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  let press, light; try { press = make(PRESS); light = make(LIGHT); } catch (e) { console.warn(e); return null; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  let W = 0, H = 0, cw = 0, ch = 0, k = 1, tex = [], fb = [], at = 0, need = false, colour = ['#ff4340', '#c90f4c', '#ff7d55'], lamp = [-.62, .7], strokes = 0; const rgb = s => { const n = parseInt(s.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  function base() {   // the flat slab, with the heading pushed into it
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = 'rgb(158,0,0)'; x.fillRect(0, 0, W, H); x.scale(k, k); x.textBaseline = 'alphabetic';
    for (const [blur, grey] of [[9, 104], [3.2, 26]]) { x.filter = `blur(${blur * .5 * k}px)`; x.fillStyle = `rgb(${grey},0,0)`; for (const w of words()) { x.font = `400 ${w.size}px ${font}`; x.letterSpacing = w.track || '0px'; x.fillText(w.text, w.x, w.y); } } return c;
  }
  function size() {
    cw = canvas.clientWidth; ch = canvas.clientHeight; if (!cw || !ch) return; k = Math.min(1.5, devicePixelRatio || 1) * (cw * ch > 9e5 ? .85 : 1); W = Math.round(cw * k); H = Math.round(ch * k); canvas.width = W; canvas.height = H; tex.forEach(t => gl.deleteTexture(t)); fb.forEach(f => gl.deleteFramebuffer(f)); tex = []; fb = []; const src = base(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (let i = 0; i < 2; i++) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); tex.push(t); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); fb.push(f); }
    at = 0; strokes = 0; draw();
  }
  function draw() { if (need) return; need = true; requestAnimationFrame(() => { need = false; if (!W) return; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(light.p); gl.bindTexture(gl.TEXTURE_2D, tex[at]); const u = light.u; gl.uniform2f(u.px, W, H); gl.uniform2f(u.lamp, ...lamp); gl.uniform3f(u.c, ...rgb(colour[0])); gl.uniform3f(u.d, ...rgb(colour[1])); gl.uniform3f(u.hi, ...rgb(colour[2])); gl.disable(gl.SCISSOR_TEST); gl.drawArrays(gl.TRIANGLES, 0, 3); }); }
  function stroke(tool, x0, y0, x1, y1, s, ang = 0) {   // positions and size in CSS pixels
    if (!W) return; const a = [x0 * k, H - y0 * k], b = [x1 * k, H - y1 * k], z = s * k, pad = z * 1.9 + 6, X = Math.max(0, Math.floor(Math.min(a[0], b[0]) - pad)), Y = Math.max(0, Math.floor(Math.min(a[1], b[1]) - pad)), X2 = Math.min(W, Math.ceil(Math.max(a[0], b[0]) + pad)), Y2 = Math.min(H, Math.ceil(Math.max(a[1], b[1]) + pad)); if (X2 <= X || Y2 <= Y) return;
    gl.viewport(0, 0, W, H); gl.useProgram(press.p); const u = press.u; gl.uniform2f(u.px, W, H); gl.uniform2f(u.a, ...a); gl.uniform2f(u.b, ...b); gl.uniform1f(u.s, z); gl.uniform1f(u.ang, ang); gl.uniform1f(u.kind, KIND[tool]); gl.enable(gl.SCISSOR_TEST); gl.scissor(X, Y, X2 - X, Y2 - Y);
    gl.bindTexture(gl.TEXTURE_2D, tex[at]); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[1 - at]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[1 - at]); gl.bindTexture(gl.TEXTURE_2D, tex[at]); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, X, Y, X, Y, X2 - X, Y2 - Y); gl.disable(gl.SCISSOR_TEST); strokes++; draw();   // the pressed patch is copied back, so both maps agree
  }
  let last = 0; new ResizeObserver(() => { const n = canvas.clientWidth * 1e5 + canvas.clientHeight; if (Math.abs(canvas.clientWidth - cw) > 2 || Math.abs(canvas.clientHeight - ch) > 120 || !last) { last = n; size(); } }).observe(canvas);
  return { stroke, draw, reset: size, colour(c) { colour = c; draw(); }, lamp(x, y) { const l = [-.62 + (x - .5) * .9, .7 - (y - .5) * .5]; if (Math.hypot(l[0] - lamp[0], l[1] - lamp[1]) < .03) return; lamp = l; draw(); }, get marks() { return strokes; }, picture(w = 520, hgt = 300) { const o = document.createElement('canvas'); o.width = w; o.height = hgt; const r = Math.max(w / W, hgt / H); o.getContext('2d').drawImage(canvas, (w - W * r) / 2, (hgt - H * r) / 2, W * r, H * r); return o.toDataURL('image/jpeg', .86); } };
};
})();
