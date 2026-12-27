# Tells: what makes work look as if a model made it

A tell is a default that nobody chose. Left without direction, models settle on one house style: in the words of the people who catalogued it, a "consistent default house style" that is "persistent" and close to Anthropic's own branding ([Northeast Times, reporting The New Yorker](https://northeasttimes.com/2026/07/31/ai-design-tools-are-making-every-website-look-the-same/)). The model cannot see its own biases, so they have to be written down for it ([Nate Parrott on Behind the Craft](https://creatoreconomy.so/p/how-to-fix-ai-slop-with-claude-design-nate-parrott)). This file is that list. It began with Benjamin Williams' seven tells ([LinkedIn](https://www.linkedin.com/posts/the55guy_your-creative-looks-like-claude-ugcPost-7528718007997669376-8a6M/); his studio's fuller do-not guide is at [55 Knots](https://55knots.com.au/claude-design-guide)), whose fix is the one this skill makes a gate: tell the model what not to use before it starts, because a do-not list does more than a clever prompt.

A tell is not banned outright. It is allowed when the subject or a named reference asks for it and `DESIGN-RATIONALE.md` says so. What is never allowed is the default by accident. The test is the one every source ends on: does this look like Claude made it?

## The catalogue

Each tell has a permanent T- number. **Hard** tells must go. **Soft** tells need a written reason to stay. `scripts/tells.py` finds the ones marked *scan*; the fresh critic finds the rest by looking at the rendered page.

### Colour

| ID | Tell | Kind | Found by | Do instead |
|---|---|---|---|---|
| T-01 | Warm off-white or cream ground, roughly #F4F1EA to #EDE7D8 ([Roughworks](https://roughworks.ca/blog/claude-design-may-2026-impact/)) | soft | scan | A ground taken from the subject: pure white, a real mid-tone, the colour of a material. Say why |
| T-02 | Framework purples and indigos (Tailwind's #6366f1 family), blue-to-purple gradients, and the stock pairing of cream with terracotta or rusty orange ([Slopstrap via DEV](https://dev.to/alanwest/how-to-make-your-website-not-look-ai-generated-9-tells-from-slopstraps-css-3a73), [wrightmode](https://wrightmode.substack.com/p/everything-claude-design-makes-looks)) | soft | scan | Colours drawn from the logo, the product or the photography, checked on Coolors |
| T-19 | The three-tone palette: near-white, near-black and one accent that "never quite earns its place" ([Syrens](https://syrens.com/insights/claude-ification-of-design)); or black with a single neon pop | soft | critic | Give every colour a job, and let the subject's own colours lead |
| T-18 | "Tasteful, slightly askew primary colours" and desaturated, mid-century hues (Celine Nguyen, via The New Yorker) | soft | critic | A palette built from the subject's own material and photography |
| T-03 | Glowing orbs, blurred blobs, neon glows under rounded panels, a dark ground with a grid overlay | hard | scan | Real content where the glow was: a photograph, a product, a specimen |
| T-31 | The marigold action colour: a yellow near #F0B51C to #FFC620 on the buttons, usually with near-black words. It passes every contrast test and is on no list of clichés, so models settle there once purple, terracotta and neon are ruled out. In our first blind test it was in eight of nine builds, by three different makers | soft | scan | A hue only this subject would own. Run `kin.py avoid` |

### Type

| ID | Tell | Kind | Found by | Do instead |
|---|---|---|---|---|
| T-06 | Oversized soft serif display (Fraunces, Playfair, Instrument Serif, GT Sectra) at a tight 0.9 line-height over a humanist sans body (Roughworks); serif-only pages (Parrott) | soft | scan | A face from `font-registry` chosen for what its features mean, set with custom weight and tracking |
| T-07 | Default-associated faces carrying the identity alone: Inter, Roboto, Poppins, Montserrat, Open Sans, DM Sans, Geist; and the two default deck fonts, Bebas Neue bold with Instrument Serif, which "every AI deck has" (Williams) | soft | scan | Pair with a distinctive display face, or choose another |
| T-12 | The one fancy word: a clean headline whose last word or two flip to a serif, often italic and in the accent colour, or highlighted or underlined by hand (Williams, Slopstrap, The New Yorker) | hard | scan | One face per headline |
| T-08 | The dash eyebrow: a short line, then tiny spaced-out capitals above the headline, on every section "whether the section needs one or not" (Williams, Syrens, The New Yorker) | soft | scan | Label only where the reader needs it |
| T-09 | Monospace for numbers and labels everywhere (Hacker News commenters, via The New Yorker) | soft | scan | Mono only for code or data a reader compares |
| T-05 | Gradient-filled headline text | hard | scan | Solid type; emphasis by weight, size or place |

### Layout and components

| ID | Tell | Kind | Found by | Do instead |
|---|---|---|---|---|
| T-20 | The centred hero: one balanced line, a pill button and a faint gradient blur doing the emotional work (Syrens); everything centred (wrightmode) | hard | critic | A composition that comes from the content |
| T-21 | Every section in a rounded card with a soft shadow; bento grids; the same card for pricing, prose and FAQ (Slopstrap, wrightmode) | hard | critic | Vary the form with the content |
| T-10 | Large radii on everything; pill buttons (Slopstrap) | soft | scan | One radius that suits the brand |
| T-04 | Frosted glass cards with hover lift on a flat page | hard | scan | Solid surfaces with a visible edge |
| T-11 | The one-sided border: a coloured line down one edge of a card or callout, left, right, top or bottom (Williams, Parrott, Slopstrap, wrightmode) | soft | scan | A label or tint, and fewer callouts |
| T-22 | Thin newspaper rules with dense columns as the whole structure; generous padding between ruled sections (wrightmode, Roughworks) | soft | critic | Rules only where they organise something the reader uses |
| T-17 | Dots and markers everywhere: bullets, circle markers, and above all the pulsing or glowing dot before a label ("live now"), worse inside a pill (Williams, 55 Knots, Lucas Gelfond via The New Yorker) | soft | scan | Mark only what is marked; never a live dot without a live source |
| T-14 | Ticker and marquee bars | soft | scan | Only for content that really streams |
| T-28 | "01 / 02" in the header or footer: brand name bottom left, slide count bottom right, on carousels and decks where the platform already shows position (Williams) | soft | scan | Drop the counter, or make the numbering mean something |
| T-29 | Icons in tinted tiles: a soft-coloured rounded square behind every icon (55 Knots) | soft | scan | The icon alone, at the size the text needs, or no icon |
| T-30 | Stops at layout: components that look finished but whose states snap, with no motion when a price changes, a tab moves, a badge appears, a dialog opens or a submit fails ([Jakub Antalík](https://www.linkedin.com/posts/jakubantalik_some-real-examples-of-desloping-ui-interactive-ugcPost-7523068178365612033-K-BG/), [transitions.dev](https://transitions.dev/builder.html)) | soft | critic | Audit every state for motion from one motion system, with a reduced-motion fallback (`motion-choreographer`, `emil-design-eng`) |
| T-32 | The family resemblance: a maker's pages share their colours, faces, corners or layout, though no single page looks wrong | hard | `kin` gate | Change the shared choice. Judge every new page beside the last ten |
| T-33 | Two logos: the first screen draws the brand's name, and the header types it in another face, repeats it at the same moment or never shows it | hard | `standard` gate | One drawing everywhere, one place at a time (`parts/homing-mark`) |
| T-23 | Decks: a bright opener, three declarative bullets, the four-rectangle market slide and a centred "our move" close (Matt Ström-Awn, via The New Yorker) | hard | critic | Build each slide from its argument |
| T-24 | Dashboards of nested rounded outlines (David McGillivray, via The New Yorker) | hard | critic | Hierarchy from type and space |

### Words, proof and imagery

| ID | Tell | Kind | Found by | Do instead |
|---|---|---|---|---|
| T-16 | Copy that hedges in one cadence; headlines that open on a marketing verb; em dashes and the "not X, it's Y" shape (Syrens, wrightmode; `copy-director`) | hard | scan | A voice that sounds like one person at one time |
| T-15 | Invented proof: unsourced stats, logo walls of non-customers, made-up testimonials, "new" pills and status dots (Slopstrap) | hard | scan | Source it or cut it; leave a marked placeholder rather than invent |
| T-13 | Emoji as icons | hard | scan | One icon set, or none |
| T-25 | Stock photographs of smiling people at laptops; a gradient where a photograph should be (wrightmode, Syrens) | hard | critic | Real photography at Unsplash or Death to Stock quality, or the subject's own images |

### Process tells

| ID | Tell | Kind | Found by | Do instead |
|---|---|---|---|---|
| T-26 | Too neat: every edge tidy, nothing awkward. The neater the design, the more it read as machine-made (wrightmode) | soft | critic | Keep one deliberate friction (Syrens) and something specific only this subject would have |
| T-27 | The same libraries' look (shadcn, Radix) left unthemed (The New Yorker) | soft | critic | Theme from the brand's tokens, or use parts from the Fastidious library |

## When a tell is the right call

Two of the six character portfolios in `fastidious/references/character-portfolios.md` use tells on purpose, and are better for it. [Rinat Seif](https://seifrinat.com) sets a warm off-white ground, tracked mono capitals and one red accent (T-01, T-08, T-09, T-19), because the whole site is a printed marking sheet: the ground is paper, the labels are form fields, the red is stamp ink, and the page later floods red as you dive into the ink. [Greg Skriloff](https://gregskril.com) uses a cream ground with one blue (T-01, T-19), because everything is drawn in one pen line that runs down the page from his self-portrait. In both, a single idea explains every default it borrows, and something no model would produce sits on top. That is the bar for keeping a soft tell: the subject must explain it, in writing, and the page must carry something only this subject could have.

## Why the defaults happen, and the counter-moves

The sources agree on the cure. Fastidious already does most of it; the detector makes the rest a gate.

1. **Write the biases down.** The model does not know them (Parrott). This catalogue is the list; keep a project's own additions in its `DESIGN-RATIONALE.md`.
2. **Give context before style.** Screenshots, references and past work first; wireframes and flows before fonts and colours (Parrott). In Fastidious that is framing, `reference-curator` and `interaction-minimum-designer` before the brand system styles anything.
3. **Steal the structure, never the look** (wrightmode). Borrow how a great reference is organised; fill it with the subject's own material.
4. **Five options, then remix** (Parrott). Several directions with different type, colour and style; keep the parts that work and ask for five more. `option-ledger` records them.
5. **Theme constraints in code beat rules in prompts.** A build-time palette that cannot produce off-brand colours holds when the model forgets (Slopstrap). Set tokens first; review for arbitrary values.
6. **A separate critic.** A second agent that builds nothing compares the page with the reference and the brand rules, checks this list and asks the one question; fix and recheck, at most four rounds, then show the person with what is left listed (wrightmode).
7. **Judgment over novelty.** Gimmicks are their own tell; the aim is decisions a model would average away (Syrens).
