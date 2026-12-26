# How the showpieces were made

Read one of these when you know what kind of thing you are building. They are here for method. The full code and pictures are in `examples/` in the Fastidious repository (`https://github.com/cuttsey/fastidious`); nothing here depends on having it.

| Subject | Read | Showpiece | Tools it used |
| --- | --- | --- | --- |
| Something you pick up: a can, bottle, box, tin | Jjan | Live 3D product with a printed label | `parts/printed-can`, `asset-director/scripts/cutout.py` |
| Something with a surface: cloth, wood, food, paper | Purl | The visitor's own words made in the real material | a photograph measured stitch by stitch, drawn in WebGL |
| Something large, or a place: a car, boat, hotel, view | Kestle Tern | Photographs that become a world, and film tied to the scroll | `render-engineer` scripts, `parts/scene-stage` |
| A brand, a set of rules, a report, an archive | How to be Jjan | Each rule is a tool that obeys itself | `brand-book`, canvas tools that save real files |
| Knowledge, software or AI: something with no object of its own | Ibid. | One small sign made of real works, used for everything | open museum scans, a circle drawn in WebGL, film cut for scrubbing |
| Anything else you cannot photograph: advice, care | Any | The subject's own object doing the page's job | drawing in code first, pictures for warmth |

## The order of work

All five were built in this order. Changing it is the commonest way to end up with an ordinary page.

1. **The idea**, as one sentence about what the subject becomes.
2. **The palette**, five to seven hex colours, each with a name and a job.
3. **The first design picture**: the product or the cast, alone, looked at up close and made again until it is right. Everything after leans on it, so this is where to be strict.
4. **All the other pictures**, made from the first one and with the hex colours in the prompt, then cut out and exported at twice the size shown.
5. **The showpiece**, alone on an empty page, until it is good enough to be the whole site.
6. **The page around it**, each section with a different composition and something to do.
7. **The enhance loop**, then the gates, then looking again.

## Jjan: a soda that is a pop group

![Jjan](showpieces/jjan.jpg)

- **Idea.** Jjan is the Korean sound of glasses meeting and also "ta-da", so the soda is a group of five and the visitor makes the noise.
- **Pictures.** One picture of the five characters, then a sheet of four poses for each from that picture, then five flat labels that repeat the first label's layout exactly. 18 pictures were used on the page or as references.
- **Showpiece.** A can in three.js. The label wraps the metal, drops of condensation are a normal map that bends the print beneath, and a finger wipes them away. The lid opens. The same can appears in every section, so choosing a flavour turns them all.
- **Sections.** Meet the group, mix the song by adding members, collect the cards, clink two cans by scrolling, pack a crate of six. No layout repeats.
- **Without the extras.** The can is also a rendered picture, which is what loads first and what stays when there is no WebGL.

## Purl: a jumper that takes your word

![Purl](showpieces/purl.jpg)

- **Idea.** Everything on the page is made of wool, including the headline, because one thread runs from the sheep to the buyer.
- **Pictures.** One plain cream jumper photographed flat on blue at 4K, then its back, then two people wearing it. The stitches in the photograph were found and numbered, so any pattern can be knitted into the real picture under its own light.
- **Showpiece.** Type a word and the photographed jumper knits it, stitch by stitch. Pull the thread and it unravels.
- **Sections.** A knitted headline, balls of wool to choose, a film that follows the thread over a knitted headland, the word on two people, an order form with a chart that draws what was typed.
- **Lesson.** The material came from one very good photograph, not from a texture found elsewhere. That is why it looks real.

## Kestle Tern: a car with nothing hidden

![Kestle Tern](showpieces/kestle-tern.jpg)

- **Idea.** A car built to be understood, so the page takes its body off.
- **Pictures.** The whole car in a daylight studio, then the same frame without its bodywork, made by editing that first picture with the camera kept still. A flat colour map of the parts, made the same way, turned the photograph into something people can point at.
- **Showpiece.** The car drives as film that never ends; the parts view answers the pointer; new paint is applied to the photograph under its own light.
- **Sections.** Driving, anatomy, paint, the place it is made, a booking form for a visit.
- **Lesson.** It looks like a car maker's website because the photographs do the work and the interface stays out of the way.

## How to be Jjan: a brand book that performs

![How to be Jjan](showpieces/jjan-brand-book.jpg)

- **Idea.** Fans learn a group's rules by joining in, so the book is an album and each rule is a track.
- **Pictures.** Two sheets of six objects on blue, five turnarounds of the characters, six scenes in the street. The street screen was generated blank, so the visitor's own poster can be pinned into it in perspective.
- **Showpiece.** Many small tools: drag the logo and it says when it is too close, type and the lettering sets itself, make a poster and save it, pack a zip of the files you need.
- **Lesson.** The rule and the demonstration are the same object. Nothing is explained that could be tried.

## Ibid.: an AI company that shows its sources

![Ibid.](showpieces/ibid.jpg)

- **Idea.** *Ibid.* means "from the same source", so each full stop is a small round picture of the human work the sentence came from. The same circle is the logo, the pointer, the switches and the way from one work to the next.
- **Pictures.** Real works from open museum, NASA and Wikimedia Commons scans, cropped and never redrawn. Only four last frames and four films were generated, and they say "Imagined, not yet built". Every work's licence is on file.
- **Showpiece.** A fall through fourteen works, each found inside a full stop in the one before: a pearl, Van Gogh's moon, the hole in Voyager's record. Four works also turn into a possible future as film tied to the scroll.
- **Sections.** A full stop large enough to look into, an answer that strikes out what it is less sure of, the films, the fall, open questions, one dot for each pound of the price, a form that hands back a reading list. Light and dark.
- **Lesson.** The interface stays quiet so the works carry the page. Test film where it will be shown: a host that cannot send a film in pieces leaves it on its first frame, so phones get sheets of frames and wider screens fetch the film whole.
