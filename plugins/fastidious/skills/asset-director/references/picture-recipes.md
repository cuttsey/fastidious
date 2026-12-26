# Picture recipes

The prompts behind the first four showpieces, with what each one is for. Change the subject, keep the structure. They were written for Nano Banana 3 at 2K and 4K; the same words work in other strong models that take a reference picture.

## Before the first picture

1. **Find the tool.** In order: an image tool already connected to this session (OpenRouter, Higgsfield, Adobe or another connector), then `scripts/pictures.py` with an OpenRouter key, then free photographs under a checked licence, then drawing in code. Say which one you are using. If only the last two are possible, tell the person that a connected image tool is the biggest single improvement they can make, and carry on.
2. **Agree a limit.** One question, once: how much may be spent. Each showpiece cost between US$1.55 and US$3.03. Without a yes, spend nothing.
3. **Fix the world.** Write one paragraph used in every prompt: light and its direction, lens, finish, and the palette as hex codes. Models follow hex codes well enough that the page and its pictures match.

With `pictures.py` the plan lives in one file, the limit is enforced, and nothing is paid for twice. When you use a connected tool instead, save each result and record it with `pictures.py add`, so the costs and prompts are kept in the same place.

## The first design

Everything else leans on this picture. Make it, look at it at full size, and make it again until hands, edges, lettering and proportions are right. Two or three goes here save ten later.

> Product photograph, medium format, razor sharp. [The one product], [what it is made of and how it is finished]. Soft key light from the upper left, clean contact shadow. Palette only: [name #hex, name #hex, …]. Whole object in frame with generous space around it. No text except [exact words, spelled out], no watermark.

## The same thing again

Give the first picture as the reference and name what must not change.

> Exactly the same [character, product] as in image 1: same proportions, material, clothing and lighting. Now [the one change].

For a second side of something: "Show the BACK of exactly the [thing] in image 1. Same size, same outline, same position in the frame, same lighting from the upper left."

## A new version on the same layout

Labels, packets, covers and any set that must line up:

> Image 1 is the layout to copy exactly: positions and sizes of [the parts] stay identical. Repaint it as [the variant], taking colours from image 2: background #hex, waves #hex and #hex. The line reads exactly "[WORDS]". Flat artwork edge to edge, no can, no mock-up, no perspective, no shadow, no other words.

Keep everything important in the middle third of a wraparound label, or it ends up round the side. Make the left and right edges one plain colour, then join them: `cutout.py wrap label.jpg --out label.webp`.

## Sheets to cut out

One 4K sheet of six objects costs the same as one object.

> Product sheet of SIX separate [things], each photographed from directly above, same soft light from the upper left. Strict grid, 3 columns by 2 rows, each object large, fully inside its cell, wide empty gaps, nothing touching. Palette only: [hex codes]. Top row: 1. … 2. … 3. … Bottom row: 4. … 5. … 6. … Background one perfectly flat, uniform, pure blue #0000ff, no gradient, no floor, no shadow, no glow, and no blue light on the objects. Crisp clean edges. No text, no labels.

Choose the backdrop furthest from the subject: blue `#0000ff` for warm things, magenta `#ff00ff` for green and blue things, green `#00ff00` for dark crowds. Then:

```bash
python3 asset-director/scripts/cutout.py cut sheet.jpg --grid 3x2 --names a,b,c,d,e,f --out site/media --size 900
python3 asset-director/scripts/cutout.py rim site/media/*.webp      # finds backdrop colour left on an edge
```

For four poses use a 2 by 2 grid and `--feet 860x980`, which stands every pose on one floor line. For a turnaround ask for "five views in one row: front, three-quarter, side, three-quarter back, back, all standing on the same line", then `cutout.py strip`. Look at every cut-out on a pale and a dark ground at twice the size; shoes and glass are where the backdrop's colour hides.

## The same frame with something changed

This is how a car loses its bodywork, a room goes from day to night, or a photograph gains parts people can point at.

> Edit image 1. Keep the camera, framing, size, position and lighting identical to the pixel. Change only [one thing].

For parts that can be pointed at, edit it once more: "Replace each part with one flat, solid, unshaded colour: bonnet #ff0000, doors #00ff00, …" and pass the result to `render-engineer/scripts/part_masks.py`. Stack the two pictures and flick between them before using them; if anything moved, make it again.

## Scenes and applications

> Real photograph, medium format, razor sharp, [the place, the hour, the weather]. [Where the subject sits in the frame and how much of it it fills]. [What is empty, for words]. No readable signs, no other brands, no text, no watermark.

To put your own artwork on a screen, poster or window, ask for the surface **completely blank**, a flat mid-grey with four visible corners and nothing crossing it, then pin the artwork into those corners in code. Generated posters inside generated streets never survive a close look. Check vehicles, clothing and phones for a real maker's badge, and paint it out.

## People

Invent them and say so on the page. State age, hair, clothes and expression; "looking straight into the lens" when the product is worn. Never ask for a real person or a likeness of one. Give the picture of the product as the reference, so they wear the real one.

## Film

Make the first and last frames as pictures, then ask a video model to move between them. Long shots that loop, and film tied to the scroll, are in `render-engineer` (`loop_film.py`, `make_scrub.sh`).

## Before it goes on the page

- Twice the size it is shown at, in WebP: quality 82 to 88 for objects, about 80 for full-screen scenes, with a smaller file for phones through `srcset`.
- `picture.py agree` passes against the page's palette.
- Zoomed in: spelling, fingers, the ends of straws and straps, repeated patterns, brand names that crept in.
- `assets/MANIFEST.md` has the prompt, cost and licence.
