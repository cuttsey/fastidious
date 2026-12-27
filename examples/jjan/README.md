# Jjan: a worked example

A website for an invented Korean fruit soda, made to show what Fastidious does for a playful product. The brand, the group and the figures are made up, nothing is sold or sent, and the page says so.

**The idea.** 짠 ("jjan") is what people say in Korea when glasses touch, and it also means "ta-da". So the soda is a pop group: five fruits, five members, five cans, and the visitor makes the noise.

| Moment | How it works |
| --- | --- |
| The debut | The can stands between the letters of its own name. It is live 3D: drag to spin it, stroke the condensation off, open it. Choosing a member turns the can, reprints it and floods the page with that flavour |
| The line-up | Five photocards in a fan. The front one tilts, catches foil light and turns over |
| The clink | Two cans meet as you scroll. The button does it again, with sound |
| The single | Five parts at 116 beats a minute, played by code. Everybody whose part is on dances to it, here and on the first screen |
| Inside | One large photograph, with bubbles that move away from the pointer |
| The six-pack | Pick six, name the carton, pack it. Real errors and a real confirmation |

**Look.** The five flavours are Coolors' [Sherbet](https://coolors.co/70d6ff-ff70a6-ff9770-ffd670-e9ff70). The fat lettering with a white outline and coloured drop is printed on the can, and every loud word and button repeats it. One dark section, for the concert.

**One logo.** The header starts with the mark alone. Once the big name has gone up, it pops in beside the mark, as it is on the can.

**Fallbacks.** With reduced motion nothing loops and the cans already touch. Without JavaScript or WebGL, rendered stills of the cans stand in. Phones have their own arrangement of the stage. Sound starts only when asked for.

**Weight.** The first desktop screen needs about 0.6 MB before the can comes alive. The 3D can then adds about 0.7 MB. Frame rate has not been measured on a real graphics card or phone. Slow machines draw fewer pixels first.

**Reasons on file.** The exclamation mark belongs to the brand's cry and is used nowhere else. In the header it is part of the logo. The cream `#fff8e1` is the can's own cream.

Run it with `python3 -m http.server -d site`. `MANIFEST.md` lists every picture and its cost. `make/` holds the scripts.
