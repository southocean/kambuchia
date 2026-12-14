"""Link preview (Messenger, WhatsApp, iMessage…) for the newest event.

Chat apps read only the <meta property="og:…"> tags in index.html and never run app.js, so they
must name the newest event. This makes media/og.jpg (1200×630, cropped around the cover photo's
focus box) and rewrites the og/twitter tags in index.html. The pre-commit hook runs it
(git config core.hooksPath .githooks); by hand: python tools/og.py
"""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://southocean.github.io/kambuchia/'
W, H = 1200, 630

data = json.loads(subprocess.check_output(['node', '-e', """
global.window = {}; require(process.argv[1]);
const ev = window.EVENTS.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
console.log(JSON.stringify({ id: ev.id, title: ev.title, date: ev.date, where: ev.where || '', n: ev.crew.length, cover: ev.photos[0] }));
""", str(ROOT / 'data.js')], text=True))

# crop the cover to 1200×630 around its focus box (the same rule as the banner: crop only outside it)
cover = data['cover']
im = Image.open(ROOT / (cover.get('poster') if cover.get('video') else cover['src'])).convert('RGB')
w, h = im.size
x0, y0, x1, y1 = cover.get('focus', [0, 0, 1, 1])
s = min(max(W / w, H / h), W / ((x1 - x0) * w), H / ((y1 - y0) * h))
dw, dh = round(w * s), round(h * s)
def place(box, d, c):
    return (box - d) / 2 if d <= box else min(0, max(box - d, box / 2 - c * s))
canvas = Image.new('RGB', (W, H), (11, 21, 18))
canvas.paste(im.resize((dw, dh), Image.LANCZOS), (round(place(W, dw, (x0 + x1) / 2 * w)), round(place(H, dh, (y0 + y1) / 2 * h))))
canvas.save(ROOT / 'media/og.jpg', quality=86, optimize=True)

# the tags: the event's name and date, and the image with the event in its address (chat apps
# cache previews by image URL, so a new event gets a fresh one)
from datetime import date
d = date.fromisoformat(data['date'])
desc = ' · '.join(x for x in [f"{d.day} {d.strftime('%B %Y')}", data['where'], f"{data['n']} of us", 'who pays whom'] if x)
title = f"{data['title']} · KambuChia"
img = f"{SITE}media/og.jpg?e={data['id']}"
tags = f'''<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="{W}">
<meta property="og:image:height" content="{H}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{img}">'''
p = ROOT / 'index.html'
html = p.read_text(encoding='utf-8')
html = re.sub(r'(?:<meta (?:property="og:[^"]+"|name="twitter:[^"]+") content="[^"]*">\n)+', tags + '\n', html, count=1)
p.write_text(html, encoding='utf-8')
print('og:', title, '|', desc, '|', img)
