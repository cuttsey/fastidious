---
name: interface-director
description: Use for any screen people do something with, such as forms, booking and checkout flows, sign-up, settings, search and filters, data tables, charts, dashboards and app screens, on their own or inside a brand site. Settles the task, the worst-case data and every state before layout, chooses between a form, a table and a chart, carries the brand into the working parts, then uses the rendered interface with a keyboard, an empty form and a narrow window, and measures it. Produces INTERFACE-SPEC.md.
---

# Interface director

A brand page is read once. A product interface is used, often in a hurry, by someone who wants to be finished. It earns its character by being quick, clear and forgiving, and then by having one part that could belong to no other product.

## 1. Settle the job

Write these at the top of `INTERFACE-SPEC.md`. Ask for what is missing in one message, and mark assumptions as assumptions.

- **Task.** What the person came to finish, in one sentence, and how they know it is done.
- **Rhythm.** Once a year, or forty times a day. Rare tasks need explaining; frequent ones need speed, density and keyboard routes.
- **Object.** The real thing on the screen (a crossing, a patient, an invoice), with its true field names and units.
- **Worst case.** The longest name, no rows, ten thousand rows, a missing value, a refused payment, a lost connection. Design with these, never with tidy sample data.
- **Stakes.** What a mistake costs. A costly step gets a review or an undo. A harmless one gets neither.

## 2. Find the idea in the object

Ask what orders this data in life. A ferry's timetable is ordered by the tide, so the tide can be the picker. A kiln log is a temperature curve. When the object suggests a better control than a list or a grid of cards, build it, and keep a plain equivalent beside it that a keyboard and a screen reader can use. One such idea per product. Everything else is conventional on purpose.

Reject the stock dashboard: a row of four figures with small arrows, a line chart, a doughnut and a table of recent activity. Each block must answer a question the person asks at that moment. If nobody can name the question, remove the block.

## 3. Choose the form of each answer

| The person needs to | Use | Avoid |
| --- | --- | --- |
| Know one figure | A sentence or a figure with its comparison and date | A chart with one value |
| Look up exact values, or compare several measures of one thing | A table | A chart with a label on every point |
| Compare amounts | Bars on a common baseline from zero, sorted by size | Pies, bubbles, 3D |
| See change over time | A line; bars when there are few periods | A smoothed curve that invents values between readings |
| See shares of a whole | One stacked bar, or sorted bars | A doughnut with more than three parts |
| See a relationship | A scatter plot | Two vertical axes |
| See spread | A histogram or a strip of points | An average alone |

People read position on a common scale most accurately, then length, then angle and area (Cleveland and McGill, 1984). So the most important comparison gets position.

**Charts.** Title with what the chart shows. Label series directly and drop the legend where there is room. Never separate series by colour alone. Give the same data as a table or a written summary. State units, source and date. Show gaps as gaps.

**Tables.** Right-align figures and use tabular numerals. Put the unit in the header or the cell, consistently. Keep the identifying column first and visible. On a phone, drop to the columns the task needs, or let the table scroll inside its own box. Sort with real buttons and `aria-sort`.

## 4. Design forms to be finished

1. Ask only for what the task needs now. For each field, name who uses the answer. Cut the rest.
2. One column. Visible label above each field, help between the label and the field, no placeholder doing either job.
3. Match the field to the answer: the right `type` and `inputmode`, `autocomplete` on personal details, radio buttons for a few choices, a field width that hints at the length.
4. Accept what people type. Strip spaces from card and phone numbers instead of refusing them.
5. Check a field when the person leaves it after typing, never while they are still typing it for the first time. Once it is marked wrong, recheck as they mend it.
6. **Hold new messages until the pointer is up.** A message that appears on the way to the submit button moves the button, and the click is lost.
7. Keep submit enabled. On errors, show a summary above the form, move focus to it, link each line to its field and repeat the words beside the field (GOV.UK Design System).
8. Write errors as what to do next, in the brand's voice with the jokes left out: "Add an email address for your ticket."
9. On sending, say what is happening, block a second send and keep everything typed if it fails.

## 5. Specify every state

For each part, write what appears when it is: empty for the first time, empty after filtering, loading, partly loaded, full, wrong, refused by permission, offline, and just succeeded. The first empty state teaches the first action. Success says what happens next.

## 6. Carry the brand into the working parts

`SIGN-SYSTEM.md` and `BRAND-SYSTEM.md` still rule. Give the identity to the figures, the selected state, the focus ring, the chart's own drawing and the words, before any decoration. Status colours stay separate from the brand accent and always come with a word or shape. The custom cursor steps aside over fields, tables and charts. Motion explains a change of state, or it goes.

**Say what you show.** When a control repeats, such as "Add" beside each site, extend its visible words with hidden text: "Add Mill Orchard to the round". An `aria-label` that drops or splits the visible words leaves people who speak to their device unable to press it (WCAG 2.5.3).

Build with the project's own framework and component library, and read that library's current documentation for its form, table and focus behaviour. Do not recall it from memory.

## 7. Use it, then measure it

```bash
python3 ../fastidious/scripts/gates.py site/          # this check with every other gate, together
node scripts/interface-check.js http://localhost:3000/book
node scripts/interface-check.js http://localhost:3000/book --setup "document.querySelector('#filters').click()"
```

Run from this skill's folder; it needs `playwright`. It tabs through the page and compares pictures to see whether focus shows, sends each empty form and reads what comes back, clicks submit straight after a mistake, narrows the window to 320 pixels, and compares chart colours under red-green colour blindness. It blocks every request except reads, but run it against a development copy all the same.

- **FAIL** is a fault against a WCAG 2.2 A or AA criterion. Fix it.
- **WARN** stays only with a reason in `DESIGN-RATIONALE.md`.

Then run `fastidious/scripts/legibility-check.js` for text contrast, in the error state as well as at rest, and `default-detector`. Finish the task yourself with the worst-case data, once with only the keyboard and once at phone width. No script can tell whether the form asks the right question or the chart is honest. The checker reads web pages only: for a native app, work through the same list by hand on a device.

## Hand-off

- From `interaction-minimum-designer`: its form and call-to-action states are the starting point; this skill completes them.
- To `component-librarian`: each part with its states. To `accessibility-performance-auditor`: the checker's output.
- `examples/tide-boat` in the Fastidious repository shows one form, table and chart built this way.

## INTERFACE-SPEC.md

```
# Interface spec: <name>
## Job: task, rhythm, object, worst case, stakes (assumptions marked)
## Idea: what orders this data in life, the control it suggests, its plain equivalent
## Blocks: <block>, the question it answers, form chosen, why
## Fields: <field>, who uses the answer, type, autocomplete, when checked, error words
## States: <part> by empty, filtered, loading, partial, full, wrong, refused, offline, done
## Checks: command, result, warnings kept with reasons
```

## References

- Cleveland, W. S. and McGill, R. (1984) 'Graphical perception: theory, experimentation, and application to the development of graphical methods', *Journal of the American Statistical Association*, 79(387), pp. 531 to 554.
- Government Digital Service (no date) [*GOV.UK Design System: error summary*](https://design-system.service.gov.uk/components/error-summary/).
- Machado, G. M., Oliveira, M. M. and Fernandes, L. A. F. (2009) 'A physiologically-based model for simulation of color vision deficiency', *IEEE Transactions on Visualization and Computer Graphics*, 15(6), pp. 1291 to 1298.
- Ottosson, B. (2020) [*A perceptual color space for image processing*](https://bottosson.github.io/posts/oklab/).
- W3C (2023) [*Web Content Accessibility Guidelines 2.2*](https://www.w3.org/TR/WCAG22/).
