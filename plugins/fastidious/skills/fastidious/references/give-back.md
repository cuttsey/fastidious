# Give back

The last step of every route. A finished job that teaches Fastidious nothing leaves the next one starting from the same place. This step is what makes the work compound.

Everything here is kept in `~/.claude/fastidious/`, outside the project, so the next job finds it whatever folder it starts in. It is private to this machine and never leaves it. Leave client facts, names and pictures out unless the person says they may be kept.

## Two loops, pulling against each other

- **Craft is reinforced.** Recipes, references, parts and what held in the world carry forward, so each job starts higher.
- **Looks are balanced.** `kin.py` remembers colours, faces and layouts so the next job cannot repeat them.

Both are needed. Reinforcement alone turns every page into the last good one. Balance alone starts from nothing each time. Where they disagree, `kin` wins on how a page looks and the recipe wins on how it is made.

## At the end of every job

| Step | Do | Loop |
| --- | --- | --- |
| 1 | `python3 fastidious/scripts/kin.py remember site/ --name "<job>"` | Balancing |
| 2 | Open `recipe-compiler`. When the work has final sign-off, compile it, replay it and shelve it. Quick work has no sign-off, so write "not compiled: quick route" | Reinforcing |
| 3 | Open `taste-library`, "Keep the bar rising". Offer the best new reference for the personal library and retire the weakest. The person decides | Both |
| 4 | Open `parts-librarian` with anything built here that is good enough to reuse. What passes its gates goes on the shelf in `~/.claude/fastidious/parts/`. A technique that was wanted and missing gets one line in `~/.claude/fastidious/parts/WANTED.md` | Reinforcing |
| 5 | Any new tell a critic or the person named: one line in `~/.claude/fastidious/tells.md`, with its fix, for `default-detector` | Balancing |
| 6 | One lesson, in a sentence, in `~/.claude/fastidious/LESSONS.md`: what took the most rounds, and what would have found it sooner | Reinforcing |
| 7 | One to three questions only the world can answer, from register 4 of the rationale: `python3 fastidious/scripts/outcomes.py ask`, each about a named recipe, part or decision | Reinforcing |

A step with nothing to add says so in `STUDIO-STATE.md`. Offer to report a tell or a wanted part to the Fastidious project; never send anything without a yes.

## At the start of every job

1. `python3 fastidious/scripts/outcomes.py due`. Put what is due to the person in one short message: what did visitors do, what did the client say? Record each answer with its source. Mark what held as proven in its index, and change or retire what did not. No answer is not a yes: leave it open and carry on.
2. Read `~/.claude/fastidious/LESSONS.md` and `~/.claude/fastidious/tells.md`, when they exist.
3. Read `~/.claude/fastidious/recipes/INDEX.md` and `~/.claude/fastidious/parts/INDEX.md`, when they exist. Offer up to three recipes in the same niche or register, proven ones first. A recipe lends its structure and craft. The idea, colours, faces and pictures come from the new subject.
4. Run `python3 fastidious/scripts/kin.py avoid`.
