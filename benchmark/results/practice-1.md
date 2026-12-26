# Practice run 1, 25 December 2026

Three practice briefs, three entries, nine builds, one judge. **It supports no claim about any entry.** It exists to find what Fastidious should mend.

## Votes

Each pairing was judged on three briefs, twice each with the sides swapped. The judge gave the same answer both times in all nine match-ups, so there are nine separate results here, not eighteen.

| Match-up | Heritage club | Booking tool | Operations screen |
| --- | --- | --- | --- |
| Fastidious and plain Claude | Fastidious | Fastidious | Fastidious |
| Fastidious and UI UX Pro Max | Fastidious | Fastidious | Fastidious |
| Plain Claude and UI UX Pro Max | Plain Claude | Plain Claude | UI UX Pro Max |

The 95% interval for Fastidious against each rival is 61% to 100%. That treats the swapped votes as independent, which they are not, so the true uncertainty is wider.

## Cost over the three briefs

| Entry | Build time | New tokens, in and out | Cached tokens read again |
| --- | --- | --- | --- |
| Fastidious | 56.9 minutes | 1,317,839 | 17,663,484 |
| Plain Claude | 34.0 minutes | 792,663 | 4,328,137 |
| UI UX Pro Max | 27.6 minutes | 758,107 | 5,949,986 |

## Accessibility faults counted by axe-core

| Entry | Heritage club | Booking tool | Operations screen |
| --- | --- | --- | --- |
| Fastidious | 0 | 0 | 9 |
| Plain Claude | 0 | 0 | 5 |
| UI UX Pro Max | 1 | 0 | 50 |

All are one rule, WCAG 2.5.3, Label in Name: the spoken name leaves out the words on the control. Fastidious lost to plain Claude here, and its own checker had not looked for the fault.

## What limits this run

- The judge maintains Fastidious and may have recognised its habits.
- One judge, who gave no reasons.
- The builders were agents within one session. They could see that other skills were installed. Their records show that none was used.
- Agents could not start agents of their own, so Fastidious ran without its independent critic.
- Nobody could generate images or video.
- Two pages load a typeface from a host that the voting page cannot reach. The same file was placed beside them there.

## What changed because of it

- `interface-check.js` fails the fault above and finds the same nine controls. `interface-director` teaches how to avoid it.
- Fastidious took 1.7 times the build time and new tokens of plain Claude. `practice-2.md` records the work on that.
