---
name: default-detector
description: Use before any page, deck, graphic or component is shown as finished, and whenever work might read as AI-made. Finds the tells of a model's default house style with a static scan, then has a fresh critic look at the rendered work and ask whether Claude made it.
---

# Default detector

Work made with a model drifts towards one look: cream ground, a soft serif headline, one muted accent, tracked-out eyebrows over every section, mono numbers, rounded cards, a glow in the corner. People now spot it on sight, and when they do they judge the work as cheaper, whether or not it is good. The model cannot see its own defaults, so this skill names them and checks for them.

The catalogue of tells, each with a permanent T- number, its sources and what to do instead, is `references/tells.md`. Read it before designing anything, not only before checking.

## When it runs

- **Before design starts:** read the catalogue so the defaults are known before the first option.
- **Before anything is shown as finished:** run the full check below. It sits in the Assure phase before the studio test: work that still reads as a default cannot pass among the benchmark works.
- **On request:** "does this look AI-made?", "deslop this", "remove the Claude tells".

## The check

1. **Scan.** `python3 scripts/tells.py page.html [styles.css ...]`. It reports every tell it can find in the source, with file, line and fix, and runs `copy-director`'s copy lint on the visible text. Hard tells fail the run.
2. **Fix or justify.** Remove each hard tell. A soft tell stays only if the subject or a named reference asks for it; write the reason in `DESIGN-RATIONALE.md` under the tell's number ("T-08 kept: the register labels come from the fight books' own plate captions, R-4").
3. **Fresh critic.** Start a separate agent that has not seen the work being made. Give it the screenshots of the rendered page at desktop and phone widths, the reference it should match, the brand rules and `references/tells.md`. It builds nothing. It lists every mismatch in layout, spacing, colour, type, amount of text and feeling, checks the catalogue's critic-only tells (T-18 to T-27 and T-30), and answers one question: **does this look like Claude made it?**
4. **Loop.** Fix the critic's list; the critic rechecks. Stop when it answers no, or after four rounds, and show the person the work with anything unresolved listed (method from [wrightmode](https://wrightmode.substack.com/p/everything-claude-design-makes-looks)).
5. **Record.** Log the run in `VERIFICATION-LOG.md`: scan result, critic rounds, tells kept with reasons.

A clean scan is never a pass by itself. Most of the worst tells (the centred hero, cards for everything, stock people, the too-neat finish) are only visible to eyes on the rendered page.

## What the critic weighs besides the list

- **Specific over neat.** The tidier the page, the more machine-made it can read. Look for one thing only this subject would have, and one deliberate friction.
- **Real material.** Real photography, real artefacts, real proof. A gradient where a photograph should be is a tell.
- **One voice.** Copy that sounds like one person writing at one time, not a hedged average.
- **Judgment, not novelty.** A gimmick added to look human is its own tell.

## Rules

1. Never invent proof to fill a gap. Leave a marked placeholder (`[TODO: real customer quote]`) and say so.
2. The catalogue grows. When a person or critic names a new tell, add it to `~/.claude/fastidious/tells.md` with its source and its fix, where an update cannot overwrite it, and read that file alongside the catalogue on every run. In the Fastidious repository itself, add it to the catalogue with the next T- number.
3. Tokens before prompts. Set the palette and type tokens first so off-brand values cannot appear; then review for hard-coded values that bypass them.
4. British English, sentence case headings, no em dashes.
