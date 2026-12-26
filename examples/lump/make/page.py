# writes index.html (kept as make/page.py in the example)
import pathlib, sys
OUT = pathlib.Path(sys.argv[1])
CLAYS = [('coral', 'Rhubarb'), ('custard', 'Custard'), ('moss', 'Moss'), ('puddle', 'Puddle'), ('milk', 'Milk')]
who = [('snail', 'Gordon', 'Left on Tuesday. You can still see him.', 'custard', 1150, 1143), ('loaf', 'Barry', 'Was promised a nap in 2019.', 'puddle', 1166, 945), ('peg', 'Long Sue', 'Can see your parting from here.', 'coral', 1165, 1723), ('dumpling', 'Mo', 'Is not crying. It is just warm.', 'milk', 1118, 1149), ('cherries', 'Pip and Pip', 'Are not speaking.', 'moss', 1129, 1127), ('hill', 'Big Ken', 'Thought this was the front of the queue.', 'pink', 1129, 1163)]
rad = lambda name, val, label, on, extra='': f'<label class="r-{name}">{extra}<input type="radio" name="{name}" value="{val}"{" checked" if on else ""}><span>{label}</span></label>'
face = {'one': '<i class="e"></i>', 'two': '<i class="e"></i><i class="e"></i>', 'three': '<i class="e"></i><i class="e up"></i><i class="e"></i>'}
mouths = {'sulk': 'M4 13Q14 3 24 13', 'flat': 'M4 9H24', 'tooth': 'M4 8H24M13 9v5h4v-5'}
prop = lambda k, x, w, h, label, d=1, y=0: f'<button type="button" class="prop {k}" data-prop="{k}" style="--x:{x};--d:{d};--y:{y}"><img src="media/s-{k}.webp" width="{w}" height="{h}" alt="" loading="lazy"><span class="vh">{label}</span></button>'
html = f'''<!DOCTYPE html>
<html lang="en-GB" data-clay="coral">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lump. Everyone starts as one</title><meta name="claude:search" content="A playful sample shop for a tub of soft clay, set in a glossy pink, coral and sky-blue toy world. Pull and squash a live 3D lump, choose its colour and face, press tools into a slab, cheer up six grumpy characters and pack a pretend order.">
<meta name="description" content="Lump is a tub of soft clay that never dries out. Squash one on the page, give it a face, and have it posted to you in a tub with its name on.">
<meta name="theme-color" content="#4abdfd">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M3 19C3 9 9 5 16 5s13 4 13 14c0 6-3 8-13 8S3 25 3 19Z' fill='%23ff4340'/%3E%3Cpath d='M7 14h7a3.5 3.5 0 0 1-7 0ZM18 14h7a3.5 3.5 0 0 1-7 0Z' fill='%23fff'/%3E%3Cpath d='M6.5 14h8M17.5 14h8M13 22q3-3 6 0' stroke='%232a0812' stroke-width='1.4' stroke-linecap='round' fill='none'/%3E%3C/svg%3E">
<link rel="preload" href="fonts/chango-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css?v=6">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#shop">Skip to the shop</a>
<header class="bar">
  <a class="logo" href="#top">Lump</a>
  <nav aria-label="Main"><a href="#walk">The valley</a><a href="#slab">The clay</a><a href="#residents">Residents</a><a href="#kit">In the tub</a></nav>
  <button type="button" class="sound" id="sound" aria-pressed="false"><span class="vh">Sound</span><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i></button>
  <a class="buy" href="#shop">Tub it <b data-total>£24</b></a>
</header>

<main>
<section class="hero" id="top" aria-label="Make a lump">
  <div class="worlds" aria-hidden="true">
    <picture class="world on"><source media="(max-aspect-ratio: 4/5)" srcset="media/p-coral.webp"><img src="media/w-coral.webp" width="2880" height="1620" alt="" fetchpriority="high"></picture>
    <picture class="world wash"><source media="(max-aspect-ratio: 4/5)"><img width="2880" height="1620" alt=""></picture>
  </div>
  <h1><span class="letters"><span class="vh">Lump. </span>{''.join(f'<img class="let" src="media/l-{c}.webp" width="{w}" height="{h}" alt="">' for c, w, h in (('l', 661, 786), ('u', 709, 745), ('m', 878, 713), ('p', 678, 788)))}</span><span class="line">Everyone starts<br> as one.</span></h1>
  <div class="stage" data-stage="hero"><i class="shade"></i><img class="still" src="media/loaf.webp" width="1166" height="945" alt="A round coral clay creature with its arms crossed, sulking"><div class="grip"></div></div>
  <p class="nudge" aria-hidden="true">Go on. Squash it.</p>
  <div class="intro"><p>Soft clay that never dries out, and never quite forgives you. Pull it, poke it, give it a face. Then we’ll post it.</p><a class="btn big" href="#shop">Put it in a tub</a></div>
  <form class="tray" aria-label="Make your lump" onsubmit="return false">
    <fieldset class="clays"><legend>Clay</legend>{''.join(rad('clay', k, n, i == 0) for i, (k, n) in enumerate(CLAYS))}</fieldset>
    <fieldset><legend>Eyes</legend>{''.join(rad('eyes', k, k.capitalize(), k == 'two', f'<b class="pic {k}" aria-hidden="true">{face[k]}</b>') for k in face)}</fieldset>
    <fieldset><legend>Mouth</legend>{''.join(rad('mouth', k, k.capitalize(), k == 'sulk', f'<svg class="pic" viewBox="0 0 28 18" aria-hidden="true"><path d="{d}"/></svg>') for k, d in mouths.items())}</fieldset>
    <fieldset class="tops"><legend>On top</legend>{''.join(rad('top', k, n, k == 'none', f'<b class="pic top-{k}" aria-hidden="true"></b>') for k, n in (('none', 'Nothing'), ('flower', 'Flower'), ('bobble', 'Bobble'), ('curl', 'Curl'), ('leaves', 'Leaves')))}</fieldset>
    <p class="acts"><button type="button" class="btn" data-act="surprise">Surprise me</button><button type="button" class="btn pale" data-act="smooth">Roll it smooth</button></p>
  </form>
  <p class="vh" role="status" data-say></p>
</section>

<section class="walk" id="walk" aria-label="A walk through the valley">
  <div class="view">
    <div class="layer clouds" data-f=".22" aria-hidden="true">{''.join(f'<img src="media/s-cloud.webp" width="782" height="494" alt="" loading="lazy" style="--x:{x};--y:{y};--s:{s}">' for x, y, s in ((8, 16, 1), (46, 8, .62), (84, 22, .8), (128, 9, 1.1), (171, 18, .7)))}</div>
    <div class="layer hills" data-f=".42" aria-hidden="true"></div>
    <div class="ground" aria-hidden="true"></div>
    <div class="layer words" data-f="1">
      <article style="--at:0"><h2>Squash it.</h2><p>Lump takes a dent and keeps it. Thumbprints too, so you’ll always know who did it.</p></article>
      <article style="--at:1"><h2>Drop it.</h2><p>It bounces a bit, then sits there and thinks about what you’ve done.</p></article>
      <article style="--at:2"><h2>Forget it.</h2><p>Leave it on a windowsill till spring. It won’t dry, crack or crumble. It will mention it.</p></article>
      <article style="--at:3"><h2>Mix it up.</h2><p>Every colour blends into every other. No two lumps have come out the same, and they’re smug about it.</p></article>
    </div>
    <div class="layer props" data-f="1">{prop('tree', 62, 680, 790, 'Shake the bubble tree', 1.25)}{prop('stool', 96, 677, 704, 'Bounce on the toadstool', .62)}{prop('daisy', 140, 643, 784, 'Spin the daisy', .95)}{prop('lolly', 168, 507, 707, 'Shake the lollipop tree', 1)}{prop('bush', 196, 754, 632, 'Rustle the bush', .5)}{prop('stool', 232, 677, 704, 'Bounce on the second toadstool', .74)}{prop('tree', 262, 680, 790, 'Shake the second bubble tree', 1.35)}{prop('daisy', 300, 643, 784, 'Spin the second daisy', .8)}{prop('bush', 334, 754, 632, 'Rustle the second bush', .6)}{prop('cloud', 188, 782, 494, 'Squeeze the cloud', .8, 1)}</div>
    <div class="stage" data-stage="walk"><i class="shade"></i><img class="still" src="media/loaf.webp" width="1166" height="945" alt="" loading="lazy"><div class="grip"></div></div>
    <div class="layer front" data-f="1.55" aria-hidden="true">{''.join(f'<img src="media/s-bush.webp" width="754" height="632" alt="" loading="lazy" style="--x:{x};--s:{s}">' for x, s in ((30, 1), (118, 1.3), (236, 1), (330, 1.2), (440, 1), (520, 1.25)))}</div>
  </div>
</section>

<section class="film" id="tub" data-film="tub" aria-label="How it arrives">
  <div class="view">
    <img class="a" src="media/tuba.webp" width="2560" height="1440" alt="A round yellow tub with a coral lid, shut" loading="lazy"><video muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video><canvas aria-hidden="true"></canvas><img class="b" src="media/tubb.webp" width="2560" height="1440" alt="The same tub with its lid off and a sulking coral lump climbing out" loading="lazy">
    <h2><span data-in="0" data-out=".34">It comes in a tub.</span><span data-in=".5" data-out="2">It doesn’t stay in a tub.</span></h2>
  </div>
</section>

<section class="slab" id="slab" aria-labelledby="slab-h">
  <canvas class="clay" aria-hidden="true"></canvas>
  <h2 id="slab-h">Leave<br> a mark</h2>
  <div class="rack">
    <p class="rack-say">Six tools in every tub. This is the clay. Drag.</p>
    <div class="tools" role="group" aria-label="Tools">{''.join(f'<button type="button" data-tool="{k}" aria-pressed="{"true" if k == "comb" else "false"}"><img src="media/t-{k}.webp" width="{w}" height="{h}" alt="" loading="lazy"><span>{n}</span></button>' for k, n, w, h in (('comb', 'Comb', 464, 290), ('poker', 'Poker', 131, 441), ('stamp', 'Flower', 394, 402), ('star', 'Star', 425, 411), ('eyes', 'Eyes', 426, 207), ('roller', 'Roller', 545, 206)))}</div>
    <p class="acts"><button type="button" class="btn" data-act="press">Print it on my label</button><button type="button" class="btn pale" data-act="flat">Start again</button></p>
    <p class="note" role="status" data-slab-say></p>
  </div>
</section>

<section class="residents" id="residents" aria-labelledby="res-h">
  <header><h2 id="res-h">Nobody asked to be made</h2><p>Six residents, all in a mood. Tickle each one until it cracks. <strong role="status" data-count>0 of 6 cheered up</strong></p></header>
  <ul>{''.join(f'<li class="{c}"><button type="button" data-who="{k}" aria-pressed="false"><span class="fig"><img src="media/{k}.webp" width="{w}" height="{h}" alt="" loading="lazy"><img class="glad" src="media/{k}2.webp" width="{w}" height="{h}" alt="" loading="lazy"></span><span class="cap"><b>{n}</b><span>{t}</span></span></button></li>' for k, n, t, c, w, h in who)}</ul>
</section>

<section class="kit" id="kit" aria-labelledby="kit-h">
  <figure><img src="media/room.webp" width="2560" height="1707" alt="A pink clay kitchen table under a round window: an open yellow tub, balls and sausages of clay, a small blue creature with one eye, and a yellow rolling pin" loading="lazy">
    {''.join(f'<button type="button" class="pin" style="--x:{x};--y:{y}" aria-expanded="false" aria-controls="kit-say" data-pin="{i}"><span class="vh">{t}</span></button>' for i, (x, y, t) in enumerate(((50, 52, 'The tub'), (30, 67, 'The clay'), (59, 71, 'The creature'), (79, 78, 'The tools'))))}
  </figure>
  <div class="facts"><h2 id="kit-h">What’s in it</h2><p id="kit-say" role="status">Press a spot on the table.</p>
    <dl><div><dt>Clay</dt><dd>450 g, one colour, plus three small balls to mix in</dd></div><div><dt>Tools</dt><dd>Six, and spare eyes</dd></div><div><dt>Made of</dt><dd>Beeswax, chalk, plant oil and colour</dd></div><div><dt>Washes off</dt><dd>Hands, tables and most dogs</dd></div><div><dt>Not for</dt><dd>Under threes. The eyes are small enough to swallow. Not for eating at any age</dd></div></dl></div>
</section>

<section class="shop" id="shop" aria-labelledby="shop-h">
  <div class="counter">
    <div class="stage" data-stage="shop"><i class="shade"></i><img class="still" src="media/loaf.webp" width="1166" height="945" alt="" loading="lazy"><div class="grip"></div></div>
    <div class="tubbed"><img data-tub src="media/tub-coral.webp" width="1200" height="934" alt="A round milk-white tub with a coral lid" loading="lazy"><p class="label" aria-hidden="true"><b data-name>Nobody</b><small>one lump, slightly cross</small></p></div>
  </div>
  <form class="order" novalidate>
    <h2 id="shop-h">Take it home</h2>
    <p class="field"><label for="f-name">What’s it called?</label><input id="f-name" name="lump" maxlength="12" autocomplete="off" aria-describedby="e-name"><small class="err" id="e-name"></small></p>
    <fieldset class="clays"><legend>Clay</legend>{''.join(rad('clay2', k, n, i == 0) for i, (k, n) in enumerate(CLAYS))}</fieldset>
    <div class="field count"><span id="q-l">Tubs</span><div role="group" aria-labelledby="q-l"><button type="button" data-q="-1" aria-label="One fewer">−</button><output data-q-out>1</output><button type="button" data-q="1" aria-label="One more">+</button></div><small>Six at most. They gang up.</small></div>
    <p class="field"><label for="f-email">Your email</label><input id="f-email" name="email" type="email" autocomplete="email" aria-describedby="e-email"><small class="err" id="e-email"></small></p>
    <p class="field"><label for="f-post">Postcode</label><input id="f-post" name="postcode" autocomplete="postal-code" aria-describedby="e-post"><small class="err" id="e-post"></small></p>
    <ul class="sum" aria-live="polite"><li><span data-s-tubs>1 tub of Rhubarb</span><b data-s-price>£24.00</b></li><li data-gift hidden><span>A cherry, for cheering everyone up</span><b>Free</b></li><li><span>Postage</span><b data-s-post>£3.50</b></li><li class="tot"><span>Total</span><b data-s-total>£27.50</b></li></ul>
    <button class="btn big" type="submit">Post me a lump</button>
    <p class="err sum-err" role="alert"></p>
  </form>
  <div class="done" role="status" tabindex="-1" hidden><h2>It’s packed</h2><p data-done></p><button type="button" class="btn pale" data-act="again">Make another</button></div>
</section>
</main>

<footer class="film bed" id="bed" data-film="bed">
  <div class="view">
    <img class="a" src="media/group.webp" width="2560" height="1440" alt="All six clay residents standing in a row in the pink valley, sulking" loading="lazy"><video muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video><canvas aria-hidden="true"></canvas><img class="b" src="media/night.webp" width="2560" height="1440" alt="The valley at night under a pink moon, with all six fast asleep and leaning on each other" loading="lazy">
    <div class="night"><p class="bye">Everyone ends up asleep.</p><p class="small">Lump is an invented shop, made as an example for Fastidious. Nothing is for sale and nothing you type leaves this page. The pictures and films were generated for it.</p><p class="small"><a href="#top">Back to the first lump</a> <a href="#residents">Wake them up</a></p></div>
  </div>
</footer>
<script src="lump.js?v=1" defer></script>
<script src="slab.js?v=1" defer></script>
<script src="page.js?v=2" defer></script>
</body>
</html>
'''
OUT.write_text(html)
