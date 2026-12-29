# The quick route

One sitting from brief to a checked first version. It asks once, decides the rest and says what it decided. It is a first version made to the house bar in a narrower scope, and it can be taken up by the full route later without starting again.

## When to use it

- The person asks for it: "quick", "a first version", "just show me something", `/fastidious quick ...`.
- The job is one page or one screen, and nobody has asked for an identity.

Offer the full route instead when the job is a brand, a rebrand, a campaign or anything where being wrong is expensive to undo. Say so once, then do as they ask.

## The steps

1. **Read what earlier jobs learned**: the opening steps of `give-back.md`. Then **ask once.** One message, five lines at most: who it is for, what they should do or feel, the real facts to use, anything to follow or avoid, and which personality Fastidious should have (offer "the white glove" as the default for the quick route). If they answer none of it, go on with assumptions.
2. **Write `BRIEF.md`**, half a page: the frame in one sentence, the one idea, what the idea rules out, facts given, `[fill in: what]` for facts missing, and assumptions marked as such. Never invent proof.
3. **Offer three directions, each two lines**, that differ in idea and not only in colour. `python3 fastidious/scripts/catalogue.py "<the job>"` gives three looks to argue with; add the idea yourself. `python3 fastidious/scripts/kin.py avoid` shows what earlier pages have used up. Recommend one. If the person has said not to ask, take the recommended one and record the other two in `BRIEF.md`.
4. **Set the tokens.** Colours come from the subject's own world, and the page and its pictures share them (`colour-director/scripts/picture.py`). Faces come from the catalogue's pairings (`catalogue.py --use style/palette/pairing` prints the CSS) or from `font-registry`, which holds the loading links. Check the palette before using it: `python3 colour-director/scripts/palette.py check tokens.json`.
5. **Build it whole**, with real copy, at phone and desktop widths, with one signature moment that performs the idea. Quick narrows the number of sections, never the finish: a page that sells or shows something still meets `the-standard.md`, with its pictures made or found first (`asset-director/references/picture-recipes.md`). Use `interface-director` when people do something on the screen.
6. **Run the gates.** These are never skipped, because they are the difference between quick and careless:
   - `python3 fastidious/scripts/gates.py <site folder>` runs the scan for tells, text contrast, the interface check and the standard together, and saves pictures at 390 and 1440 pixels wide.
   - Look at the pictures and fix what you would be embarrassed by.
7. **Enhance it.** Follow `enhance-loop.md` for the signature moment, the main task and everything a visitor touches on the way to it, until none of them scores below 2 and the signature moment scores 3. Quick means fewer things, each finished. Run the gates again.
8. **One fresh critic.** Give a separate agent the pictures, the brief and `default-detector/references/tells.md`, and ask: does this look like a model made it, and what is weakest? Mend what it finds. If no separate agent is available, say the critic did not run.
9. **Hand over** in a few lines: the idea, the assumptions to confirm, what each gate said, and what the full route would add. Write `STUDIO-STATE.md` with `Route: quick`, the choices made and the stages not run.
10. **Give back.** Run `give-back.md`. Quick work teaches the next job too.

## What it leaves out

The frame study, sign system, references, options at every fork, six-register rationale, full audits, recipe and presentation work. It leaves these out because the person asked for a first version, never because Fastidious decided to. Say so at hand-over. Never describe quick work as having passed the studio test.

## Moving up

`studio-conductor` reads `STUDIO-STATE.md`, takes `BRIEF.md` as the first draft of `FRAME.md` and `POSITIONING.md`, and begins at the first stage not run.
