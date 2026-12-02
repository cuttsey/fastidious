# The studio benchmark

The client work of thirteen studios defines the quality expected from every Fastidious output: a brand, a site, a part, a mock-up, a brand book, a deck or a film. The benchmark is their work, every identity, site, product, campaign and film in their portfolios, not the studios' own websites. A studio's site is only sometimes representative of its best work, so it is never the comparison.

`benchmark-works.md` inventories that work: 507 pieces, each with a permanent `B-` ID, a type and a link to its case study, mirrored in `benchmark-works.json` for scripts. It is a bar, not a look. Nothing in it is a template, and nothing is copied: no layouts, names, marks, assets or copy.

## The studio test

Before any output is shown to the person as finished, and again at the Assure gate:

1. **Pick the comparison.** From `benchmark-works.md`, choose two or three works of the same kind as the output (a fintech rebrand for a fintech rebrand, an immersive campaign site for an immersive campaign site), from at least two studios. Prefer works already studied; study any that are not (see "Studying a work").
2. **Look at them.** Open each case study, and the live client site or product where there is one, in a real browser. Take full-scroll screenshots.
3. **Set them side by side.** Look at the rendered output, never its code or its description, next to those screenshots at the same size.
4. **Ask one question.** Could this output sit among these works without being the weakest? Judge the idea, the system behind it, the type, the colour, the motion, the imagery and the presentation, in that order.
5. **Return it if not.** Name what falls short, the `B-` work it fell short of and the stage that owns the gap, then send it back. "Clean and correct" is not a pass; neither is "good for AI".
6. **Record the verdict.** Log the `B-` IDs, the verdict and the reason as a `D-` decision through option-ledger, and in `DESIGN-RATIONALE.md`.

The test applies at every scale. A single hover state, slide or icon is held to the same bar as a whole site.

## Studying a work

A work in the inventory is listed, not yet understood. To study one: open its case study and every live site or product it links to, look at full-scroll screenshots on desktop and mobile, then add an entry under "Studied works" in `benchmark-works.md` in the form of `detail-craft/references/exemplars.md` (the idea it performs, the details worth learning, what not to take) and set `studied` to true in `benchmark-works.json`. Annotate in your own words; never paste the studio's copy.

## What the benchmark sets

Read across the inventory, the work holds these standards. An output that misses any of them is not finished. Each will sharpen as works are studied.

1. **A system, not a set of pieces.** Identities that hold their character across hundreds of applications, markets and lines of business (Koto's Amazon and Instagram, Porto Rocha's W Hotels and Tinder, Studio Dumbar's Dutch Government and NS).
2. **Motion as part of the identity.** Brands designed to move from the start, through animation systems, sound and code (Studio Dumbar's Utah Jazz seasons and DEMO festivals, Bleed's ORF 1 and Sanity, Holographik's motion-led identities).
3. **One idea, carried everywhere.** Each work performs a single thought through name, mark, words and behaviour (Ragged Edge's Granola and Wise, Verve's Inbox Monster, HOW+HOW's Meteoric).
4. **Technology in service of the idea.** WebGL, 3D, AI and AR appear only when the concept needs them (Phantom's Home Truths, AI Compass and Loop Virtual Try-On).
5. **Identity, product and site from one hand.** Brand, interface and build designed together and to the same precision (Bakken & Bæck's Sierra and Lassie, Bleed's Sbanken and Morrow, Twenty Nine's Mirror and Stripe Apps).
6. **Range of register.** The same bar holds for a museum, a bank, a festival and a chocolate shop (Studio Dumbar's Van Gogh Museum, Bleed's Sbanken, Porto Rocha's Sundance, Analogue's Tony's Chocolonely).
7. **Type with a point of view.** Custom or carefully chosen typefaces that carry the brand (Studio Dumbar's Google Sans Flex, Twenty Nine's IBM Plex, Bleed's ORF 1 and Expo typefaces).
8. **Shown in the world.** Work presented on real devices, in real places and on real products, with film first.
9. **Outcomes stated plainly.** Results given as real, checkable facts. In Fastidious every figure comes from `FACTS.md`; none is invented.

## The studios

| ID | Studio | Base | Works | Strongest at |
|----|--------|------|-------|--------------|
| L-102 | [Holographik](https://holographik.co/work) | Zagreb | 7 listed (partial) | Brand, motion and 3D as one system |
| L-103 | [Twenty Nine](https://www.xxix.co/work) | New York | 63 | Positioning, product and ecommerce; typography |
| L-104 | [Porto Rocha](https://www.portorocha.com) | New York and London | 50 | Large identity systems; culture and institutions |
| L-105 | [Bakken & Bæck](https://bakkenbaeck.com/work) | Oslo | 20 | Brand, web and product for technology and AI companies |
| L-106 | [Phantom](https://phantom.land) | London and Auckland | 93 | Immersive, playable and AI-led experiences and campaigns |
| L-107 | [Verve](https://verveagency.com/work) | Amsterdam and The Hague | 21 | Strategic rebrands for technology and fintech |
| L-108 | [HOW+HOW](https://how.studio/work) | London and Los Angeles | 34 | Verbal and visual identity for challengers and scale-ups |
| L-109 | [ToyFight](https://toyfight.co/work) | UK | 2 listed (partial, of 30) | Playful, original brand and digital work |
| L-110 | [Analogue](https://www.analogueagency.com/cases-overview) | Amsterdam | 38 | Websites and identities for design-led product brands |
| L-111 | [Ragged Edge](https://raggededge.com/partnerships/everything) | London | 30 | Rebrands tied to measurable business results |
| L-112 | [Studio Dumbar](https://studiodumbar.com/work) | Rotterdam | 79 | Identities in motion, sound and code; public institutions |
| L-113 | [Bleed](https://bleed.com/work) | Oslo | 33 | Identity, design system and UX together; culture and technology |
| L-114 | [Koto](https://koto.com/work) | Los Angeles, New York, London, Berlin and Sydney | 37 | Global brand transformations |

## Which works to compare

| Output | Start with |
|--------|------------|
| Brand identity, rebrand, mark | Koto, Porto Rocha, Ragged Edge, Verve, HOW+HOW, Studio Dumbar |
| Brand book and applications (`supermock`) | Porto Rocha, Koto, Studio Dumbar, Bleed |
| Brand or marketing website | Analogue, Bleed, Twenty Nine, Bakken & Bæck, Holographik |
| Immersive, scroll-driven or WebGL build | Phantom, ToyFight, Holographik |
| Product, platform or app interface | Bakken & Bæck, Bleed, Twenty Nine |
| Motion, showreel or film | Studio Dumbar, Holographik, Bleed |
| Typeface or type system | Studio Dumbar, Twenty Nine, Bleed |
| A single part, component or interaction | The studied work that uses the closest interaction |

## Keeping the inventory current

- Two portfolios load their index in script and are only partly listed: ToyFight (2 of 30) and Holographik (7, with more behind "View more"). Complete them in a real browser before relying on those studios.
- Re-run the inventory each quarter. New works take the next free `B-` ID; a work a studio removes is marked retired, never renumbered.

## Never

- Use a studio's own website as the comparison.
- Copy a work's identity, layout, assets or copy, or recreate a studio's combination of parts.
- Cite a work as a benchmark without having looked at it.
- Lower the bar because the output is small, early or internal.
- Treat a pass on accessibility, performance or the premium bar as a pass on this test. They are checked separately.
