# The Oda boat

A booking screen for an invented ferry that crosses only when the tide allows. It is the worked example for [`interface-director`](../../plugins/fastidious/skills/interface-director/SKILL.md): one form, one table and one chart. The islands, the boat and the tides are made up, and nothing is sent anywhere.

- **The idea.** The tide decides when the boat runs, so the tide curve is the timetable. Each crossing sits on the curve at its real depth and can be chosen there. The table beside the form offers the same choice to a keyboard and a screen reader.
- **The look.** It borrows the language of a sea chart: buff land, green for ground that dries, blue shallows, white deep water, magenta for notes to mariners, and italics for the name of the water.
- **The form.** Fields are checked when you leave them, messages wait until the pointer is up so the button never moves under a click, and errors gather in a summary that takes focus.

## What the checks say

`scripts/check_examples.sh tide-boat` runs both checkers. Text contrast passes, with and without errors showing. `interface-check.js` reports no failures and one warning, kept for this reason: the pale blue of the water is 1.47:1 against white, but its edge is the dark tide line, which carries the data.
