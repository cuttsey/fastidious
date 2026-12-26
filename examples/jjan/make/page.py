"""Writes site/index.html, so the five members are described once. python3 page.py"""
import pathlib
M = [
 dict(id="mong", name="Mong", ko="몽", fruit="Cloud", part="Main vocal", colour="#70d6ff", taste="Cold milk, vanilla, a nap in a field.", about="Mong is the foam on top. Always half asleep, never off key.", likes="Late trains, big headphones, the last sip", s=(4, 1, 2)),
 dict(id="boki", name="Boki", ko="보키", fruit="Peach", part="Visual", colour="#ff70a6", taste="White peach, eaten over the sink.", about="Boki is named after boksunga, the Korean for peach. Waves at every fridge, in case it is a camera.", likes="Mirrors, ribbon, being first in the photo", s=(5, 1, 3)),
 dict(id="yuja", name="Yuja", ko="유자", fruit="Yuja", part="Leader", colour="#ffd670", taste="Sharp yellow citrus with honey behind it.", about="Yuja is a knobbly Korean citrus with too much zest for one fruit. Counts everybody in.", likes="Clipboards, sunrise, a firm handshake", s=(3, 4, 4)),
 dict(id="halla", name="Halla", ko="할라", fruit="Hallabong", part="Main rapper", colour="#ff9770", taste="Jeju tangerine, turned up loud.", about="Hallabong has a bump on top like Hallasan, the mountain on Jeju. Halla calls it a hairstyle.", likes="Bass, sea wind, finishing your sentence", s=(4, 3, 4)),
 dict(id="mae", name="Mae", ko="매", fruit="Green plum", part="The youngest", colour="#e9ff70", taste="Green plum. Your cheeks will notice.", about="Maesil is the green plum. The youngest of a group is the maknae. Mae is plainly both.", likes="Sour sweets, pranks, one good fang", s=(2, 5, 5)),
]
LAZY = ' loading="lazy"'
def pose(m, p, lazy=True, w=430): return f'<img class="p-{p}" src="media/{m["id"]}-{p}.webp" alt="" width="860" height="980"{LAZY if lazy else ""} draggable="false">'
def wave(a, b, c): return f'<svg class="wave" viewBox="0 0 2880 200" preserveAspectRatio="none" aria-hidden="true"><path fill="{a}" d="M0 60C240 0 480 0 720 60s480 60 720 0 480-60 720 0 480 60 720 0V200H0Z"/><path fill="{b}" d="M0 100c240-60 480-60 720 0s480 60 720 0 480-60 720 0 480 60 720 0V200H0Z"/><path fill="{c}" d="M0 146c240-60 480-60 720 0s480 60 720 0 480-60 720 0 480 60 720 0V200H0Z"/></svg>'
CROWD = '<div class="crowd" aria-hidden="true"><img src="media/crowd.webp" alt="" loading="lazy" draggable="false"></div>'
dots = lambda n, w: "<span class=fizz aria-hidden=true>" + "".join("<i class=on></i>" if i < n else "<i></i>" for i in range(5)) + f"</span><span class=sr>{n} out of 5</span>"
hero = "".join(f'<button class="m m-{m["id"]}" data-pick="{m["id"]}" type="button" aria-pressed="{"true" if m["id"]=="yuja" else "false"}"><span class="hop">{pose(m,"dance",False)}{pose(m,"sing")}{pose(m,"jump")}</span><span class="tag">{m["name"]}<span class="sr">: put {m["fruit"].lower()} soda on the can</span></span></button>' for m in M)
cards = "".join(f'''<li class="card c-{m["id"]}" data-card="{m["id"]}"><button type="button" class="flip" aria-pressed="false"><span class="face front"><img src="media/card-{m["id"]}.webp" alt="{m["name"]}, a selfie" width="900" height="1350" loading="lazy" draggable="false"><span class="foil" aria-hidden="true"></span><span class="sig" aria-hidden="true">{m["name"]}</span></span><span class="face rear"><b lang="ko">{m["ko"]}</b><span>Likes</span><em>{m["likes"]}.</em></span><span class="sr">Turn {m["name"]}'s photocard over</span></button></li>''' for m in M)
infos = "".join(f'''<article class="info" id="info-{m["id"]}" data-info="{m["id"]}"{"" if m["id"]=="yuja" else " hidden"}><h3>{m["name"]}</h3><p class="role">{m["part"]}, {m["fruit"].lower()} soda</p><p class="taste">{m["taste"]}</p><p>{m["about"]}</p><dl>{"".join(f"<div><dt>{k}</dt><dd>{dots(v,k)}</dd></div>" for k, v in zip(("Sweet","Sharp","Fizzy"), m["s"]))}</dl></article>''' for m in M)
PARTS = dict(mong=("Mong", "dreamy chords"), boki=("Boki", "the hook"), yuja=("Yuja", "the tune"), halla=("Halla", "the beat"), mae=("Mae", "the bass"))
mix = "".join(f'<button class="m part" type="button" data-part="{m["id"]}" aria-pressed="false" style="--c:{m["colour"]}"><span class="beam" aria-hidden="true"></span><span class="hop">{pose(m,"dance")}{pose(m,"sing")}{pose(m,"jump")}</span><span class="tag"><b>{PARTS[m["id"]][0]}</b> {PARTS[m["id"]][1]}</span></button>' for m in M)
shelf = "".join(f'<li><button type="button" data-add="{m["id"]}" style="--c:{m["colour"]}"><img src="media/can-{m["id"]}.webp" alt="" width="440" height="1040" loading="lazy" draggable="false"><span>Add {m["fruit"].lower() if m["id"]!="yuja" else "yuja"}</span></button></li>' for m in M)
bows = "".join(f'<li class="m" style="--i:{i}"><span class="hop">{pose(m,"bow")}{pose(m,"jump")}</span></li>' for i, m in enumerate(M))
html = f'''<!doctype html>
<html lang="en-GB" data-flavour="yuja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jjan: soda with a fan club</title>
<meta name="description" content="Jjan is a five-flavour soda from an invented Korean fruit group. Spin the can, open it, clink it and mix the single.">
<meta name="theme-color" content="#ffd670">
<link rel="icon" href="media/icon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/mochiy-pop-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Skip to the soda</a>
<header class="bar">
  <a class="logo" href="#top"><b lang="ko">짠</b><span>Jjan</span></a>
  <nav aria-label="Main"><a href="#line-up">Line-up</a><a href="#clink">The clink</a><a href="#single">The single</a><a href="#inside">Inside</a></nav>
  <button class="sound" type="button" aria-pressed="false"><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i><span>Sound <b>off</b></span></button>
  <a class="buy" href="#six-pack">Six-pack <b data-count>0</b><span class="sr"> cans chosen</span></a>
</header>
<main id="main">

<section class="hero" id="top" aria-labelledby="h1">
  <div class="stage">
    <div class="set">
      <img class="back" src="media/stage.webp" alt="" width="2880" height="1620" fetchpriority="high" draggable="false">
      <h1 id="h1"><span class="sr">Jjan, soda with a fan club</span><span class="word" aria-hidden="true"><b>J</b><b>J</b><b class="gap"></b><b>A</b><b>N</b></span></h1>
      <div class="can3d hero-can" data-slot="hero"><img class="still" src="media/can-yuja.webp" alt="A cold slim can of Jjan yuja soda, printed with the Korean syllable 짠 and Yuja, the leader of the group" width="440" height="1040" draggable="false"><canvas aria-hidden="true"></canvas></div>
      <div class="group" role="group" aria-label="Pick a member to change the can">{hero}</div>
    </div>
  </div>
  <div class="lip">
    <p class="lead">Five Korean fruit sodas. One pop group. Pick a member and the can changes.</p>
    <button class="big" type="button" data-open><span>Open the can</span></button>
    <p class="hint"><span class="mouse">Drag to spin it. Stroke the cold off with your pointer.</span><span class="touch">Swipe across the can to spin it.</span></p>
  </div>
</section>

<section class="lineup" id="line-up" aria-labelledby="h-line">
  {CROWD}
  <div class="wrap">
    <h2 id="h-line">Meet the line-up</h2>
    <ul class="fan">{cards}</ul>
    <div class="infos" aria-live="polite">{infos}<div class="step"><button type="button" class="big small" data-step="-1"><span>Back one</span></button><button type="button" class="big small" data-step="1"><span>Next member</span></button></div></div>
  </div>
</section>

<section class="clink" id="clink" aria-labelledby="h-clink">
  {wave("#fff8e1", "#ff70a6", "#70d6ff")}
  <div class="pin">
    <div class="say"><h2 id="h-clink">Say it when cans meet</h2><p><b lang="ko">짠</b>, said “jjan”, is the sound of glasses touching. It also means <span class="nb">“ta-da”</span>.</p><p class="salty">The same syllable can also mean salty. The soda is not.</p></div>
    <p class="boom" aria-hidden="true" lang="ko">짠!</p>
    <div class="can3d left" data-slot="left"><img class="still" src="media/can-boki.webp" alt="" width="440" height="1040" loading="lazy"><canvas aria-hidden="true"></canvas></div>
    <div class="can3d right" data-slot="right"><img class="still" src="media/can-mae.webp" alt="" width="440" height="1040" loading="lazy"><canvas aria-hidden="true"></canvas></div>
    <div class="again"><button class="big" type="button" data-clink><span>Clink</span></button><p aria-live="polite"><span data-clinks>No clinks yet.</span></p></div>
  </div>
</section>

<section class="single" id="single" aria-labelledby="h-single">
  {wave("#fff8e1", "#ff9770", "#3b1030")}
  <div class="wrap">
    <h2 id="h-single">Mix the debut single</h2>
    <p>Each member has a part. Tap them in, tap them out.</p>
    <div class="band" role="group" aria-label="Members in the mix">{mix}</div>
    <div class="desk"><button class="big" type="button" data-play aria-pressed="false"><span>Start the music</span></button><button class="big plain" type="button" data-all><span>Everybody in</span></button><ol class="steps" aria-hidden="true">{"<li></li>"*16}</ol><p class="now" aria-live="polite">Quiet, for now.</p></div>
  </div>
  {CROWD}
</section>

<section class="inside" id="inside" aria-labelledby="h-inside">
  <img class="photo" src="media/splash.webp" alt="An opened can of yuja soda standing in splashing soda, crushed ice and halved yuja" width="3000" height="1688" loading="lazy">
  <canvas class="rise" aria-hidden="true"></canvas>
  <div class="wrap">
    <h2 id="h-inside">Fruit first, then bubbles</h2>
    <p>Pressed yuja, sparkling water, a little honey. Best at 4°C, straight from the can.</p>
    <dl><div><dt>In the can</dt><dd>330 ml</dd></div><div><dt>Real juice</dt><dd>12%</dd></div><div><dt>Sugar</dt><dd>9 g</dd></div><div><dt>Energy</dt><dd>46 kcal</dd></div></dl>
    <p class="note">Sample figures for an invented drink.</p>
  </div>
</section>

<section class="pack" id="six-pack" aria-labelledby="h-pack">
  {wave("#ff70a6", "#70d6ff", "#fff8e1")}
  <div class="wrap">
    <div class="top"><h2 id="h-pack">Cast your six-pack</h2><p>Any six cans, £9.60. Repeats are fine. We all have a favourite.</p></div>
    <ul class="shelf">{shelf}</ul>
    <form novalidate>
      <div class="box"><ol class="slots" aria-label="Your six cans">{"".join(f"<li><button type=button disabled><span class=sr>Space {i+1}, empty</span></button></li>" for i in range(6))}</ol><p class="carton" aria-hidden="true"><b lang="ko">짠</b><span>Six for the show</span></p></div>
      <div class="sum">
        <p class="tally" aria-live="polite" id="tally">Six spaces to fill.</p>
        <p class="err" id="err-pack" role="alert"></p>
        <label for="who">Your first name, for the carton</label>
        <input id="who" name="who" autocomplete="given-name" maxlength="24" aria-describedby="err-who">
        <p class="err" id="err-who" role="alert"></p>
        <div class="go"><button class="big" type="submit"><span>Pack it, £9.60</span></button><button class="link" type="button" data-fill>Fill it for me</button></div>
        <p class="note">A demonstration. Nothing is sold, sent or stored.</p>
      </div>
    </form>
    <div class="done" tabindex="-1" hidden><h3></h3><p></p><button class="big" type="button" data-reset><span>Cast another</span></button></div>
  </div>
</section>
</main>

<footer>
  {wave("#ff70a6", "#ff9770", "#e9ff70")}
  <ul class="bow" aria-hidden="true">{bows}</ul>
  <p class="greet"><span lang="ko">둘, 셋! 안녕하세요, 짠입니다!</span></p>
  <p>Two, three. Hello, we are Jjan.</p>
  <nav aria-label="Footer"><a href="#line-up">Line-up</a><a href="#clink">The clink</a><a href="#single">The single</a><a href="#inside">Inside</a><a href="#six-pack">Six-pack</a></nav>
  <p class="note">Jjan is an invented soda and an invented group, made to show what Fastidious can do. Pictures were made with an image generator, the can is live 3D, and the music is played by code in your browser.</p>
</footer>
<canvas class="fx" aria-hidden="true"></canvas>
<script src="site.js" defer></script>
</body>
</html>
'''

pathlib.Path(__file__).parent.parent.joinpath("site/index.html").write_text(html)
