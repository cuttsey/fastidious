// Stand-in scenery, so a draft has its real pace, depth and weight from the first minute. Replace every one of these.
import { depth, object, shade } from './scene-stage.js';

const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function hills(seed, top, colour, light) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), r = seeded(seed), w = c.width = 1600, h = c.height = 700, a = Array.from({ length: 9 }, (_, i) => [i * 1.3 + 1, r() * 6, 1 / (i + 1)]);
  const y = u => h * (1 - top) - a.reduce((s, [f, p, k]) => s + Math.sin(u * f * 5 + p) * k, 0) * h * .09;
  x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 3) x.lineTo(i, y(i / w)); x.lineTo(w, h); x.fillStyle = colour; x.fill(); x.clip();
  for (let i = 0; i < 2600; i++) { const u = r(), py = y(u) + Math.pow(r(), 1.6) * h * .7; x.globalAlpha = r() * .22; x.strokeStyle = r() < .4 ? light : '#000'; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(u * w, py); x.lineTo(u * w + 10 + r() * 16, py + 20 + r() * 30); x.stroke(); }
  return c;
}
function sky(...stops) { const c = document.createElement('canvas'); c.width = 64; c.height = 900; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 900); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); x.fillStyle = g; x.fillRect(0, 0, 64, 900); const o = document.createElement('canvas'); o.width = 1600; o.height = 900; o.getContext('2d').drawImage(c, 0, 0, 1600, 900); return o; }
const land = (warm = true) => depth({
  planes: [{ src: warm ? sky('#24485a', '#7d9da0', '#f0c391', '#d98f63') : sky('#06222c', '#0c3f49', '#0a2d36'), z: -60, width: 1.4 },
    { src: hills(3, .42, '#5f8083', '#f2c79a'), z: -32, width: 1.3, pin: [0, .16] }, { src: hills(8, .36, '#345a5e', '#f0b987'), z: -18, width: 1.35, pin: [0, .05] },
    { src: hills(15, .34, '#1b3a3e', '#d99a6c'), z: -9, width: 1.4, pin: [0, -.06] }, { src: hills(21, .3, '#0b1f23', '#a86f4c'), z: -4, width: 1.6, pin: [0, -.16] }],
  camera: { fov: 38, z: [[0, 0], [1, -5]], x: [[0, -.2], [1, .4]] } });
const cloth = shade({ paint: 'vec4 paint(vec2 p){float f=fbm(p*1.3+vec2(0.,t*.6));vec3 c=mix(vec3(.20,.13,.10),vec3(.62,.44,.30),smoothstep(.2,.9,f*.5+.55-length(p-vec2(-.25,.25))*.55));c*=.93+.07*vnoise(p*vec2(420.,60.));return vec4(c,1.);}' });
const motes = shade({ paint: 'vec4 paint(vec2 p){float s=0.;for(int i=0;i<3;i++){float z=1.+float(i);vec2 q=(p+eye*.03*z)*(5./z)+vec2(time*.05*z,-t*2.-time*.03);vec2 c=floor(q);vec2 o=vec2(hash(c),hash(c+7.))*.7+.15;s+=smoothstep(.05*z*.5,0.,length(fract(q)-o))*.35*step(.6,hash(c+3.));}return vec4(vec3(1.,.9,.75),s);}' });
const pot = T => { const g = new T.Group(), p = [[0, -1], [.55, -1], [.6, -.94], [.8, -.5], [.86, -.1], [.74, .35], [.42, .68], [.4, .85], [.52, 1], [.47, 1.01], [.34, .85], [.36, .66], [.66, .33], [.78, -.1], [.5, -.88], [0, -.9]].map(v => new T.Vector2(...v)); const m = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(p).getPoints(160), 128), new T.MeshPhysicalMaterial({ color: '#9c5a3a', roughness: .55, clearcoat: .8, clearcoatRoughness: .18, side: T.DoubleSide })); g.add(m); return g; };
const prism = T => new T.Mesh(new T.IcosahedronGeometry(1.2, 0), new T.MeshPhysicalMaterial({ transmission: 1, roughness: .02, ior: 1.5, thickness: 1.4, dispersion: 5, flatShading: true }));
const parts = T => { const g = new T.Group(), m = [new T.MeshStandardMaterial({ color: '#c5ccd0', metalness: 1, roughness: .28 }), new T.MeshStandardMaterial({ color: '#c08a3e', metalness: 1, roughness: .32 })], list = [];
  for (let i = 0; i < 7; i++) { const o = new T.Mesh(new T.CylinderGeometry(.95 - (i % 3) * .2, .95 - (i % 3) * .2, .14, 80), m[i % 2]); g.add(o); list.push(o); } g.rotation.z = .5;
  return { object: g, update: ({ t }) => list.forEach((o, i) => { const k = Math.min(1, Math.max(0, Math.sin(Math.PI * Math.min(1, t * 1.15)) * 1.5 - Math.abs(i - 3) * .08)); o.position.y = (i - 3) * (.15 + k * .42); o.rotation.y = t * (i % 2 ? 2 : -2); }) }; };
const table = T => { const g = new T.Group(), r = seeded(5), wood = ['#e8c79a', '#c9875a', '#7f9f8f', '#d8d0bd']; for (let i = 0; i < 26; i++) { const h = .16 + r() * .6, o = new T.Mesh(new T.BoxGeometry(.24, h, .24), new T.MeshStandardMaterial({ color: wood[i % 4], roughness: .75 })), a = r() * 6.3, d = .3 + r() * 1.2; o.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d); o.rotation.y = r() * 3; g.add(o); }
  const b = new T.Mesh(new T.CylinderGeometry(1.8, 1.8, .12, 96), new T.MeshStandardMaterial({ color: '#8a5a3a', roughness: .6 })); b.position.y = -.06; g.add(b); return g; };
const water = shade({ paint: 'vec4 paint(vec2 p){float h=fbm(p*3.+vec2(time*.15,t*2.))-.5,l=-.2+t*.45+h*.05+sin(p.x*5.+time)*.01;float d=l-p.y;vec3 c=mix(vec3(.07,.30,.33),vec3(.01,.07,.10),clamp(d*1.6,0.,1.))+pow(fbm(p*6.+time*.2),4.)*.6*exp(-max(d,0.)*4.);c+=vec3(.7,1.,.95)*exp(-abs(d)*90.)*.6;return vec4(d>0.?c:vec3(.86,.83,.76)*(1.-.12*length(p)),1.);}' });

/** Films are missing until you make one, so those scenes stand in with drawn worlds. */
export const standIns = {
  'walk-in': () => [land(), motes], 'through-the-word': () => [land(false), motes], 'in-the-hand': () => [cloth, object({ build: pot, poses: { turn: [[0, 0], [1, 5]], tilt: [[0, .1], [1, .5]] }, shadow: 1.05 })],
  'glass-over-world': () => [land(), object({ build: prism, refract: true, poses: { turn: [[0, 0], [1, 3]], x: [[0, 1.2], [1, -.6]] } })], 'taken-apart': () => [cloth, object({ build: parts, poses: { tilt: .5 } })],
  'material-made': () => [cloth, object({ build: pot, poses: { size: [[0, .5], [1, 1.1]], turn: [[0, 0], [1, 18]] }, shadow: 1.05 }), motes], 'signal': () => [water, object({ build: prism, refract: true, poses: { y: [[0, 1], [1, -.2]] } })],
  'waterline': () => [water], 'diorama': () => [cloth, object({ build: table, poses: { tilt: .55, turn: [[0, 0], [1, 2.4]], size: .9 } })], 'strike': () => [land(false), motes], 'archive-table': () => [cloth, motes], 'instrument': () => [cloth, object({ build: parts, poses: { tilt: 1.1, turn: [[0, 0], [1, 1]] } })],
};
