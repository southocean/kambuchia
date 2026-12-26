"""Link preview (Messenger, WhatsApp, iMessage…), the same for every event.

Chat apps read only the <meta property="og:…"> tags in index.html and never run app.js, so they can't
know which event a link opens. The preview therefore names no event and shows nobody: one group's link
must not advertise another group's evening. Makes media/og.jpg; run it only if the card should change.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
W, H = 1200, 630
im = Image.new('RGB', (W, H), '#0e6b5c'); d = ImageDraw.Draw(im)
d.rounded_rectangle((180, 130, 330, 172), 14, fill='#7fd8c6')
d.rounded_rectangle((168, 190, 342, 500), 44, fill='#f2a93b')
for x, y, r in ((228, 330, 17), (290, 400, 24), (238, 445, 13)): d.ellipse((x - r, y - r, x + r, y + r), fill='#fff')
F = 'C:/Windows/Fonts/segoeuib.ttf'
d.text((420, 220), 'KambuChia', font=ImageFont.truetype(F, 124), fill='#fff')
d.text((426, 380), 'Who pays whom', font=ImageFont.truetype(F, 52), fill='#bfeee3')
im.save(Path(__file__).resolve().parent.parent / 'media/og.jpg', quality=88, optimize=True)
