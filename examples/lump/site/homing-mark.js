/* homing-mark: the big logo on the first screen shrinks into the header as you scroll, and stays there.
   One logo, one place at a time. MIT, Fastidious. */
export function homingMark({ from, to, home, distance, handover = .5, stagger = 0, pinned = false, fly = true }) {
  const list = x => (x instanceof Element ? [x] : [...x]), big = list(from), small = list(to), head = home.closest('header') || home;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = v => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t;
  let a = [], b = [], end = 1, last = -1, wide = 0;
  const flying = () => fly && !calm.matches;
  const free = e => { for (const k of ['transform', 'transformOrigin', 'transition', 'opacity']) e.style[k] = ''; };

  function measure() { // both marks at rest, the big one as if the page were at the top
    [...big, ...small].forEach(free);
    const box = (e, dy) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + dy, w: r.width, h: r.height }; }, bottom = l => Math.max(...l.map(r => r.y + r.h));
    a = big.map(e => box(e, pinned ? 0 : scrollY)); b = small.map(e => box(e, 0)); wide = innerWidth; last = -1;
    end = Math.max(1, distance ? distance() : flying() ? innerHeight * (innerWidth < innerHeight ? .36 : .7) : bottom(a) - Math.min(...b.map(r => r.y)));
  }

  function draw() {
    const p = flying() ? clamp(scrollY / end) : +(scrollY >= end); if (p === last) return;
    last = p; head.style.setProperty('--home', p); home.classList.toggle('landed', p === 1);
    home.inert = p < 1; // while the big mark is on show, the small one is not focused or read out
    small.forEach((slot, i) => {
      const mark = big[i], q = flying() ? clamp(p * (1 + stagger * (small.length - 1)) - i * stagger) : p;
      if (q === 0) { if (flying()) free(mark); free(slot); slot.style.opacity = 0; return; }
      if (q === 1) { free(slot); if (flying()) mark.style.opacity = 0; return; }
      // it shrinks early and rises late, so it clears the picture before it reaches the header
      const r = a[i], t = b[i], s = 1 - (1 - q) ** 2, x = mix(r.x, t.x, s), y = mix(r.y, t.y, q * q), h = mix(r.h, t.h, s);
      const early = q < handover, e = early ? mark : slot, rest = early ? { ...r, y: r.y - (pinned ? 0 : scrollY) } : t;
      mark.style.opacity = early ? '' : 0; slot.style.opacity = early ? 0 : 1;
      e.style.transition = 'none'; e.style.transformOrigin = '0 0'; e.style.transform = `translate(${x - rest.x}px,${y - rest.y}px) scale(${h / rest.h})`;
    });
  }

  let due = false; const ask = () => { if (due) return; due = true; requestAnimationFrame(() => { due = false; draw(); }); }, again = () => { measure(); draw(); };
  again(); addEventListener('scroll', ask, { passive: true }); addEventListener('load', again); document.fonts?.ready.then(again); calm.addEventListener('change', again);
  addEventListener('resize', () => { if (innerWidth !== wide || !scrollY) again(); }); // a phone's address bar changes the height alone, and must not jolt it
  return { measure: again };
}
