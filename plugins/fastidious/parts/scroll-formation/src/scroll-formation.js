/*!
 * scroll-formation — Fastidious parts library
 * Adapted from "On-Scroll Image Layout Animations" (Layouts 01 and 02) by Codrops (MIT),
 * https://github.com/codrops/ScrollBasedLayoutAnimations
 * Copyright (c) 2009 - 2022 Codrops. See LICENSE.
 * Changes: one function for any pair of layouts the host writes in its own CSS; the part pins its own
 * wrapper, never the host's element; no Lenis, so the page keeps native scrolling; filter is never
 * animated (transform and opacity only); inline styles are restored on rebuild and teardown; resize
 * rebuilds only when the width changes on touch screens; reduced motion shows one formation, still.
 */
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';

gsap.registerPlugin(Flip, ScrollTrigger);

const DEFAULTS = {
  itemSelector: '.sf-item',       // the pictures or cards that move
  captionSelector: '.sf-caption', // optional words outside .sf-layout; they fade in as the change lands, never scale
  layoutSelector: '.sf-layout',   // the element whose class switches between the two formations
  toClass: 'sf-to',               // the class that holds the second formation in the host's CSS
  distance: 300,                  // scroll distance of the change, % of the viewport height, while pinned
  mobileDistance: 200,            // the same below 48em, where a long pin feels stuck
  start: 'center center',
  stagger: 0.04,                  // 0 moves every item together
  ease: 'power2.inOut',
  scale: true,                    // Flip by scale (cheaper) rather than by width and height
  props: 'opacity',               // further properties read from the two layouts; never filter
  reduced: 'to',                  // which formation reduced motion shows: 'to' (where the story lands) or 'from'
};

export function mountScrollFormation(formation, cfg = {}) {
  const opts = { ...DEFAULTS, ...cfg };
  const layout = formation.querySelector(opts.layoutSelector) || formation;
  const moving = () => [...layout.querySelectorAll(opts.itemSelector), ...formation.querySelectorAll(opts.captionSelector)];
  const items = () => [...layout.querySelectorAll(opts.itemSelector)];
  const captions = () => [...formation.querySelectorAll(opts.captionSelector)];
  const kept = moving().map((el) => el.getAttribute('style'));
  const restore = () => moving().forEach((el, i) => (kept[i] === null ? el.removeAttribute('style') : el.setAttribute('style', kept[i])));
  const narrow = window.matchMedia('(max-width: 48em)');
  const mm = gsap.matchMedia();

  const build = () => {
    const els = items();
    layout.classList.add(opts.toClass);
    const state = Flip.getState(els, { props: opts.props });
    layout.classList.remove(opts.toClass);
    const distance = narrow.matches ? opts.mobileDistance : opts.distance;
    const tl = Flip.to(state, {
      ease: opts.ease,
      scale: opts.scale,
      simple: true,
      stagger: opts.stagger,
      scrollTrigger: {
        trigger: formation,
        start: opts.start,
        end: `+=${distance}%`,
        pin: formation,
        scrub: true,
      },
    });
    // Words are never scaled (scaling distorts letters); they arrive as the pictures settle.
    const words = captions();
    if (words.length) {
      const d = tl.duration();
      tl.fromTo(words, { opacity: 0 }, { opacity: 1, duration: d * 0.3, ease: 'none' }, d * 0.7);
    }
  };

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    let ctx = gsap.context(build);
    let width = window.innerWidth, height = window.innerHeight, timer = 0;
    const onResize = () => {
      const touch = window.matchMedia('(pointer: coarse)').matches;
      if (window.innerWidth === width && (touch || window.innerHeight === height)) return;
      width = window.innerWidth; height = window.innerHeight;
      clearTimeout(timer);
      timer = setTimeout(() => { ctx.revert(); restore(); ctx = gsap.context(build); ScrollTrigger.refresh(); }, 200);
    };
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); clearTimeout(timer); ctx.revert(); restore(); };
  });

  mm.add('(prefers-reduced-motion: reduce)', () => {
    if (opts.reduced === 'to') layout.classList.add(opts.toClass);
    return () => layout.classList.remove(opts.toClass);
  });

  formation.classList.add('sf-ready');
  return { destroy: () => { mm.revert(); restore(); formation.classList.remove('sf-ready'); } };
}
