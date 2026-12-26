# The enhance loop

This is what Fastidious is for. A first build that works is raw material. The loop goes over it again and again, one detail at a time, until a person who arrives forgets they are looking at a web page. Every detail makes the experience, and the ones most agencies would leave out are the ones people remember.

Real does not mean photographic. A paper world, a drawn world or a world of type can all feel real. It feels real when everything in it obeys the same physics and nothing behaves like a web component.

## 1. Build the world first

One place, one light, one material set, one physics. Write it in `WORLD.md`, about half a page, before the first build:

- **The place and the hour.** Where the visitor is standing, what is behind them, where the light comes from, its colour and hardness.
- **The materials.** Three to five, each with its surface up close, how it takes light, how it wears, what it does when touched, and its sound.
- **The physics.** What is heavy, what is slack, what swings, how fast things settle. One set of constants shared by every script.
- **The showpiece.** The object or scene people will tell someone about. It fills the first screen, answers the hand within one frame, and does something a photograph cannot. Give it the largest share of the work. Pick the technique for the finish it can reach: WebGL with real lighting, rendered image sequences, layered depth, shaders, or drawing. Read the matching section of `../../detail-craft/references/immersive-tier.md`.

## 2. List everything that can be touched or seen changing

Make `DETAILS.md`: a row for each object, control, state, transition, edge and wait. Include the ones nobody designs: the page before it loads, the gap between sections, the cursor at rest, selected text, a second click, a click held down, a fast flick, a visitor doing nothing for ten seconds, a full form, an empty one, a resize, the footer, the browser tab.

Score each one:

| Score | Meaning |
| --- | --- |
| 0 | Nothing happens, or the browser's default |
| 1 | It reacts as a web component does: a fade, a lift, a colour change |
| 2 | It reacts as the thing it depicts would |
| 3 | It has a second layer that people find, and want to do again |

## 3. Go round again

Each round, take the three to five lowest rows that a visitor meets most, raise them, and look at them **moving**:

```bash
node fastidious/scripts/filmstrip.js <url> --out .film               # every control, at rest, hovered, pressed, released
node fastidious/scripts/filmstrip.js <url> --only ".rope" --drag 0,160  # one object, pulled and let go
```

A still picture cannot show whether a thing has weight. Read each strip from left to right. The script also lists controls where nothing visible happens; those score 0.

For each row, go down this list and add what is missing:

1. **Weight.** It starts slowly or quickly for its mass, overshoots if it should, and settles. Nothing moves at one constant rate.
2. **Contact.** Shadows tighten where things touch. Surfaces give, dent, crease or ring.
3. **Light.** Highlights travel across a surface when it or the pointer moves. Shadow direction agrees everywhere.
4. **Surface.** At twice the size there is still something to see: weave, grain, tool marks, a worn edge, a repair.
5. **Follow-through.** Loose parts lag behind. What is next to it feels the movement.
6. **Difference.** No two repeats are identical. Vary angle, timing, wear and pitch a little.
7. **The hand.** It answers direction, speed and pressure, not only "hovered". A slow stroke and a flick differ. Interrupting it mid-move works.
8. **Memory.** The world keeps what people did: a mark, a moved object, a warmed bulb.
9. **Life at rest.** Something small continues when nobody touches it: dust, draught, a settling creak.
10. **Sound,** once invited: made by the material, matched to the force, slightly different each time.
11. **Passage.** Going from one section to the next is an event in the same place, never a cut to a new block.
12. **Words.** Labels, errors and the footer speak from inside the world and are still plain.

Then remove whatever broke the spell: a rounded card, a plain fade, an icon from a set, a spinner, a second style of shadow, a caption explaining the effect.

## 4. When to stop

Never by counting rounds. Stop when **all** of these are true:

- No row scores below 2, and the showpiece and at least half of what people touch score 3.
- You can name ten details that most agencies would have left out, and where each is.
- Beside two of the finest interactive sites you can open for this kind of work, yours holds its own in motion as well as in stills.
- A fresh critic, given the filmstrips and the live page with no explanation, says what they want to touch again and cannot say which part is weakest without hunting. If no separate critic is available, say so; do not award the pass yourself.
- The gates are clean, and the page holds 60 frames a second on a mid-range phone, or steps down gracefully.

If a round raises nothing, the idea or the technique has reached its limit. Change that; do not polish around it. If the session's allowance is running low, stop at the end of a round, hand over a working page with `DETAILS.md`, and say plainly **"not there yet"**, with the lowest rows. Never call unfinished work finished.

## 5. Spend the effort on the page

Work on one object at a time, in small patches, on cropped strips. Do not re-read manuals between rounds, write long reports, or build comparison versions. The page is the product.

Immersion never locks anyone out: the content and the action stay reachable by keyboard, with reduced motion, without sound and on a phone, and each of those is composed with the same care. In a tool used daily, the depth goes into how data and controls respond; it must never slow the task.
