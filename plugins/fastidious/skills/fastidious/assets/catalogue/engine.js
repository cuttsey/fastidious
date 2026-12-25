/* The catalogue's search. The same thing as scripts/catalogue.py, line for line: tests/test_catalogue.py compares them. */
(root => {
  const NOISE = new Set(("a an and the of for with in on to that this it is by from our we my your at as or be who want need make making made " +
    "website site page web landing app home design brand new small people business company something feel feels looks look " +
    "design grid type visual field guide single colour print style information paper").split(' '));
  const NOT = new Set(['not', 'no', 'without', 'never', 'avoid']);
  const split = t => t.toLowerCase().match(/[a-z0-9]{2,}/g) || [];
  const forms = w => w.endsWith('s') ? [w, w.slice(0, -1)] : [w];
  const uniq = a => [...new Set(a)];

  root.fdCatalogue = D => {
    const tagged = new Set(Object.values(D.tags).flatMap(v => v.words));
    for (const v of Object.values(D.tags)) v.set = new Set(v.words);

    function read(sentence) {
      const tags = new Map(), plain = [], against = []; let off = 0;
      for (const w of split(sentence)) {
        if (NOT.has(w)) { off = 2; continue; }
        const hit = Object.keys(D.tags).filter(t => forms(w).some(f => D.tags[t].set.has(f)));
        for (const t of hit) {
          const weight = off ? -6 : D.tags[t].kind === 'subject' ? 5 : 4;
          tags.set(t, off ? Math.min(tags.get(t) ?? 9, weight) : Math.max(tags.get(t) ?? -9, weight));
        }
        if (!NOISE.has(w) && w.length > 2) (off ? against : plain).push(w);
        off = hit.length ? 0 : Math.max(0, off - 1);
      }
      for (const [t, w] of [...tags]) if (w > 0) for (const mood of D.tags[t].implies || []) if (!tags.has(mood)) tags.set(mood, 1);
      return { tags, plain, against };
    }

    const textOf = x => [x.id, x.name, x.suits, x.from, x.display?.family, x.body?.family, ...(x.traits || [])].filter(Boolean).join(' ');
    const named = s => uniq(split(s.id + ' ' + s.name)).filter(w => w.length > 3 && !NOISE.has(w) && !tagged.has(w));
    const same = (a, b) => a === b || (a.length > 5 && b.length > 5 && a.slice(0, 6) === b.slice(0, 6));

    function tie(sentence, id) {
      let h = 2166136261;
      for (const c of new TextEncoder().encode(split(sentence).join(' ') + '/' + id)) h = Math.imul(h ^ c, 16777619) >>> 0;
      return h;
    }

    function score(x, { tags, plain, against }) {
      let n = 0; for (const [t, w] of tags) if (x.tags.includes(t)) n += w;
      const has = new Set(split(textOf(x)).flatMap(forms)), hit = w => forms(w).some(f => has.has(f));
      n += 2 * plain.filter(hit).length - 8 * against.filter(hit).length;
      if ('avoid' in x) {
        const bad = new Set(split(x.avoid).flatMap(forms));
        n -= 3 * plain.filter(w => forms(w).some(f => bad.has(f))).length;
        if (plain.some(w => named(x).some(m => same(w, m)))) n += 14;
      }
      return n;
    }

    const search = (sentence, shelf) => {
      const asked = read(sentence);
      return D[shelf].map(x => ({ x, n: score(x, asked), t: tie(sentence, x.id) })).sort((a, b) => b.n - a.n || a.t - b.t);
    };
    const apart = (a, b) => { if (a < 0 || b < 0) return a !== b ? 180 : 0; const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

    function directions(sentence) {
      const asked = read(sentence), { tags } = asked, ranked = search(sentence, 'styles');
      const chosen = [ranked[0].x];
      chosen.push(ranked.find(r => r.x.family !== chosen[0].family).x);
      const families = chosen.map(s => s.family);
      const energy = Math.max(tags.get('quiet') ?? 0, tags.get('loud') ?? 0) > 1;
      const flip = energy ? null : { quiet: 'loud', loud: 'quiet' }[chosen[0].energy];
      const rest = ranked.filter(r => !families.includes(r.x.family));
      chosen.push((rest.slice(0, 6).find(r => r.x.energy === flip) || rest[0]).x);
      const out = [];
      for (const style of chosen) {
        const fit = x => {
          let n = score(x, asked) + (x.styles.includes(style.id) ? 7 : 0) + uniq(style.tags).filter(t => x.tags.includes(t)).length;
          if ('dark' in x) {
            if (!tags.has('dark') && !tags.has('light') && style.ground !== 'any' && (style.ground === 'dark') !== x.dark) n -= 8;
            for (const m of out) { if (apart(m.palette.hue, x.hue) < 35) n -= 6; if (m.palette.id === x.id) n -= 100; }
          } else for (const m of out) if (m.pairing.id === x.id) n -= 100;
          return n;
        };
        const pick = shelf => D[shelf].map(x => ({ x, n: fit(x), t: tie(sentence, x.id) })).sort((a, b) => b.n - a.n || a.t - b.t)[0].x;
        const mix = { style, palette: pick('palettes'), pairing: pick('pairings') };
        mix.because = [...tags].filter(([t, w]) => w > 1 && [style, mix.palette, mix.pairing].some(x => x.tags.includes(t))).map(([t]) => t);
        out.push(mix);
      }
      return out;
    }
    return { read, search, directions };
  };
})(typeof window === 'undefined' ? globalThis : window);
