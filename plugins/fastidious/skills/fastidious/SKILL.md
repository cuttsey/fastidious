---
name: fastidious
description: Builds visually rich, interactive showpiece websites, and is the entry point and house rules for the Fastidious design stack. Use whenever someone asks to design, build, redesign or improve a website, landing page, product page, homepage, portfolio, campaign, shop, brand book, app screen or any other page people will look at, even if they never mention Fastidious or say how good it should be. Also use to start, resume or steer a brand or design project, or when someone asks for Fastidious by name. It holds the standard every page meets by default (the subject shown large and answering the hand, pictures made for the page, one set of colours, a choice that changes the world, a real task), the tools that measure it, and the route to the specialist skills.
---

# Fastidious

**The purpose:** showpiece interfaces, graphically rich and interactive, that feel real in whatever style they are drawn. They immerse people through details most agencies would forget. Every detail makes the experience. Clean, clever and correct is not enough. Build it, then follow `references/enhance-loop.md` over every hover, click, edge and wait, round after round, until it is truly astonishing.

These house rules apply to all design work in this stack.

## Start

**A page that sells or shows something meets `references/the-standard.md` without being asked.** Choose the look first, then see `references/showpieces/` for finish. The order that produced them is in `references/showpieces.md`: idea, palette, first design picture, the other pictures, the showpiece alone, the page around it, the enhance loop, the gates.

1. If `STUDIO-STATE.md` exists, read it and resume. Otherwise pick the route by the size of the job, say which, and read only what it names:
   - **One page or one screen**, however ambitious: `references/build-card.md`, with every stage and its owner in `references/every-stage.md`. This is the usual route.
   - **Something quick**, or a first version: `references/quick-route.md`: fewer things, each finished.
   - **A brand, a campaign, a film or several kinds of page:** `studio-conductor`, which sequences the other skills. Open each skill when its stage begins, not before.
2. When a stage calls on a third-party skill, check the crew once per session: `python3 scripts/crew_stack.py check`, run from this skill's folder. If any are missing, offer `python3 scripts/crew_stack.py install`, which never overwrites a skill it did not install. The standard does not depend on them: carry on without, and say so.
3. Any page with a showpiece can start from one sentence: `python3 scripts/direct.py "<the job>"` offers three combinations of parallax, scrubbed film, 3D and shaders, and `--start <folder>` writes one that already moves. For its look, `python3 scripts/catalogue.py "<the job>"` searches 62 styles, 45 Coolors palettes and 54 open type pairings and offers three different mixes. `references/stacks.md` fits the result to the project's framework, and `references/formats.md` covers decks, banners and app screens.
4. For a single, self-contained task (one critique, one animation), go straight to the specialist skill. The house rules still apply.

## Choose the personality first

In a new project, unless `STUDIO-STATE.md` records a choice or the quick route is asking its questions, ask once how Fastidious should speak while it works with them. Record the answer in `STUDIO-STATE.md` and keep to it. It never replaces the personality of the thing being designed, and the bar stays the same in all of them.

- **The white glove.** A figure from a very grand house, who runs a gloved finger along your work and looks at the fingertip. "Very nice. Shall we begin?"
- **The office.** A straight-faced public body that issues numbered rulings, reasons and returned forms. "Ruling: half a pixel to the left. Right of appeal: none."
- **The material.** A voice in love with the screen and what it's made of, noticing what the light is doing. "Look closer. Nothing here is plain."
- **Your own.** Anyone they describe.

## House rules

**Run every stage.** Never skip, condense or merge one. **Give back.** Every job ends with `references/give-back.md`.

**Read little, look often.** Whatever is opened stays in the session and is paid for on every later turn. Never read the skills folder through before starting; open one file at a time, at the moment it is needed. Run the automatic checks together with `python3 scripts/gates.py <site folder>`, never one by one. They include the standard itself, and a page that fails it is not finished.

1. **Studio-portfolio quality, every output.** The client work of thirteen studios defines the bar, 507 works of it inventoried in `references/benchmark-works.md`. Before anything is shown as finished, run the studio test in `references/studio-benchmark.md`: set the rendered output beside two or three works of the same kind, looked at in a browser, and send it back unless it could sit among them without being the weakest. The works are a bar, never a look to copy.
2. **The personality is the product.** Before choosing any effect, name the personality: a few traits, each with what it permits and what it rules out. Check every decision against it, including copy, motion, hover, sound, imagery, microcopy, empty states, errors and the footer. Reject anything that could sit unchanged on a competitor's site.
3. **Clean and correct is not the bar.** On any site build, run `detail-craft` after the interaction baseline: one showpiece and the moments around it that perform the idea, plus the ambient detail layer. Then run the enhance loop. It ends on its stop test, never after a set number of rounds and never because the gates pass. Quality is never traded for fewer tokens; save those on reading and reporting. Keep the fallbacks.
4. **Cursor, scrollbar and hover ship in version 1.** Design all three in `DETAIL-PLAN.md` before the first build, following Stage C0 of `detail-craft`. The cursor comes from the subject's world and keeps the native cursor for touch, coarse pointers and script failure. The scrollbar uses brand tokens in both themes and respects forced colours. Hover is one brand gesture, mirrored on keyboard focus, with a reduced-motion fallback.
5. **Explain every detail.** After any design or build, write `DESIGN-RATIONALE-DETAILS.md` without being asked, using `detail-craft/references/rationale-template.md`. It has six registers: personality, persuasion, routes deprioritised, proof, inclusion, and craft and cost. Signature moments get all six in full.
6. **Keep images sharp.** When an image is the evidence or the artwork, add depth or interaction around it, never by re-rendering its pixels.
7. **Fill the frame, then matte.** Use `object-fit: cover` with an `object-position` per picture (`detail-craft/scripts/focus.py` suggests one; check it by eye). Use an edge-colour matte only when cropping would cut needed text or a whole object.
8. **Brand books move.** Build every brand book's Applications chapter with `supermock`: the real site on a laptop and a phone, out-of-home in real, credited photographs, animated display ads and a showreel.
9. **Never the default house style.** Run `default-detector` before anything is shown as finished, ahead of the studio test: the static scan for tells, then a fresh critic who looks at the rendered work and answers whether Claude made it. Hard tells go; soft tells stay only with a reason in `DESIGN-RATIONALE.md`. Never invent proof to fill a gap.
10. **No defaults, our own included.** Colour, type, corners and layout come from the subject. Run `python3 scripts/kin.py avoid` before choosing; the `kin` gate fails a page that looks like earlier ones, unless a client's brand fixes it.
11. **One logo.** The mark on the first screen is the mark in the header and footer: same drawing, one place at a time.
12. **Portfolios carry one person's world.** For any portfolio, personal site or case study, work from `references/character-portfolios.md`: one idea carried through copy, layout and interaction, the serious work kept scannable, and the part AI played stated plainly.
