# The benchmark

Fastidious aims to be the best design harness there is. That is a claim about other people's work as much as its own, so it has to be tested where it can lose. This folder holds the test. The rules were written before any result existed.

**Status: two practice runs are complete ([first](results/practice-1.md), [second](results/practice-2.md)). No final run is, so nobody should say yet that Fastidious beats anything here.**

## What is compared

- **Entries** are in [`entries.json`](entries.json), pinned to exact commits. Plain Claude with no design skill is the most important one: a harness that cannot beat it is only adding cost. Anyone may propose a rival, and a rival's author may correct how it is run.
- **Briefs** are in [`briefs`](briefs). The three practice briefs are for finding weaknesses and fixing them. The three final briefs are for claims. Never read a final result and then tune Fastidious to that brief. Once that happens the brief becomes practice, and a new final brief replaces it.

## How a run works

1. **Build.** Each entry gets a fresh session, the same brief word for word, and the same model, effort, tools and time limit. Nobody helps. Where an entry asks a question, the answer is "use your own recommendation". Keep the first finished output, including the bad ones. Save it as `runs/<run>/<brief>/<entry>/index.html`, with the time and tokens used in `cost.json` beside it. Add up the tokens of every turn: the total an agent reports at the end may be only the size of its last turn.
2. **Blind.** `python3 benchmark/bench.py blind <run>` photographs every page at phone and desktop width and saves each under a letter. The key is kept apart from the pictures.
3. **Judge.** Each judge sees two unnamed pages for the same brief and says which they would rather have made, or calls a tie. Every pair is judged with the order swapped as well. A judge who recognises an entry says so and sits that pair out. `python3 benchmark/bench.py ballot <run>` makes a voting page, and `read` enters the votes copied from it. People count for claims. Model judges are for practice only, because a model may prefer the habits of its own family.
4. **Measure.** `python3 benchmark/bench.py measure <run>` counts accessibility faults with axe-core, which none of the entries wrote. Fastidious's own checkers are left out of the count, since it was built to pass them.
5. **Score.** `python3 benchmark/bench.py score <run>` unseals the key, and gives each pairing's wins with a 95% interval.

## What may be claimed

| Claim | Needs |
| --- | --- |
| "Better than X" | Final briefs only, at least five human judges and thirty decided votes, and the whole 95% interval above half |
| "Best of those tested" | The above against every entry, including plain Claude, and no more axe-core faults than any of them |
| "Best on earth" | Not something a test can show. Say "best of those tested", and name them |

Publish losses with wins, in the same table, with cost beside quality. If Fastidious loses, the brief it lost and the reasons judges gave become the next work.

## Limits

Six briefs cover brand pages, forms, dashboards and data. They leave out native apps, identities and film. Still pictures leave out motion and feel, so judges may open the page itself when the build carries no name. Votes from the same judge are not fully independent, so the interval is narrower than the truth.

The interval is Wilson's (Wilson, 1927).

## Reference

Wilson, E. B. (1927) 'Probable inference, the law of succession, and statistical inference', *Journal of the American Statistical Association*, 22(158), pp. 209 to 212.
