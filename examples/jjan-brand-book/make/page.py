"""Writes site/index.html, site/tokens.css, site/tokens.json and site/icons. python3 make/page.py"""
import json, pathlib, re
SITE = pathlib.Path(__file__).resolve().parent.parent / "site"
M = [
 dict(id="mong", name="Mong", ko="몽", fruit="cloud", part="Main vocal", c="sky", h=91, keep="White headphones, always on or round the neck.", never="Wide awake. The one exception is mid-jump.", job="Quiet words, late nights, anything about rest."),
 dict(id="boki", name="Boki", ko="보키", fruit="peach", part="Visual", c="pink", h=88, keep="Two leaves, tied like a ribbon.", never="Caught from a bad side. Boki has checked.", job="Beauty, gifts, anything with a mirror in it."),
 dict(id="yuja", name="Yuja", ko="유자", fruit="yuja", part="Leader", c="butter", h=100, keep="One leaf, and the lightstick on big days.", never="Behind the others. The leader stands in the middle.", job="Launches, notices, counting everybody in."),
 dict(id="halla", name="Halla", ko="할라", fruit="hallabong", part="Main rapper", c="coral", h=90, keep="The topknot, and a headset microphone.", never="A leaf. That is a tangerine, and Halla is not.", job="Events, dares, anything said fast."),
 dict(id="mae", name="Mae", ko="매", fruit="green plum", part="The youngest", c="lime", h=78, keep="The leaf beret, and one tiny fang.", never="Taller than anybody. Not on tiptoe, not on a box.", job="Jokes, competitions, sour news."),
]
C = [("sky", "Sky", "#70d6ff", "Cloud soda. Mong.", 12), ("pink", "Pink", "#ff70a6", "Peach soda. Boki. Also the drop edge on most of what we print.", 18), ("butter", "Butter", "#ffd670", "Yuja soda. Yuja. The flavour we show first.", 22), ("coral", "Coral", "#ff9770", "Hallabong soda. Halla.", 12), ("lime", "Lime", "#e9ff70", "Green plum soda. Mae.", 10), ("cream", "Cream", "#fff8e1", "The can’s own pale. Paper, labels and quiet places.", 16), ("plum", "Plum", "#3b1030", "All words, all outlines and every night scene. We have no black.", 10)]
HEX = {k: h for k, _, h, _, _ in C}
rgb = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
def lum(h): v = [(x/255/12.92 if x/255 <= .03928 else ((x/255+.055)/1.055)**2.4) for x in rgb(h)]; return .2126*v[0]+.7152*v[1]+.0722*v[2]
def ratio(a, b): a, b = sorted((lum(a), lum(b)), reverse=True); return (a+.05)/(b+.05)
ICONS = {
 "can": ("Can", "The drink, or how many of them", '<rect x="6.5" y="3" width="11" height="18" rx="3"/><path d="M6.5 13c3-2.6 6 1.8 11-.6"/>'),
 "open": ("Open", "Opens the can, a drawer, a story", '<path d="M4 15.5c0-2.5 3.6-4.5 8-4.5s8 2 8 4.5-3.6 4.5-8 4.5-8-2-8-4.5Z"/><path d="M12 15.5 15.5 4.5q1-2 3-1.2t1.2 3L15 15"/>'),
 "clink": ("Clink", "Share, or say yes together", '<rect x="3.6" y="8.5" width="6.4" height="12" rx="2" transform="rotate(-10 7 14.5)"/><rect x="14" y="8.5" width="6.4" height="12" rx="2" transform="rotate(10 17 14.5)"/><path d="M12 2.5v3M7.6 3.8l1.3 2M16.4 3.8l-1.3 2"/>'),
 "turn": ("Turn", "Turns something you can hold", '<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5"/><path d="M18 2.8v4.4h-4.4"/>'),
 "sound": ("Sound", "On when it moves, off when it rests", '<path d="M5 10v4M9.7 6v12M14.4 8.5v7M19 4.5v15"/>'),
 "card": ("Photocard", "A member, a profile, a turn-over", '<rect x="4" y="3" width="12" height="17" rx="2.5"/><path d="M19.5 7v11.500q0 2.500-2.500 2.500H10"/><path d="M8 13.500q2 2 4 0"/>'),
 "stick": ("Lightstick", "A favourite. Lit means chosen", '<circle cx="14.500" cy="8" r="5"/><path d="m10.800 11.800-6.300 7.500M14.500 5.500v0"/>'),
 "pack": ("Six-pack", "The basket", '<path d="M4 9.500h16v9q0 2-2 2H6q-2 0-2-2Z"/><path d="M8.500 9.500V6q0-2.500 3.500-2.500T15.500 6v3.500"/><path d="M4 14.500h16"/>'),
}
FLOW = lambda s: re.sub(r"(\.\d)00", r"\1", s)
def icon(k): return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{FLOW(ICONS[k][2])}</svg>'
TRACKS = [ # id, title, object on the table, its place on the table (x, y in per cent of the table, width in vmin, turn), what it is
 ("letter", "The letter", "letter", (17, 21, 23, -9), "What we stand for"),
 ("chant", "The fan chant", "megaphone", (84, 20, 24, 8), "How we talk"),
 ("stickers", "The stickers", "flat-halla", (8, 51, 18, -12), "The logo"),
 ("colours", "Official colours", "lightstick", (91.5, 50, 22, 4), "Colour"),
 ("lettering", "Loud lettering", "beads", (34.5, 88, 17, 0), "Type"),
 ("members", "The members", "charms", (69.5, 87, 18, 7), "Characters"),
 ("can", "The can", "can-yuja", (52, 97, 12, -14), "Packaging"),
 ("photobook", "The photobook", "camera", (14.500, 77, 24, -7), "Pictures"),
 ("poster", "The fold-out poster", "poster", (86, 82, 25, 3), "Layout"),
 ("steps", "The dance steps", "trainer", (37, 12, 19, -8), "Motion"),
 ("single", "The single", "disc", (63, 12, 16, 0), "Sound"),
 ("signs", "Secret signs", "tambourine", (74.500, 55, 0, 0), "Codes and icons"),
 ("tour", "The tour", "pass", (26, 55, 0, 0), "In the world"),
 ("encore", "The encore", "box", (50, 50, 0, 0), "Files and people"),
]
N = {t[0]: i + 1 for i, t in enumerate(TRACKS)}
def st(k): return f'<i class="st {k}"><span>{dict(set="Settled", rec="Suggested", ask="To decide")[k]}</span></i>'
def head(id, h2, purpose, extra=""): t = next(t for t in TRACKS if t[0] == id); return f'<header class="hd"><p class="no"><b>{N[id]:02}</b> {t[4]}</p><h2 id="h-{id}">{h2}</h2><p class="for">{purpose}</p>{extra}</header>'
def rules(*rs): return '<ol class="rules">' + "".join(f"<li><b>{a}</b> {b} {st(k)}</li>" for a, b, k in rs) + "</ol>"
def why(s): return f'<p class="why"><b>Why</b> {s}</p>'
def wave(a, b, c): return f'<svg class="wave" viewBox="0 0 2880 200" preserveAspectRatio="none" aria-hidden="true"><path fill="{a}" d="M0 60C240 0 480 0 720 60s480 60 720 0 480-60 720 0 480 60 720 0V200H0Z"/><path fill="{b}" d="M0 100c240-60 480-60 720 0s480 60 720 0 480-60 720 0 480 60 720 0V200H0Z"/><path fill="{c}" d="M0 146c240-60 480-60 720 0s480 60 720 0 480-60 720 0 480 60 720 0V200H0Z"/></svg>'
def img(src, alt="", w=0, h=0, cls="", lazy=True): return f'<img src="media/{src}" alt="{alt}"{f" width={w} height={h}" if w else ""}{f" class={cls}" if cls else ""}{" loading=lazy" if lazy else ""} draggable="false">'
def pick(name, legend, opts, on, cls=""): return f'<fieldset class="pick {cls}"><legend>{legend}</legend>' + "".join(f'<label><input type="radio" name="{name}" value="{v}"{" checked" if v == on else ""}><span>{t}</span></label>' for v, t in opts) + "</fieldset>"
SIZE = {"lightstick": (851, 900), "disc": (900, 899), "trainer": (900, 527), "megaphone": (896, 900), "camera": (900, 897), "charms": (900, 887), "letter": (835, 900), "poster": (898, 900), "beads": (893, 900), "tambourine": (855, 900), "pass": (750, 900), "box": (893, 900), "can-yuja": (440, 1040), "flat-halla": (571, 684)}
table = "".join(f'<a class="ob" href="#{i}" style="--X:{x}%;--Y:{y}%;--W:{w};--r:{r}deg;--i:{n}" data-ob="{i}"><span class="lift">{img(o + ".webp", "", *SIZE[o], lazy=False)}</span><span class="tag">{t}</span></a>' for n, (i, t, o, (x, y, w, r), _) in enumerate(TRACKS) if w)
tracklist = "".join(f'<li><a href="#{i}">{img(o + ".webp", "", *SIZE[o])}<b>{N[i]:02}</b><span>{t}<small>{d}</small></span></a></li>' for i, t, o, _, d in TRACKS)
bias = "".join(f'<label style="--c:var(--{m["c"]})"><input type="radio" name="bias" value="{m["id"]}"{" checked" if m["id"] == "yuja" else ""}><span><span class="sr">{m["name"]}, {m["fruit"]}</span></span></label>' for m in M)

chant = [ # where, in tune, off key, reason
 ("Headline", "Say it when cans meet", "Elevate your refreshment moments", "Tell people what to do with their hands."),
 ("Button", "Cast your six-pack", "Shop now", "A button says what happens in our world."),
 ("Flavour", "White peach, eaten over the sink.", "A delicious, juicy peach taste sensation.", "One true scene beats three nice words."),
 ("Mistake", "Mae needs a name to write on the carton.", "Error: this field is required.", "Say who is waiting and what they need."),
 ("Thank you", "Packed, Sora. Yuja approves.", "Your order has been successfully submitted!", "The joke comes after the fact, never instead of it."),
]
lines = "".join(f'<li><button type="button" class="line" aria-pressed="false"><small>{w}</small><span class="in">{a}</span><span class="off">{b}</span></button><p>{r}</p></li>' for w, a, b, r in chant)
tubes = "".join(f'<li style="--c:{h};--g:{g}"{" class=dark" if k == "plum" else ""}><button type="button" class="tube" data-c="{k}" data-copy="{h}"><b>{n}</b><span class="hex">{h}</span><span class="more"><span>RGB {" ".join(map(str, rgb(h)))}</span><span>--{k}</span><span>{d}</span></span><span class="sr">Copy {h}</span></button></li>' for k, n, h, d, g in C)
PAIRS = [("plum", k) for k in ("cream", "lime", "butter", "sky", "coral", "pink")] + [(k, "plum") for k in ("cream", "lime", "butter", "sky", "coral", "pink")]
name = {k: n for k, n, *_ in C}
pairs = "".join(f'<li style="background:{HEX[g]};color:{HEX[t]}"><b>{name[t]} on {name[g].lower()}</b><span>{ratio(HEX[g], HEX[t]):.1f} to 1</span></li>' for t, g in PAIRS)
chart = "".join(f'<li class="who" style="--h:{m["h"]};--c:var(--{m["c"]})"><button type="button" data-who="{m["id"]}" aria-pressed="{"true" if m["id"] == "yuja" else "false"}"><span class="hop"><img class="p-dance" src="media/{m["id"]}-dance.webp" alt="" width=860 height=980 loading=lazy draggable="false"><img class="p-jump" src="media/{m["id"]}-jump.webp" alt="" width=860 height=980 loading=lazy draggable="false"></span><span class="tag">{m["name"]}<small>{m["h"]}</small></span></button></li>' for m in M)
files = "".join(f'''<article class="file" data-file="{m["id"]}"{"" if m["id"] == "yuja" else " hidden"}><h3>{m["name"]} <span lang="ko">{m["ko"]}</span></h3><p class="role">{m["part"]}. {m["fruit"].capitalize()} soda.</p><dl><div><dt>Always</dt><dd>{m["keep"]}</dd></div><div><dt>Never</dt><dd>{m["never"]}</dd></div><div><dt>Send for</dt><dd>{m["job"]}</dd></div><div><dt>Height</dt><dd>{"The measure for the others: 100." if m["h"] == 100 else f"{m['h']} for every 100 of Yuja."}</dd></div></dl></article>''' for m in M)
SHOTS = [("hands", "The clink", "People", "Two sunlit hands knock a yellow and a pink can of Jjan together against a blue wall", [(50, 24, "The touch is the subject", "Cans meet at the shoulder, in the middle of the frame."), (60, 69, "The cold is real", "Beads of water on every can. Dry cans look warm."), (66, 88, "One sun, one shadow", "Hard light from a single side. No second lamp.")]),
 ("splash", "The product", "Product", "An open can of yuja soda in splashing soda with halved fruit and ice", [(76, 38, "The label faces us", "The whole syllable can be read. Never cut it with the edge."), (90, 72, "The fruit is there too", "Whole or cut, never a drawing of it."), (24, 50, "Room for words", "One side stays empty, in the flavour’s own colour.")]),
 ("truck", "The place", "Places", "A sky-blue Jjan soda truck under cherry blossom beside a river", [(57, 42, "One loud thing", "The truck shouts, so the street stays quiet."), (62, 12, "Somebody came along", "One member per place, doing something."), (15, 30, "Real weather", "Blossom, rain, dusk. Never a blank studio sky.")]),
 ("rail", "The goods", "Goods", "Jjan sweatshirt, jacket, tote bag, cap and towel hanging from a chrome rail", [(19, 50, "You can feel the cloth", "Side light, so weave and stitching show."), (55, 74, "Goods can skip the logo", "The wave is enough on its own."), (92, 20, "One colour behind", "A single flat flavour, wall to wall.")]),
 ("show", "The night", "Shows", "The five members on a round stage in front of thousands of lightsticks", [(50, 63, "All five, in order", "Mong, Boki, Yuja, Halla, Mae. Left to right."), (15, 24, "Plum, never black", "Night scenes keep the ink’s warm purple."), (42, 86, "The crowd is in it", "We photograph the fans as often as the band.")])]
shots = "".join(f'<figure class="shot" data-shot="{i}"{"" if i == "hands" else " hidden"}><img src="media/{i}{"" if i == "splash" else ""}.webp" alt="{alt}" width="2880" height="1620" loading="lazy" draggable="false">' + "".join(f'<button type="button" class="spot" style="left:{x}%;top:{y}%" aria-expanded="false"><b>{k + 1}</b><span><strong>{a}</strong> {b}</span></button>' for k, (x, y, a, b) in enumerate(sp)) + "</figure>" for i, t, k, alt, sp in SHOTS)
MOVES = [("bounce", "Bounce", "cubic-bezier(.3,1.7,.5,1)", 350, "Anything smaller than a hand: buttons, tags, cans.", "yuja"), ("glide", "Glide", "cubic-bezier(.2,.8,.2,1)", 700, "Anything bigger than a hand: panels, cards, colour floods.", "mong"), ("drop", "Drop", "cubic-bezier(.3,1.7,.5,1)", 900, "Loud words arriving, one letter at a time.", "halla"), ("squash", "Squash", "cubic-bezier(.3,0,.7,1)", 517, "A member on the beat. Down on the count, up between.", "mae")]
moves = "".join(f'<li data-move="{k}" data-ease="{e}" data-ms="{ms}"><button type="button"><span class="floor"><span class="hop">{img(f"{w}-dance.webp", "", 860, 980)}</span></span><svg viewBox="0 0 120 90" aria-hidden="true"><path class="grid" d="M10 80H110M10 20H110"/><path class="curve"/><circle r="5"/></svg><b>{n}</b></button><p>{d}</p><code>{e.replace(",", ", ")}</code><span class="ms">{ms} ms</span></li>' for k, n, e, ms, d, w in MOVES)
PARTS = [("mong", "dreamy chords"), ("boki", "the hook"), ("halla", "the beat"), ("yuja", "the tune"), ("mae", "the bass")]   # clockwise round the disc
slices = "".join(f'<button type="button" data-part="{i}" aria-pressed="false" style="--a:{a}deg;--c:var(--{next(m["c"] for m in M if m["id"] == i)})"><b>{i.capitalize()}</b> {d}</button>' for (i, d), a in zip(PARTS, (-36, 36, 108, 180, 252)))
codes = [("edge", "The sticker edge", "White, all the way round, as thick as a finger.", "Loud words, the mark, flat members.", "Running text."), ("drop", "The drop edge", "A second colour, down and to the right.", "Everything with a sticker edge.", "To the left, or blurred like a shadow."), ("wave", "The pour", "Three waves, always three, always moving.", "Between two colours, along the foot of a can or a wall.", "Upside down. Soda does not do that."), ("fizz", "The fizz", "Bubbles that rise and get out of your way.", "Behind things, or as a score out of five.", "Falling. See above."), ("bow", "The bow", "The group bows, then counts to three and says hello.", "Endings: footers, receipts, last frames.", "The start of anything.")]
codehtml = "".join(f'<li class="code c-{k}"><span class="demo" aria-hidden="true">{dict(edge="<b lang=ko>짠</b>", drop="<b lang=ko>짠</b>", wave=wave("#fff8e1", "#ff70a6", "#ffd670"), fizz="<i></i>" * 9, bow=img("boki-bow.webp", "", 860, 980)+img("boki-jump.webp", "", 860, 980))[k]}</span><h3>{t}</h3><p>{a}</p><dl><div><dt>Use it for</dt><dd>{b}</dd></div><div><dt>Never</dt><dd>{c}</dd></div></dl></li>' for k, t, a, b, c in codes)
iconhtml = "".join(f'<li>{icon(k)}<b>{t}</b><span>{d}</span></li>' for k, (t, d, _) in ICONS.items())
TOUR = [("vend", "Back street, Seoul", "A drinks machine", "A dusk street in Seoul with a glowing yellow Jjan drinks machine and a vinyl Yuja waving on top", "The machine is one big can: colour above, pour below, mark in between."), ("popup", "Seoul, three weeks in spring", "The pop-up shop", "A pop-up shop with a giant dimensional 짠 on a butter-yellow wall and the five members on a podium", "One flavour owns the wall. The other four are on the shelves."), ("truck", "Riverside, Seoul", "The soda truck", "A sky-blue soda truck under cherry blossom with Boki on the roof", "Fans send trucks to film sets. Ours turns up for everybody."), ("rail", "At the stall", "Things to wear", "A sweatshirt, stage jacket, tote bag, cap and towel on a chrome rail", "The jacket has no logo. If you know, you know."), ("show", "Last night of the tour", "The show", "The five members on stage in front of thousands of lightsticks", "One syllable on the screen. The crowd does the rest.")]
tour = "".join(f'<figure class="stop" style="--n:{n}">{img(f"{k}.webp", alt, 2880, 1620)}<figcaption><b>{t}</b><span>{w}. Concept.</span><p>{d}</p></figcaption></figure>' for n, (k, w, t, alt, d) in enumerate(TOUR))
LOGOS = [("jjan-symbol", "The mark", "Colour. Goes anywhere, because it brings its own edge.", "butter"), ("jjan-lockup", "Mark and name", "For people who cannot read Hangul yet.", "sky"), ("jjan-word", "The name", "Only where the mark is already in sight.", "pink"), ("jjan-symbol-plum", "One ink, plum", "Stamps, receipts, embossing. On cream or any flavour.", "cream"), ("jjan-symbol-cream", "One ink, cream", "The same, on plum.", "plum")]
logos = "".join(f'<li style="--c:var(--{g})"{" class=dark" if g == "plum" else ""}><span class="plate"><img src="logo/{f}.svg" alt="{t}" loading="lazy" draggable="false"></span><b>{t}</b><p>{d}</p><a href="logo/{f}.svg" download>Download SVG</a></li>' for f, t, d, g in LOGOS)
WRONG = [("squash", "Do not squeeze it."), ("paint", "Do not repaint it. Plum stays plum."), ("bare", "Do not peel the edge off to put it on a photograph."), ("font", "Do not type it. The mark is drawn, never set."), ("glow", "Do not add a glow or a soft shadow."), ("cut", "Do not crop it.")]
wrong = "".join(f'<li class="w-{k}"><span class="plate">{"<b lang=ko>짠</b>" if k == "font" else f"<img src=logo/jjan-symbol{"-plum" if k == "bare" else ""}.svg alt=\"\" loading=lazy draggable=false>"}</span><p>{d}</p></li>' for k, d in WRONG)
KIT = [("logos", "The mark", "11 SVG files", True), ("colours", "Colours", "CSS and JSON", True), ("members", "The members", "10 PNG cut-outs", False), ("icons", "Icons", "8 SVG files", False), ("fonts", "Fonts", "3 families, with licences", False), ("posters", "Your poster", "6 sizes, with your words on", True)]
kit = "".join(f'<label class="item"><input type="checkbox" name="kit" value="{k}"{" checked" if on else ""}><span><b>{t}</b><small>{d}</small></span></label>' for k, t, d, on in KIT)
OPEN = [("Print colours", "CMYK and Pantone values need proofs on can metal and on paper.", "Production"), ("Korean copy", "A native speaker should read every Korean line before it is printed.", "Editorial"), ("Trade mark", "Nobody has searched or registered the mark.", "Legal"), ("Label law", "Ingredients, allergens and recycling marks are not on the label yet.", "Production"), ("Real voices", "The five sing as synthesisers. Casting singers is a decision, not a detail.", "Music")]
openq = "".join(f"<li><b>{a}</b><span>{b}</span><i>{c}</i></li>" for a, b, c in OPEN)

html = f'''<!doctype html>
<html lang="en-GB" data-flavour="yuja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>How to be Jjan: the brand book</title>
<meta name="description" content="The brand book for Jjan, an invented Korean fruit soda with a fan club. Fourteen tracks: logo, colour, lettering, characters, can, pictures, motion and sound, with tools to try and files to take.">
<meta name="theme-color" content="#ffd670">
<link rel="icon" href="media/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="book.css?v=1">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#letter">Skip to track one</a>
<main id="main">

<section class="cover" id="top" aria-labelledby="h1">
  <div class="table">
    <h1 id="h1"><span class="sr">How to be Jjan. The brand book.</span><span class="word" aria-hidden="true"><span><b>H</b><b>o</b><b>w</b> <b>t</b><b>o</b></span><span><b>b</b><b>e</b> <b>J</b><b>j</b><b>a</b><b>n</b></span></span></h1>
    <nav class="obs" aria-label="Chapters on the table">{table}</nav>
  </div>
  <div class="lip"><p class="lead">The brand book, packed like a debut album. Fourteen tracks for anybody making something with our name on it.</p><p class="hint"><span class="mouse">Pick things up. Move them about. Click one to open its chapter.</span><span class="touch">Tap a thing to open its chapter.</span></p></div>
</section>

<section class="t letter" id="letter" aria-labelledby="h-letter">
  {wave("#ff70a6", "#ffffff", "#fff8e1")}
  <div class="wrap">
    <div class="paper">
      {head("letter", "Jjan is the sound of people being together", "It also comes in a can.")}
      <p class="big-p">In Korea, when glasses touch, somebody says <b lang="ko">짠</b>. It means cheers. It also means ta-da. We took both meanings and put bubbles in them.</p>
      <p>So we do not sell refreshment. Water does that. We sell the half second when everybody at the table is doing the same thing. Five fruits made a band because a band is the only group of people who agree on when to come in.</p>
      <p>If what you are making gives somebody a reason to look up and raise something, it is Jjan. If it only sits there looking sweet, it is a different soda.</p>
      <p class="sign"><img src="logo/jjan-symbol.svg" alt="짠" loading="lazy"><span>Version 1.0<br>December 2026</span></p>
    </div>
    <div class="shifts"><h3>What we swap</h3><ul><li><s>A drink</s><b>A reason to raise one</b></li><li><s>A mascot on a label</s><b>A member with a job</b></li><li><s>A slogan to read</s><b>A noise to make</b></li><li><s>A target market</s><b>Whoever is at the table</b></li></ul></div>
    <div class="env" aria-hidden="true">{img("letter.webp", "", 835, 900)}</div>
  </div>
  <p class="key wrap">Every rule in this book has a stamp. <span>{st("set")} Settled: true of the can, the site or the group today.</span> <span>{st("rec")} Suggested: written for this book, open to argument.</span> <span>{st("ask")} To decide: a person has to choose.</span></p>
  <div class="wrap traits"><h3>How we behave</h3><ul>
    <li><b>Loud</b><p>Big words, whole walls of colour, a real noise.</p><p class="not">Loud is never rude. We do not interrupt people who are reading.</p></li>
    <li><b>Silly, with a straight face</b><p>The tangerine has a hairstyle. We report this as fact.</p><p class="not">We never wink at the joke or explain it.</p></li>
    <li><b>Generous</b><p>There is always a seat, a second can and a part to sing.</p><p class="not">No insiders. Every Korean word gets its meaning beside it.</p></li>
    <li><b>Exact</b><p>330 ml. 12% juice. The beat lands on the beat.</p><p class="not">Play stops at prices, ingredients and allergies.</p></li></ul>
    {why("A brand built on a noise people make together has to leave them something to do. Each trait leaves a gap for somebody else.")}
  </div>
</section>

<section class="t chant" id="chant" aria-labelledby="h-chant">
  {wave("#fff8e1", "#ffd670", "#ff70a6")}
  <div class="wrap">
    {head("chant", "Sing it, don’t announce it", "Write a headline, a button or an apology that sounds like us.")}
    <div class="horn" aria-hidden="true">{img("megaphone.webp", "", 896, 900)}</div>
    <ul class="lines">{lines}</ul>
    <p class="hint"><span>Press a line to hear it go wrong.</span></p>
    <div class="cols">
      {rules(("Say the thing.", "Name the object, the person or the action. Leave “moments” and “experiences” out of it.", "set"), ("One joke at a time.", "Then a full stop.", "set"), ("Facts stand alone.", "Prices, sizes and ingredients never share a sentence with a joke.", "set"), ("Teach the word once.", "Write 짠, then “said jjan”, then use it freely.", "rec"))}
      <div class="words"><h3>We say</h3><p>member, line-up, clink, photocard, six-pack, the single, pour, the bow</p><h3>We never say</h3><p class="cross">mascot, consumer, refreshing, delicious, indulge, moments, journey, fam</p></div>
      <div class="words"><h3>House style</h3><p>British spelling. Sentence case, even for titles. Numerals for anything you can count or drink. The exclamation mark lives inside the mark, and nowhere else.</p></div>
    </div>
    {why("Pop groups speak to fans one at a time. So do we.")}
  </div>
</section>

<section class="t stickers" id="stickers" aria-labelledby="h-stickers">
  {wave("#fff8e1", "#70d6ff", "#ffd670")}
  <div class="wrap">
    {head("stickers", "Stick it anywhere sensible", "Find out whether the mark works where you want to put it.")}
    <div class="desk">
      <div class="ground" data-ground="can" tabindex="0" role="application" aria-label="Practice surface. Use the arrow keys to move the sticker, plus and minus to change its size." aria-describedby="verdict"><span class="price" aria-hidden="true">330 ml</span><span class="zone" aria-hidden="true"></span><img class="stk" src="logo/jjan-symbol.svg" alt="" draggable="false"></div>
      <div class="ctl">
        {pick("ground", "Put it on", [("butter", "Butter"), ("pink", "Pink"), ("cream", "Cream"), ("plum", "Plum"), ("photo", "A photograph")], "butter")}
        {pick("ver", "Which mark", [("jjan-symbol", "Colour"), ("jjan-symbol-plum", "Plum ink"), ("jjan-symbol-cream", "Cream ink")], "jjan-symbol")}
        <label class="range">Size <input type="range" id="stk-size" min="14" max="420" value="230"></label>
        <label class="range">Tilt <input type="range" id="stk-tilt" min="-40" max="40" value="-4"></label>
        <p class="verdict" id="verdict" aria-live="polite"><b>Yuja approves.</b> <span>Plenty of room, big enough, right mark.</span></p>
      </div>
    </div>
    <ul class="logos">{logos}</ul>
    <div class="cols two">
      {rules(("Leave one bar of space.", "The bar is the thick stroke along the bottom of the mark. Nothing comes closer than that.", "rec"), ("24 pixels or 7 millimetres.", "Below that, use the name in plain text.", "rec"), ("Lean up to 8 degrees.", "Stickers are never quite straight. They are never falling over either.", "rec"), ("Change the drop, never the ink.", "The drop edge follows the flavour: pink for cloud, yuja and green plum, butter for peach, sky for hallabong.", "set"), ("One mark per surface.", "If the can is in the picture, the can is the logo.", "rec"))}
      <ul class="wrong">{wrong}</ul>
    </div>
    {why("The mark is traced from the lettering on the first can. The white edge means it can land on a wall, a lunchbox or a drum and still be itself.")}
  </div>
</section>

<section class="t colours dark" id="colours" aria-labelledby="h-colours">
  {wave("#fff8e1", "#70d6ff", "#3b1030")}
  <div class="wrap">{head("colours", "Five flavours, one ink", "Copy a colour, or check whether two of them can be read together.")}</div>
  <div class="tubes"><canvas aria-hidden="true"></canvas><ul>{tubes}</ul></div>
  <p class="copied" aria-live="polite">Press a tube to copy its colour.</p>
  <div class="wrap">
    <div class="cols two">
      {rules(("Pick one flavour and flood it.", "Around six tenths of the surface. Colour is the room, never the trim.", "rec"), ("Bring one guest.", "A second flavour, in the drop edge and the pour. A third may visit in the waves.", "rec"), ("Words are plum.", "On every flavour and on cream. On plum, words are cream or any flavour.", "set"), ("White is for edges.", "Sticker edges, trainers and foam. Pages and walls are cream.", "set"))}
      <div class="mix"><p class="share" aria-label="Six tenths main flavour, two tenths cream, one tenth plum, one tenth guest flavour"><i></i><i></i><i></i><i></i></p><p>Main flavour 60, cream 20, plum 10, guest 10.</p></div>
    </div>
    <h3>Pairs you can read</h3>
    <ul class="pairs">{pairs}</ul>
    <p class="note">Small text needs 4.5 to 1 under WCAG 2.2. All twelve pass. White on any flavour fails, so white never carries words there.</p>
    {why("K-pop groups choose official colours, so fans can fill a stadium with them. Ours come from the fruit.")}
    <p class="gap">{st("ask")} Print values for can metal and paper. They need real proofs.</p>
  </div>
</section>

<section class="t lettering" id="lettering" aria-labelledby="h-lettering">
  {wave("#fff8e1", "#ff70a6", "#70d6ff")}
  <div class="wrap">{head("lettering", "Say something loud", "Set your own words in our lettering, then keep the picture.")}</div>
  <div class="loud"><canvas width="2400" height="900" role="img" aria-label="Your words in Jjan lettering"></canvas><p class="word still" aria-hidden="true">Bring ice</p></div>
  <div class="wrap">
    <div class="ctl row"><label class="say">Your words <input id="say" maxlength="22" value="Bring ice" autocomplete="off" spellcheck="false"></label>{pick("drop", "Drop edge", [("pink", "Pink"), ("butter", "Butter"), ("sky", "Sky"), ("lime", "Lime"), ("coral", "Coral")], "pink", "dots")}<button class="big" type="button" data-save-word><span>Save as PNG</span></button><p class="said" aria-live="polite"></p></div>
    <div class="faces">
      <article class="f1"><p class="spec">Aa</p><h3>Mochiy Pop One</h3><p>For shouting. Titles, buttons, names, prices on a sign. Six words at most.</p><p class="abc">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789</p></article>
      <article class="f2"><p class="spec">Aa</p><h3>M PLUS Rounded 1c</h3><p>For talking. Everything longer than a shout, in regular and bold. Never below 16 pixels.</p><p class="abc">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789</p></article>
      <article class="f3"><p class="spec" lang="ko">안녕</p><h3>Jua</h3><p>For Korean words in a sentence. The mark itself is drawn, so Jua never stands in for it.</p><p class="abc" lang="ko">짠 몽 보키 유자 할라 매 안녕하세요</p></article>
    </div>
    <div class="cols two">
      {rules(("Edge is a sixth.", "White outline .16 of the letter height. Drop edge .045 across and .075 down.", "set"), ("Set it tight.", "Letters at minus 2 per cent, lines at 1.02.", "set"), ("Rock the big ones.", "Single letters may lean up to 5 degrees, turn and turn about. Only above 100 pixels.", "set"), ("Sentence case.", "The can shouts in capitals, so nothing else has to.", "set"))}
      <table class="scale"><caption>Sizes, phone to desktop</caption><thead><tr><th scope="col">Role</th><th scope="col">Phone</th><th scope="col">Desktop</th></tr></thead><tbody><tr><th scope="row">Loud</th><td>84</td><td>280</td></tr><tr><th scope="row">Heading</th><td>40</td><td>94</td></tr><tr><th scope="row">Button</th><td>17</td><td>22</td></tr><tr><th scope="row">Text</th><td>17</td><td>20</td></tr><tr><th scope="row">Smallest</th><td>16</td><td>16</td></tr></tbody></table>
    </div>
    {why("The letters are as round as the fruit and as fat as the can’s own. If a word looks inflated, it is ours. For email and office files, fall back to Arial Rounded, then Verdana.")}
  </div>
</section>

<section class="t members" id="members" aria-labelledby="h-members">
  {wave("#fff8e1", "#ff9770", "var(--main)")}
  <div class="wrap">{head("members", "Stand up straight, please", "Draw, place or write for a member without getting them wrong.")}
    <ul class="chart">{chart}</ul>
    <div class="desk2">
      <div class="turn" role="slider" tabindex="0" aria-label="Turn the member round" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0" aria-valuetext="Front"><span class="strip" style="background-image:url(media/turn-yuja.webp)"></span><span class="plinth" aria-hidden="true"></span><span class="ask">Drag to turn</span></div>
      <div class="files" aria-live="polite">{files}</div>
    </div>
    <div class="cols two">
      {rules(("Keep the order.", "Mong, Boki, Yuja, Halla, Mae, left to right. Yuja in the middle.", "set"), ("Eyes are plum.", "Big, glossy and low on the face, with a blush under each.", "set"), ("Jackets stay on.", "Cropped, buckled, the member’s own colour. White shirt, white platform trainers.", "set"), ("Vinyl in space, stickers on paper.", "Use the 3D member in photographs and on screens. Use the flat, outlined one in print.", "set"))}
      {rules(("Give them something to do.", "Dance, sing, jump or bow. Standing still is for this page.", "set"), ("They are not children.", "They have jobs and opinions. They never sell to children under 13.", "rec"), ("One takes the lead.", "The member of the flavour is in front. The others may help.", "rec"))}
    </div>
    <ul class="flats" aria-label="The five flat stickers">{"".join(f'<li>{img("flat-" + m["id"] + ".webp", m["name"] + " as a flat sticker", 560, 700)}</li>' for m in M)}</ul>
    {why("People choose a favourite, then forgive it everything except looking like somebody else.")}
  </div>
</section>

<section class="t cans" id="can" aria-labelledby="h-can">
  {wave("var(--main)", "#fff8e1", "#ff9770")}
  <div class="wrap">
    {head("can", "Everything in one column", "Lay out a label so the front of the can says it all.")}
    <div class="bench">
      <div class="can3d"><img class="still" src="media/can-yuja.webp" alt="A slim can of Jjan yuja soda" width="440" height="1040" loading="lazy" draggable="false"><canvas aria-hidden="true"></canvas></div>
      <div class="label"><img src="media/label-yuja.webp" alt="The label laid flat: the mark, the name, the flavour and the member in one narrow column, with waves running round" width="2496" height="1664" loading="lazy" draggable="false"><span class="eye" aria-hidden="true"></span><ol class="guides" aria-hidden="true"><li style="--l:33%;--w:34%;--t:0%;--h:100%"><b>Front column, 34% of the width</b></li><li style="--l:0%;--w:100%;--t:64%;--h:30%"><b>The pour</b></li><li style="--l:2%;--w:12%;--t:83%;--h:12%"><b>Size</b></li></ol></div>
      <div class="ctl row"><p class="hint"><span class="mouse">Run your pointer along the label. The can turns to match.</span><span class="touch">Slide a finger along the label. The can turns to match.</span></p><label class="tick"><input type="checkbox" id="guides"><span>Show the guides</span></label></div>
    </div>
    <div class="cols two">
      {rules(("Stay in the column.", "Mark, name, flavour, member, in that order from the top. A hand covers the rest.", "set"), ("The pour goes all the way round.", "Its two ends meet at the back without a step.", "set"), ("Plain colour behind the mark.", "Fruit and bubbles start outside the column.", "set"))}
      {rules(("Slim, 330 ml.", "Silver lid, silver base. The metal is never painted.", "set"), ("The cold is part of it.", "Show condensation in every picture of a can.", "set"), ("One flavour per tray.", "A mixed six-pack is the only place the colours sit together.", "rec"))}
    </div>
    {why("You see about a third of a can at once. The first label we drew was wider than that, and the member ended up round the side.")}
  </div>
</section>

<section class="t photobook" id="photobook" aria-labelledby="h-photobook">
  {wave("#e9ff70", "#ff70a6", "#fff8e1")}
  <div class="wrap">{head("photobook", "Bright, close, cold", "Take or choose a picture that belongs with the others.")}{pick("shot", "Turn the page", [(i, t) for i, t, *_ in SHOTS], "hands")}</div>
  <div class="frame">{shots}<span class="finder" aria-hidden="true"></span></div>
  <div class="wrap"><div class="cols two">
    {rules(("One hard sun.", "Clear light from one side and a shadow with an edge.", "set"), ("Fill it with a flavour.", "Backdrop, wall or sky. No white voids.", "set"), ("Get close.", "Close enough to count the beads of water.", "set"))}
    {rules(("Hands, yes. Faces, ask.", "Show people joining in. Real faces need written consent.", "rec"), ("No filters, no fading.", "Colours leave as clean as they arrived.", "set"), ("Say how it was made.", "Every picture in this book was made with an image generator. Say so wherever one appears.", "set"))}
  </div>{why("A cold can in hard sun is something you can nearly hear.")}</div>
</section>

<section class="t poster" id="poster" aria-labelledby="h-poster">
  {wave("#3b1030", "#ff70a6", "#e9ff70")}
  <div class="wrap">{head("poster", "One poster, every shape", "Make a poster that follows the layout rules, at the size you need.")}</div>
  <div class="maker">
    <div class="easel"><div class="sheet"><canvas role="img" aria-label="Your poster"></canvas><span class="safe" aria-hidden="true"></span><button type="button" class="grip" aria-label="Drag to change the shape. Arrow keys work too."></button></div></div>
    <div class="ctl">
      <label class="say">Your words <input id="line" maxlength="40" value="Say it when cans meet" autocomplete="off"></label>
      {pick("star", "Who is on it", [(m["id"], m["name"]) for m in M], "yuja")}
      {pick("size", "Shape", [("1080x1920", "Story"), ("1080x1350", "Post"), ("1080x1080", "Square"), ("1920x1080", "Screen"), ("1500x500", "X header"), ("2560x1440", "YouTube banner")], "1080x1350")}
      <p class="dims" aria-live="polite">1080 by 1350 pixels</p>
      <div class="go"><button class="big" type="button" data-save-poster><span>Save the poster</span></button><a class="link" href="#tour" data-hang>Hang it in Seoul</a></div>
    </div>
  </div>
  <div class="wrap"><div class="cols two">
    {rules(("Words, face, can.", "In that order of size. Everything else is optional.", "set"), ("Tall stacks, wide shares.", "Words on top when it is tall. Words on the left when it is wide.", "rec"), ("The pour is the floor.", "Three waves along the bottom. The member and the can stand in them.", "set"))}
    {rules(("One finger of margin.", "A twentieth of the shorter side, all round.", "rec"), ("The can signs it.", "It carries the mark, so nothing else has to.", "rec"), ("Mind the safe area.", "YouTube trims its banner to the middle 1546 by 423 on small screens. The dashed line shows it.", "set"))}
  </div>{why("The same three things in the same order are what make a stranger’s poster look like one of ours.")}</div>
</section>

<section class="t steps dark" id="steps" aria-labelledby="h-steps">
  {wave("#fff8e1", "#ff9770", "#3b1030")}
  <div class="wrap">{head("steps", "Learn the four moves", "Give anything on a screen the right step and the right time.")}
    <ul class="moves">{moves}</ul>
    <button class="big" type="button" data-all-moves><span>From the top, all together</span></button>
    <div class="cols two">
      {rules(("Small things bounce.", "They go a little too far, then settle.", "set"), ("Big things glide.", "A whole wall that bounces makes people seasick.", "set"), ("Nothing just fades.", "Things arrive from somewhere: up, round or out of the can.", "set"))}
      {rules(("Touch answers in a tenth of a second.", "The bounce can take longer. The answer cannot.", "rec"), ("Loops wait for the music.", "Idle members sway. They dance only when something is playing.", "set"), ("Still means still.", "If a person asks for less motion, everything lands in its last pose.", "set"))}
    </div>{why("Choreography is what makes five different fruits one group.")}
  </div>
</section>

<section class="t single" id="single" aria-labelledby="h-single">
  {wave("#fff8e1", "#70d6ff", "#ff70a6")}
  <div class="wrap">
    <div class="deck"><div class="disc">{img("disc.webp", "", 900, 899)}</div><div class="slices" role="group" aria-label="Parts of the single">{slices}</div><button class="hub" type="button" data-play aria-pressed="false"><span>Play</span></button></div>
    <div>
      {head("single", "Five parts, one clink", "Choose music and sounds that fit, and know when to stay quiet.")}
      <p class="now" aria-live="polite">Press a colour to bring that member in.</p>
      <div class="sig"><button class="big" type="button" data-clink><span>Hear the clink</span></button><canvas width="900" height="180" role="img" aria-label="The clink drawn as a sound wave: a sharp start and half a second of ringing"></canvas></div>
      {rules(("116 beats a minute.", "Quick enough to dance to, slow enough to drink to.", "set"), ("F, G, E minor, A minor.", "The turn that never quite lands. So people play it again.", "set"), ("End on the clink.", "Four high notes and a tap, half a second long. It closes every film.", "set"), ("Ask first.", "Sound is off until somebody turns it on, everywhere.", "set"))}
      {why("The name is a noise. If a film ends without it, the logo is missing.")}
    </div>
  </div>
</section>

<section class="t signs" id="signs" aria-labelledby="h-signs">
  {wave("#fff8e1", "#e9ff70", "#ffd670")}
  <div class="wrap">{head("signs", "Cover the logo. Still us?", "Use the five signs that say Jjan without the mark, and the few icons we allow.")}
    <ul class="codes">{codehtml}</ul>
    <div class="icons"><div><h3>Eight icons, and a reason for each</h3><p>Words come first. An icon is allowed when the thing it means only exists in our world, or when there is no room for the word. Nothing here stands for “ideas” or “growth”.</p>{rules(("24 grid, 2.25 stroke.", "Round ends and corners, like the letters.", "set"), ("One colour.", "Whatever colour the words beside it are.", "set"), ("With its word.", "Alone only where the word has already been learnt.", "rec"))}</div><ul>{iconhtml}</ul></div>
    {why("If four of the five signs are there, people know who it is from across a road.")}
  </div>
</section>

<section class="t tour" id="tour" aria-labelledby="h-tour">
  <figure class="stop screen"><img src="media/screen.webp" alt="A very large street screen above a wet zebra crossing in Seoul at dusk" width="2880" height="1620" loading="lazy" draggable="false"><canvas class="led" role="img" aria-label="Your poster on the screen"></canvas><figcaption>{head("tour", "Out in the world", "See the rules at full size.")}<p>Street screen, Seoul. Concept. It is showing the poster you made in track nine.</p><a class="link" href="#poster">Change it</a></figcaption></figure>
  {tour}
  <div class="wrap devices"><div><h3>On a laptop, on a phone</h3><p>The site is where the brand does everything at once: the can turns, the members dance, the page floods. Filmed from the working page.</p><a class="link" href="https://github.com/cuttsey/fastidious/tree/main/examples/jjan">See the site’s files</a></div>
    <video class="lap" src="media/laptop.mp4" poster="media/laptop.jpg" width="1600" height="1000" muted loop playsinline preload="none" aria-label="The Jjan site scrolling on a laptop"></video>
    <video class="pho" src="media/phone.mp4" poster="media/phone.jpg" width="900" height="1100" muted loop playsinline preload="none" aria-label="The Jjan site scrolling on a phone"></video></div>
  <p class="note wrap">Every place here is a concept, made with an image generator. None of it was built, and nobody in the pictures is real.</p>
</section>

<section class="t encore" id="encore" aria-labelledby="h-encore">
  {wave("#fff8e1", "#ff70a6", "#70d6ff")}
  <div class="wrap">{head("encore", "Pack your box", "Take the files you need, and know who to ask.")}
    <form class="packing" novalidate>
      <div class="crate" aria-hidden="true">{img("box.webp", "", 893, 900)}<ul></ul></div>
      <div class="slip">
        <fieldset aria-describedby="err-kit"><legend>What goes in</legend><div class="items">{kit}</div></fieldset><p class="err" id="err-kit" role="alert"></p>
        <label for="what">What are you making?</label><input id="what" name="what" maxlength="40" autocomplete="off" placeholder="A birthday cup sleeve" aria-describedby="err-what"><p class="err" id="err-what" role="alert"></p>
        <div class="go"><button class="big" type="submit"><span>Pack it and download</span></button></div>
        <p class="note">Zipped here, on your own machine. Nothing is sent anywhere.</p>
        <div class="done" tabindex="-1" hidden><h3></h3><p></p></div>
      </div>
    </form>
    <div class="cols two last">
      <div><h3>Still to decide</h3><ul class="open">{openq}</ul></div>
      <div><h3>Who looks after this</h3><p>This book belongs to the Fastidious examples. Version 1.0, December 2026. If a rule stops you doing something good, write down why, try it, and send both.</p><h3>What the stamps mean</h3><p>{st("set")} comes from the can, the site or the group as they already are.</p><p>{st("rec")} follows from those, and was written for this book.</p><p>{st("ask")} needs a person to choose.</p><h3>Changes</h3><p>1.0. First edition. The mark was redrawn as a clean outline from the printed can, and replaces the typed one.</p></div>
    </div>
  </div>
</section>
</main>

<footer>
  {wave("#fff8e1", "#ff70a6", "#e9ff70")}
  <ul class="bow" aria-hidden="true">{"".join(f'<li class="m" style="--i:{i}"><span class="hop">{img(m["id"] + "-bow.webp", "", 860, 980, "p-bow")}{img(m["id"] + "-jump.webp", "", 860, 980, "p-jump")}</span></li>' for i, m in enumerate(M))}</ul>
  <p class="greet"><span lang="ko">둘, 셋! 안녕하세요, 짠입니다!</span></p>
  <p>Two, three. Hello, we are Jjan. Now go and make something.</p>
  <p class="note">Jjan is an invented soda and an invented group, made to show what Fastidious can do. Pictures were made with an image generator, the can is live 3D, and the music is played by code in your browser.</p>
</footer>

<div class="player" role="region" aria-label="Book controls">
  <a class="cur" href="#top"><span class="thumb"><img src="media/box.webp" alt="" width="893" height="900"></span><span class="what"><b>How to be Jjan</b><small>Fourteen tracks</small></span></a>
  <span class="bar" aria-hidden="true"><i></i></span>
  <a class="btn prev" href="#top"><span class="sr">Previous track</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5.500v13L8.500 12ZM5 5v14" fill="currentColor" stroke="currentColor" stroke-width="2.250" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
  <a class="btn next" href="#letter"><span class="sr">Next track</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5.500v13l9.500-6.500ZM19 5v14" fill="currentColor" stroke="currentColor" stroke-width="2.250" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
  <fieldset class="bias"><legend class="sr">Your favourite, which colours the book</legend>{bias}</fieldset>
  <button class="sound" type="button" aria-pressed="false"><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i><span class="sr">Sound</span></button>
  <button class="list" type="button" aria-expanded="false" aria-controls="tracks"><span>Tracklist</span></button>
</div>
<nav class="tracks" id="tracks" aria-label="Tracklist" hidden><ol>{tracklist}</ol></nav>
<canvas class="fx" aria-hidden="true"></canvas><span class="follow" aria-hidden="true"></span>
<script src="book.js?v=1" defer></script>
</body>
</html>
'''
html = re.sub(r'(style="[^"]*"|d="[^"]*")', lambda m: FLOW(m.group(0)), html)
(SITE / "index.html").write_text(html)
(SITE / "tokens.css").write_text("/* Jjan colours, type and motion, version 1.0 */\n:root {\n" + "".join(f"  --{k}: {h};\n" for k, _, h, _, _ in C) + "  --white: #ffffff; /* edges only, never behind words */\n  --font-loud: 'Mochiy Pop One', 'Arial Rounded MT Bold', Verdana, sans-serif;\n  --font-text: 'M PLUS Rounded 1c', 'Arial Rounded MT Bold', Verdana, sans-serif;\n  --font-korean: 'Jua', sans-serif;\n" + "".join(f"  --{k}: {ms}ms {e};\n" for k, _, e, ms, _, _ in MOVES) + "}\n")
(SITE / "tokens.json").write_text(json.dumps({"color": {k: {"$type": "color", "$value": h, "$description": d} for k, _, h, d, _ in C}, "motion": {k: {"duration": {"$type": "duration", "$value": {"value": ms, "unit": "ms"}}, "easing": {"$type": "cubicBezier", "$value": [float(x) for x in e[13:-1].split(",")]}} for k, _, e, ms, _, _ in MOVES}}, indent=2, ensure_ascii=False) + "\n")
(SITE / "icons").mkdir(exist_ok=True)
for k, (t, d, p) in ICONS.items(): (SITE / "icons" / f"{k}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">{FLOW(p)}</svg>\n')
print(len(html))
