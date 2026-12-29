# Every stage

The stages of a one-page or one-screen job, in order, with the skill that owns each. The build card says how the work goes; this file makes sure none of it is missed. **Never skip, condense or merge a stage.** Each was made for a purpose, and a stage left out to save time or tokens is a fault in the work.

```bash
python3 fastidious/scripts/stages.py start   # writes STAGES.md, one row for each stage
python3 fastidious/scripts/stages.py check   # exit code 1 while any stage has no result
```

- Open the owner's `SKILL.md` when its stage begins, one at a time, and do what it says at the size of the job. Then write the result in `STAGES.md`: the file it made, or the decision in a line.
- **Always** means the stage runs on every job.
- **Test** means the stage starts with the question given. "Not needed: <reason>" is a result; an empty row is not. The reason is about the work, never about time, tokens or how good the page already looks.
- A stage can be small. It cannot be silent.

| Stage | Owner | Runs | What it settles |
| --- | --- | --- | --- |
| 1 | `model-switcher` | Always | Which mechanical steps go to a cheaper model. Nothing people will see does |
| 2 | `option-ledger` | Always | Numbers for every option, decision and output |
| 3 | `frame-shifter` | Always | The real problem |
| 4 | `positioning-strategist` | Always | One person, their pain, a promise no rival could make |
| 5 | `analogy-scout` | Always | Lessons from outside the category |
| 6 | `narrative-architect` | Always | The fit test, and the one idea |
| 7 | `interaction-minimum-designer` | Test: did the fit test choose a conventional page? | How every section and control answers |
| 8 | `sign-system-architect` | Always | What the work should mean |
| 9 | `identity-director` | Test: is there no finished logo to use? | The mark, motif and owned colour move |
| 10 | `colour-director` | Always | One set of colours, from the subject |
| 11 | `type-director` | Always | Faces whose history fits |
| 12 | `font-registry` | Always | Where those faces load from, never a basic one |
| 13 | `brand-system-architect` | Always | Tokens and voice |
| 14 | `taste-library` | Always | Three to five of the person's own references |
| 15 | `reference-curator` | Always | What is borrowed and what is rejected |
| 16 | `cast-director` | Always | Its need test: a character, a hero object or neither |
| 17 | `world-bible` | Test: will there be more than one picture? | One world for all of them |
| 18 | `copy-director` | Always | Every word |
| 19 | `interface-director` | Test: do people enter, compare or decide something? | The task, the data and every state |
| 20 | `component-librarian` | Always | What is reused, adapted or new |
| 21 | `iconography` | Always | Whether icons are needed, and which kind |
| 22 | `detail-craft` | Always | The showpiece, the moments, the cursor, scrollbar and hover |
| 23 | `motion-choreographer` | Test: did the fit test pass, or does any section follow the scroll? | The motion for each beat |
| 24 | `parts-librarian` | Test: does a moment need a part the library lacks? | A vetted part, or a wanted one logged |
| 25 | `asset-director` | Always | The pictures, film and sound |
| 26 | `blender-build` | Test: does the idea need a modelled object? | The object, from a script |
| 27 | `render-engineer` | Test: is there a showpiece scene? | Depth, film, 3D and shaders |
| 28 | `fastidious` | Always | The build, the gates, then the enhance loop to its stop test |
| 29 | `default-detector` | Always | The scan for tells, then a fresh critic |
| 30 | `mobile-auditor` | Always | Touch and small screens |
| 31 | `scroll-verifier` | Always | The whole page, section by section |
| 32 | `accessibility-performance-auditor` | Always | Final sign-off |
| 33 | `brand-book` | Test: will other people apply this brand? | The rules, with reasons |
| 34 | `supermock` | Test: will the work be presented to anyone? | The work shown in the world |
| 35 | `showreel-director` | Test: was a film asked for? | The film |
| 36 | `recipe-compiler` | Always | A tested recipe, as part of `give-back.md` |

The other two skills are `studio-conductor`, which leads when the job is bigger than a page, and `build-sequencer`, which orders its build stages.
