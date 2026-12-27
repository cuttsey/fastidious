"""Writes the kit list and the notes into site/index.html. Prices were read on each seller's own page on the date below."""
import re, pathlib, html
R=pathlib.Path(__file__).parent.parent/'site'; DATE='27 December 2026'
K=[ # id, name, seller, watts, price, delivery, places, what the seller says, link, note
('px','Two-panel kit, 920 W','PowerXpress',920,599,0,'railing wall','“Balcony, wall, or rack installation with adjustable 15°–45° bracket”','https://www.powerxpress.com/uk/2-rigid-panels-marstek-micro-inverter-balcony-5m-cable-1.html','Bracket included.'),
('eco','Stream kit, 500 W panel','EcoFlow',500,599,0,'railing ground','“Suitable for almost any setup, including balconies, flat roofs, and gardens”','https://uk.ecoflow.com/products/stream-plug-in-solar-kit','The page lists balcony brackets at £59 to £129, which aren’t counted here. Check whether one is included, and whether you get one panel or two: it says both.'),
('ps1','Lite, 445 W','PatioSun',445,449,0,'floor ground','“Great for balconies and small patios”','https://patiosun.myshopify.com/products/patiosun-lite','Comes on its own fold-out stand. It stands on the floor, needs weighing down, and is delivered at ground level.'),
('sfd','Duo, 910 W','Solarfy',910,489,0,'ground','Sold for gardens and flat roofs, with a flat mount included','https://solarfy.co.uk/products/solarfy-duo-910-plug-in-solar-kit-910-w-ena-registered-garden-flat-roof','Free delivery.'),
('sc1','Starter kit, 455 W','The Solar Centre',455,349.99,29.99,'ground','Sold with a ground-mount bracket set','https://pluginsolar.thesolarcentre.co.uk/kits/plug-in-solar-starter-kit',''),
('sc2','Starter kit, two panels, 910 W','The Solar Centre',910,535,45,'ground','Sold with two ground-mount bracket sets','https://pluginsolar.thesolarcentre.co.uk/kits/plug-in-solar-starter-kit-2-panels',''),
('oc1','One-panel bundle, OCTO1 W','Octopus Energy',0,450,0,'wall ground','Wall mount is for “a solid structured wall such as a brick wall”','https://octopus.energy/plug-in-solar/product/single-panel-plug-in-solar-bundle/','Delivery included. Choose a wall or a ground mount.'),
('oc2','Two-panel bundle, OCTO2 W','Octopus Energy',0,650,0,'wall ground','Wall mount is for “a solid structured wall such as a brick wall”','https://octopus.energy/plug-in-solar/product/two-panel-plug-in-solar-bundle/','Delivery included. Choose a wall or a ground mount.'),
('bg','Solar Start, 930 W','British Gas',930,649,0,'ground','“The mounting brackets included in our kit are not suitable for balconies”','https://www.britishgas.co.uk/electrical/plug-in-solar.html','Kit only. An engineer’s visit costs more.')]
OCT=(460,920)
def money(v): return f'£{v:,.0f}' if v==int(v) else f'£{v:,.2f}'
rows=[]
for i,n,s,w,p,d,pl,q,u,note in K:
    if i=='oc1': w=OCT[0]; n=n.replace('OCTO1',str(w))
    if i=='oc2': w=OCT[1]; n=n.replace('OCTO2',str(w))
    t=p+d; rows.append(f'''<li class="kit" data-id="{i}" data-w="{w}" data-cost="{t:.2f}" data-place="{pl}" data-name="{html.escape(s+' '+n)}">
      <button class="pick" type="button" aria-pressed="false"><span class="who">{s}</span><span class="nm">{n}</span></button>
      <p class="says">{q}. {note}</p>
      <p class="cost"><b>{money(t)}</b>{'<span>with delivery</span>' if d else ''}</p>
      <p class="pay"><span class="bar" aria-hidden="true"><i></i></span><span class="yr"></span></p>
      <a href="{u}" rel="noopener">See it at {s}</a></li>''')
kits=f'''<div class="head"><h2 id="h-kits">Where will it go?</h2>
    <fieldset class="seg place"><legend class="vh">Where will it go?</legend>
      <label><input type="radio" name="place" value="railing" checked>Hung on a railing</label><label><input type="radio" name="place" value="floor">Stood on the balcony</label><label><input type="radio" name="place" value="wall">Fixed to a wall</label><label><input type="radio" name="place" value="ground">On the ground</label></fieldset>
    <p id="found" aria-live="polite">Only two of these nine kits are sold for a railing.</p></div>
  <ol class="list" id="list">{''.join(rows)}</ol>
  <p class="small">Prices were read on each seller’s own page on {DATE} and will change. We haven’t tested the kits. Before you buy, look the model up on the Energy Networks Association’s register: it must be listed as compliant to be plugged in legally. A panel weighs about 22 to 27 kg and catches the wind, so have the building’s owner confirm the railing or wall can take it.</p>'''
G='https://www.balconysolarguide.co.uk/guides/'
how=f'''<div class="cols">
  <div><h3>What a clear balcony makes</h3><p>We start from yearly output for 0.8 kW of upright panels in 20 towns, modelled with the European Commission’s PVGIS tool and <a href="{G}balcony-solar-output-by-uk-city">published by Balcony Solar Guide</a>. The compass points between come from its <a href="{G}north-facing-balcony-solar-uk">London figures</a>.</p></div>
  <div><h3>What your print takes away</h3><p>We follow the sun through the middle day of every month and count what your shapes cover. Direct sun is lost behind a shape; light from the rest of the sky is lost in proportion to the sky covered. Leafy trees count for half from November to March.</p></div>
  <div><h3>What it saves</h3><p>Only power you use as it’s made saves money. We assume 30%, 50% or 70% of it, the range <a href="{G}balcony-solar-self-consumption-guide">this guide uses</a>. The 33p a unit is Ofgem’s average cap from 1 January 2027, so change it to the figure on your bill. Payments for spare power are left out, though some suppliers do pay.</p></div>
  <div><h3>What it can’t know</h3><p>Your print is only as good as your eye. The sums ignore clouds that hang about in one place, hot panels, dirt and wear, and they treat every panel as upright. A tilted one makes more. Expect to be out by a fifth either way. The government’s own estimate is <a href="https://www.gov.uk/government/news/households-can-save-as-plug-in-solar-panels-come-to-market">up to £110 a year</a>.</p></div>
  <div><h3>The rules</h3><p>Plug-in kits of up to 800 watts have been legal in Great Britain since 27 August 2026, one to a home. They aren’t yet legal in Northern Ireland, so no town there is listed. <a href="https://www.which.co.uk/reviews/solar-panels/article/solar-panels/plug-in-solar-panels-aOhuM9h9notO">Which?</a> says to tell your network operator within 28 days. Listed buildings and some flats may need planning permission.</p></div>
  <div><h3>The pictures</h3><p>Sun prints, or cyanotypes, are made by laying things on treated paper in daylight. Anna Atkins used them to record seaweed in 1843. The paper, plants, buildings, flat and balcony here were generated and then cut out in code.</p></div>
  </div>'''
f=R/'index.html'; s=f.read_text()
for tag,body in(('KITS',kits),('HOW',how)): s=re.sub(rf'<!--{tag}-->(.*?<!--/{tag}-->)?',lambda m:f'<!--{tag}-->{body}<!--/{tag}-->',s,flags=re.S)
f.write_text(s)
