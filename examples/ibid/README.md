# Ibid.: a worked example

A website for an invented superintelligence company that shows its sources. The company, its prices and its sample answers are made up, nothing is sent, and the page says so. The works of art, the papers and their citations are real.

**The idea.** *Ibid.* means "from the same source". Every sentence ends in a full stop, and here the full stop is a small round picture of the human work the sentence came from. Press it and the work opens. The same circle is the logo, the pointer, the switches, the hover on every button, the first screen and the way from one work to the next.

| Moment | How it works |
| --- | --- |
| The first screen | One full stop, large enough to look into, with a reading glass on the pointer. Choosing the sea, the body, the land or the sky opens the next work inside it and changes the answer, the colours and the film. Scrolling takes you through it |
| The answer | Picture stops are works, solid stops are papers, hollow stops are open questions. Ask it to be surer and the weaker sentences are struck out |
| Then it goes to work | Four films, scrubbed by scroll, drag or keyboard, from Hokusai, Vesalius, Van Gogh and al-Sufi to an imagined future. On a phone the view travels across the picture as you go |
| The fall | Fourteen works from a painted cave to a black hole. Each one is found inside a full stop in the one before: a pearl, a piano's knob, Van Gogh's moon, Madagascar, the hole in Voyager's record |
| Seven open questions | Choose one and it is waiting in the form |
| Where each pound goes | One dot for each pound, sorted by who receives it |
| Bring one question | Your question is filed as the next source, with a reading list that opens in Zotero, EndNote or LaTeX |
| Light and dark | The new light opens as a circle from the switch |

**Look.** Understated, so the works carry the page: a gallery's cool white and near black, one accent and one wall colour taken from the work on show. Type is Jost, in the line of Futura, the face on the plaque Apollo 11 left on the Moon, with Libertinus Serif for citations.

**What was and was not generated.** The scans are cropped and resized, never redrawn. The four last frames and the four films are generated and say "Imagined, not yet built".

**Fallbacks.** With reduced motion the works stand in order as pictures with captions, and the films move only when you move them. Without WebGL the first full stop is a round picture. Without JavaScript every work, question and source is still in the page.

**Phones.** An upright phone gets each film as 32 frames on four picture sheets (1 to 4 MB) with the view following the subject, so it does not matter how the phone or the host treats video. Wider screens fetch the film whole, because some hosts cannot send a film in pieces and it would stay on its first frame.

**Limits.** At the end of each fall the scan is enlarged past its own detail for a moment. The films are heavy: each is 5 to 8 MB, and only the chosen one is fetched, as you come near it. Frame rate has not been measured on a real graphics card or phone.

**Reason on file.** The off-white behind Ada Lovelace's sentence (`#ece9e0`) is the paper of her own printed table above it.

Run it with `python3 -m http.server -d site`. After changing `works.js`, run `make/static.js` so readers without JavaScript see the change. `MANIFEST.md` lists every picture, licence and cost.
