# Practice run 2, 25 December 2026

The same three practice briefs, built by Fastidious before and after its instructions were cut. Six votes, one judge. **It supports no claim about quality.** The "before" pages are the ones from `practice-1.md`; the "after" pages were built with the build card and `gates.py` (commit `227bc00`).

## Votes

Each pairing was judged twice with the sides swapped, with the same answer both times. There are three separate results here, not six.

| Brief | Preferred | Reason given |
| --- | --- | --- |
| Booking tool | After | "Less complicated, the broken type effect inherits the message" |
| Operations screen | After | "Simpler, cleaner, easier to read. Better illustrations" |
| Heritage club | Before | "Higher quality illustration as a feature? Simpler supporting text." |

Counted as votes, that is 4 to 2 for the lighter version, with a 95% interval of 30% to 90%. The run does not show that quality rose, or that it held.

## Cost

| Brief | Build time, before and after | New tokens, before and after | Cached tokens read again, before and after |
| --- | --- | --- | --- |
| Heritage club | 27.9 and 17.0 minutes | 589,273 and 251,830 | 8,057,673 and 2,223,860 |
| Booking tool | 17.8 and 12.1 minutes | 388,640 and 272,346 | 5,622,964 and 2,156,903 |
| Operations screen | 11.2 and 8.6 minutes | 339,926 and 209,413 | 3,982,847 and 1,102,373 |
| All three | 56.9 and 37.7 minutes | 1,317,839 and 733,589 | 17,663,484 and 5,483,136 |

That is 34% less time, 44% fewer new tokens and 69% fewer tokens read again. In run 1 plain Claude used 34.0 minutes and 792,663 new tokens for the same briefs.

## Accessibility faults counted by axe-core

None in the three new pages. The earlier operations screen had nine.

## What limits this run

- One page in each pair had been seen in run 1, so the vote was only partly blind. The judge maintains Fastidious.
- One build per brief and version. Two builds from the same instructions also differ, and this run cannot tell that apart from the effect of the change.
- Run 1 shared the machine between more builders at once, so its build times are not a fair comparison. Tokens are.
- The independent critic did not run in either version.

## What changed because of it

- The heritage club lost on its main illustration and on having too much text around it. The build card now asks a page that must win someone over for one object finished to poster standard, and fewer words beside it. No build has tested that rule yet.
