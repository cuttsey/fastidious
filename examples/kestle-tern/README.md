# Kestle Tern: a worked example

A website for an invented British sports car, made to show what Fastidious does for a product. Kestle, the Tern and Polwidden Quay do not exist, the figures are made up, the form sends nothing, and the page says so.

**The idea.** A car maker's site usually shows the car standing still. Here the visitor drives first, then sees what does the work, then picks a colour and books a day.

| Moment | How it works |
| --- | --- |
| The road, and "Hold to accelerate" | A tracking film with no visible join. Holding the dial speeds it up through six gears. The V8 sound is made in code and is off until asked for |
| Nothing to swipe | The driver's view, steered by the scroll |
| Now see what does the work | The bodywork lifts away with the scroll. Then eight parts light up on their own outlines, by pointer, tap or keyboard, and the picture moves closer |
| Five colours | One photograph, repainted in code with its real reflections. The choice follows you to the booking form and the footer |
| Book a drive | Every error, the confirmation and the days are real; nothing is sent |

**Look.** Gorse yellow, wet slate, moor and silver sea, from the road in the film. The slim lamp in the car's wing is the line that lights under every button. Display type leans forward, as the car does.

**Fallbacks.** With reduced motion the films become stills and the parts still open. Phones get their own film crops and layout. The words and pictures are in the HTML without JavaScript.

**Weight.** About 0.4 MB before the first film on a desktop. The films then load as you approach them: about 17 MB on a desktop and 6.5 MB on a phone. Frame rate has not been measured on a real graphics card or phone.

Run it with `python3 -m http.server -d site`. `MANIFEST.md` lists how each picture and film was made and what it cost.
