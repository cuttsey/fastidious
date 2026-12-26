/* sound-kit: a page's sounds, made in code, silent until somebody asks for them.
   Part of the Fastidious parts library, MIT. No files to load. See PART.md. */

/* What a thing is made of decides how it rings: [ratio to the note, loudness, seconds it lasts]. */
export const MATERIALS = {
  glass: { note: 2100, click: .5, bars: [[1, 1, .9], [2.32, .55, .6], [4.25, .32, .35], [6.63, .16, .2]] },
  metal: { note: 760, click: .5, bars: [[1, 1, 1.3], [2.76, .6, 1], [5.4, .4, .7], [8.93, .22, .4]] },
  bell: { note: 620, click: .2, bars: [[.5, .5, 2.4], [1, 1, 2], [1.19, .5, 1.5], [2, .5, 1.1], [2.99, .25, .7]] },
  wood: { note: 420, click: .8, bars: [[1, 1, .11], [2.57, .5, .07], [4.9, .25, .04]] },
  stone: { note: 1150, click: 1, bars: [[1, 1, .045], [1.73, .7, .035], [3.1, .4, .02]] },
  drop: { note: 980, click: 0, slide: 1.9, bars: [[1, 1, .13]] },
  card: { note: 240, click: 1.3, bars: [[1, .5, .05], [1.9, .3, .03]] },
};

export function soundKit({ button, level = .8, on = false, changed } = {}) {
  let ac, out, noise, live = false;
  const wake = () => {   // only ever called from a press, which is when a browser allows it
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return false; ac = new Ctx();
      const limit = ac.createDynamicsCompressor(); limit.threshold.value = -16; out = ac.createGain(); out.gain.value = 0; out.connect(limit); limit.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume(); return true;
  };
  const env = (t, rise, peak, fall) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + rise + fall); g.connect(out); return g; };
  const when = (wait = 0) => ac.currentTime + .005 + wait;
  const kit = {
    get on() { return live; }, get context() { return ac; }, get out() { return out; },
    /* turns sound on or off; call it from a press */
    set(v) { if (v && !wake()) return; live = !!v; if (out) out.gain.setTargetAtTime(live ? level : 0, ac.currentTime, .04); button?.setAttribute('aria-pressed', live); changed?.(live); },
    /* one note: tone(440, { last: .3, loud: .3, shape: 'triangle', to: 220 }) */
    tone(hz, { wait, last = .3, loud = .3, shape = 'sine', rise = .004, to } = {}) { if (!live) return; const t = when(wait), o = ac.createOscillator(); o.type = shape; o.frequency.setValueAtTime(hz, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + rise + last); o.connect(env(t, rise, loud, last)); o.start(t); o.stop(t + rise + last + .05); },
    /* breath, fizz, wind, cloth, paper: hiss({ hz: 6000, last: .5 }) */
    hiss({ wait, last = .2, loud = .3, hz = 3000, to, q = .8, rise = .006, kind = 'bandpass' } = {}) { if (!live) return; const t = when(wait), s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = noise; s.loop = true; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(hz, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + rise + last); s.connect(f); f.connect(env(t, rise, loud, last)); s.start(t, Math.random() * .5); s.stop(t + rise + last + .05); },
    /* one thing touching another: strike('glass'), strike('wood', { size: 1.4, loud: .5 }). A bigger thing sounds lower. */
    strike(what = 'glass', { size = 1, loud = .4, wait = 0, spread = .02 } = {}) { if (!live) return; const m = typeof what === 'string' ? MATERIALS[what] : what, n = m.note / size * (1 + (Math.random() - .5) * 2 * spread); for (const [k, l, d] of m.bars) kit.tone(n * k, { wait, last: d * Math.sqrt(size), loud: loud * l * .6, rise: .0015, to: m.slide ? n * k * m.slide : undefined }); if (m.click) kit.hiss({ wait, last: .018, loud: loud * m.click * .6, hz: Math.min(9000, n * 3.2), rise: .001 }); },
    /* something passing */
    pass({ last = .45, loud = .22, low = 300, high = 2400, wait = 0 } = {}) { kit.hiss({ wait, last: last * .5, rise: last * .5, loud, hz: low, to: high, q: 1.4 }); },
    /* weight landing */
    thud({ size = 1, loud = .7, wait = 0 } = {}) { kit.tone(130 / size, { wait, last: .18 * size, loud, to: 42 / size, rise: .002 }); kit.hiss({ wait, last: .05, loud: loud * .3, hz: 500 / size, rise: .001 }); },
    /* bubbles rising for a while: fizz(1.2) */
    fizz(last = 1, loud = .18) { kit.hiss({ last, loud, hz: 7000, to: 4200, kind: 'highpass', rise: .02 }); for (let i = 0; i < last * 26; i++) kit.tone(900 + Math.random() * 2400, { wait: Math.random() * last, last: .03, loud: loud * .35 * (1 - i / (last * 26)), to: 3400 }); },
  };
  button?.addEventListener('click', () => { kit.set(!live); }); button?.setAttribute('aria-pressed', 'false');
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (live) ac.resume(); });
  if (on) addEventListener('pointerdown', () => kit.set(true), { once: true });   // for a page whose first press is an agreed entry
  return kit;
}
