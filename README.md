# KambuChia

Split the bills for any occasion: the site opens on the newest event, with who pays whom,
a Swish QR code and an Open Swish button per payment, the bills, and the photos.
Built on [Bị ốm birthday](https://github.com/southocean/bi-om-birthday).

- Everything is in `data.js`: `PEOPLE` (everyone, their face and Swish), `EVENTS` (newest first:
  crew, bills, payments made, photos).
- A bill's `own` is the payer's own items, taken off before splitting; `for` limits who shares it.
- Settling: everyone sends at most one Swish, except the squarers (`SQUARERS` in `data.js`: Nam, Tracy,
  Jane, Emma), who pass on whatever is left (Nam first). Couples (`COUPLES`) settle as one household:
  one partner only ever pays the other, shown like any other Swish. Debts round up to the next krona.
  (Or set `hub` on an event to settle everything through one person.)
- Mark a payment made: anyone can tap **I've paid** on its card (shared through a Google Sheet, see
  `tools/ticks.gs` and `TICKS_URL` in `data.js`), or add `{ from, to, kr, date, photo }` to the event's
  `payments` to attach a receipt (blur phone numbers). A payment for only part of a Swish shows as its
  own paid row, with the rest left open as a second row.
- Missing Swish numbers: see [NUMBERS.md](NUMBERS.md).
- Local preview: `node tools/serve.js` → http://localhost:5180
- Banner: every photo of an event, swipeable. Give each photo a `focus` box `[x0, y0, x1, y1]`
  (fractions) around its subject: the banner crops only outside it, and shows dark sides rather than cut people off.
- Layout per event: a few bills fold up above Pay (`sections`), many bills get Bills | Pay tabs (`tabs`,
  the default from 4 bills). The first visit opens the bills; later visits land on Pay. `landing: 'pay'` skips that.
- Links: every event has a `code` in `data.js`; `?e=<code>` opens that event only. The admin link lists all
  events and has a Copy guest link button. No code: a plain door with no names. The codes keep groups
  apart; they are not a lock, since `data.js` and the photos are public.
- Comic (optional): an event can carry `comic` (title, kicker, thumb, pages); a card under the faces opens it, and
  `?e=<code>-comic` shows the comic alone.
- Link preview: the same neutral card for every link (`tools/og.py`), so it never names an event.
