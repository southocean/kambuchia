// KambuChia — split the bills for any occasion. Everything the site shows lives here.
// Swish numbers are stored scrambled (reversed + base64) so they never sit in the page as plain
// text; app.js unscrambles them only to build a QR code or a payment link.
// Numbers still missing: see NUMBERS.md.

// Everyone who has ever been to a KambuChia event. face: a square photo (none → initials); photo: the full picture shown when you tap them;
// photoPos (optional): which part of it to keep when a phone crops it to fit (CSS object-position).
window.PEOPLE = [
  { id: 'nam', name: 'Nam', color: '#2f7de1', face: 'media/people/nam.jpg', photo: 'media/gallery/1.jpg', pay: [{ kind: 'swish', n: 'MjU4NTQ2NTI3NjQ=' }, { kind: 'bank', bank: 'Vietcombank', bin: '970436', acct: 'MDg3NTIzNDYwMQ==', holder: 'NGUYEN HAI NAM' }] },
  { id: 'tracy', name: 'Tracy', color: '#1f9e89', face: 'media/people/tracy.jpg', photo: 'media/people/full/tracy.jpg', photoPos: '50% 0%', pay: [{ kind: 'swish', n: 'MzMxNjE1MDM3NjQ=' }] },
  { id: 'jane', name: 'Jane', color: '#e08a1e', face: 'media/people/jane.jpg', photo: 'media/people/full/jane.jpg', pay: [{ kind: 'swish', n: 'NjI4ODg1MjY3NjQ=' }] },
  { id: 'emma', name: 'Emma', color: '#d94f8a', face: 'media/people/emma.jpg', photo: 'media/people/full/emma.jpg', pay: [{ kind: 'swish', n: 'MzIzMTQ1NTY3NjQ=' }] },
  { id: 'dauto', name: 'Dauto', color: '#7a5af0', face: 'media/people/dauto.jpg', photo: 'media/people/full/dauto.jpg', pay: [{ kind: 'swish', n: 'NjE3MzU0MjM3NjQ=' }] },
  { id: 'joakim', name: 'Joakim', color: '#c0392b', face: 'media/people/joakim.jpg', photo: 'media/people/full/joakim.jpg', pay: [{ kind: 'swish', n: 'MDc3NzUzMDY3NjQ=' }] },
  { id: 'huy', name: 'Huy', color: '#0e8fb3', face: 'media/people/huy.jpg', photo: 'media/people/full/huy.jpg', pay: [] },
  { id: 'toan', name: 'Toan', color: '#5d6d7e', face: 'media/people/toan.jpg', photo: 'media/people/full/toan.jpg', pay: [] },
  { id: 'tony', name: 'Tony', color: '#8e6c3a', face: 'media/people/tony.jpg', photo: 'media/gallery/1.jpg', pay: [{ kind: 'swish', n: 'NzM3Mzg5OTA3NjQ=' }] },
  { id: 'son', name: 'Son', color: '#2e8b57', face: 'media/people/son.jpg', photo: 'media/people/full/son.jpg', pay: [{ kind: 'swish', n: 'NTY3NDE3MDA3NjQ=' }] },
  { id: 'xuan', name: 'Spring', color: '#e0457b', face: 'media/people/spring.jpg', photo: 'media/people/full/spring.jpg', pay: [] },
  { id: 'thu', name: 'Autumn', color: '#b0762b', face: 'media/people/autumn.jpg', photo: 'media/people/full/autumn.jpg', pay: [] },
  { id: 'sonem', name: 'Son Em', color: '#3a7bd5', face: 'media/people/sonem.jpg', photo: 'media/people/full/sonem.jpg', photoPos: '90% 55%', pay: [] },
  { id: 'tina', name: 'Tina', color: '#c2185b', face: 'media/people/tina.jpg', photo: 'media/kujira/1.jpg', photoPos: '33% 30%', pay: [] },
  { id: 'khang', name: 'Khang', color: '#b5533c', face: 'media/people/khang.jpg', pay: [] },
  { id: 'yx', name: 'YX', color: '#7a5af0', face: 'media/people/yx.jpg', pay: [] },
  { id: 'truc', name: 'Truc', color: '#1f9e89', face: 'media/people/truc.jpg', pay: [{ kind: 'swish', n: 'MDU1MzA0MjY3NjQ=' }] },
  { id: 'ta', name: 'TA', color: '#d94f8a', face: 'media/people/ta.jpg', pay: [] },
  { id: 'tien', name: 'Tien', color: '#e08a1e', face: 'media/people/tien.jpg', pay: [] },
  { id: 'zayn', name: 'Zayn', color: '#0e8fb3', face: 'media/people/zayn.jpg', pay: [] },
  { id: 'chungho', name: 'Chung Ho', color: '#5d6d7e', face: 'media/people/chungho.jpg', pay: [] },
];

// SEK to VND for the Vietnamese bank option, 27 Dec 2026 (open.er-api.com). Rounded to 1,000 dong.
window.FX = { vndPerSek: 2475 };

// The only people who may send more than one Swish to settle an event (an event can set its own
// `squarers`). Everyone else sends at most one, and is never asked to pass money on.
window.SQUARERS = ['nam', 'tracy', 'jane', 'emma'];

// Couples settle as one household: one partner only pays (or is paid by) the other, and only the
// household's net amount goes out to or comes in from everyone else.
window.COUPLES = [['tony', 'tracy'], ['joakim', 'emma'], ['dauto', 'xuan']];

// Where the "I've paid" ticks are shared: the Google Apps Script web app from tools/ticks.gs
// (its /exec URL). Empty: no "I've paid" button. The local preview uses tools/serve.js instead.
window.TICKS_URL = 'https://script.google.com/macros/s/AKfycbzZdgnpg1CrnSYozOXC5LAKYqlBG51KWuRF8_j1Udh-WwGoB_UiHJaMqyK4yGVP2orA/exec';

// Every event has its own link: …/kambuchia/?e=<code>. That link opens only that event, and nothing
// on the page hints at the others. Without a code the site shows no names or events at all.
// The admin link (?e=<admin code>) lists every event. Only the SHA-256 of that code is kept here.
// This keeps groups apart, it is not a lock: this file and the photos are public to anyone who digs.
window.ADMIN_HASH = '4c30c3b0b6f5fe74e2c0d591ae92fceba757b974a44657b7a713d86bac9e8f36';

// Newest first. code: the end of the event's own link (short name + year).
// crew: who splits; hub (optional): everyone settles through them; bills.for (optional): who
// shares that bill (default: the crew); bills.own: the payer's own items, taken off before splitting.
// photos[].focus: the subject box [x0, y0, x1, y1] (fractions) the banner keeps in view.
// layout (optional): 'sections' (bills fold above Pay) or 'tabs' (Bills | Pay); default tabs from 4 bills.
// comic (optional): pages to read, opened from a card under the faces. share: a folder whose index.html
// holds the comic's own preview card for chat apps and sends people on to ?e=<code>-comic.
// payTo (optional): { who: 'whom' }, to choose who someone's one Swish goes to.
// payments made: { from, to, kr, date, photo }; part of a Swish paid shows as its own paid row. photos[0] is the cover; more go to the gallery.
const GAME = ['emma', 'dauto', 'huy', 'toan', 'jane', 'tony', 'son', 'nam', 'tracy'];
window.EVENTS = [
  {
    id: 'high-squad', code: 'high-squad-2026', // the "I've paid" ticks hang on it
    title: 'High Squad',
    date: '2026-12-20',
    crew: ['khang', 'yx', 'truc', 'ta', 'tien', 'zayn', 'chungho', 'nam'],
    payTo: { zayn: 'nam', chungho: 'truc' }, // Nam's choice; same amounts either way
    // everything split equally over all 8
    bills: [
      { by: 'nam', what: 'Lidl', sub: 'Sundbyberg · persimmons & tofu', icon: '🛒', kr: 87.81, photo: 'media/receipts/lidl.jpg' },
      { by: 'nam', what: 'Thailaan Asian Market', sub: 'Liljeholmstorget · seafood, mushrooms & groceries', icon: '🍄', kr: 346, photo: 'media/receipts/thailaan.jpg' },
      { by: 'truc', what: 'Mat Dax', icon: '🧾', kr: 640 },
    ],
    payments: [],
    // cover: the ice rink from the comic
    photos: [{ src: 'media/high-squad/cover.jpg', alt: 'The squad at the ice rink, drawn' }],
    comic: { title: 'One more pack', share: 'high-squad-2026-comic/', kicker: 'A comic for Zayn', thumb: 'media/high-squad/thumb.jpg', pages: [
      { src: "media/high-squad/1.webp", w: 1416, h: 2365, alt: "Five friends pose for a selfie in the car at night. Zayn looks out at the snow with an unopened card pack in his hands, opens it slowly, wondering what is inside, and the first card is a sunny day in the park." },
      { src: "media/high-squad/2.webp", w: 1416, h: 3476, alt: "The park shines in Zayn's glasses. He falls through the golden frame of the card, out of the dark car and into the summer, where two friends balance a chocolate cake on his head and then he tells a wild story to four friends over a row of cards numbered 1 to 12 on the picnic sheet." },
      { src: "media/high-squad/3.webp", w: 1416, h: 2294, alt: "Zayn bends over a golf ball in total concentration while a friend swings a club just over his head, four friends do a silly dance on the lawn, Zayn sits under huge white wings with the sun behind him, slides the last card out of a pack while everyone holds their breath, and is caught crouching alone with his cards." },
      { src: "media/high-squad/4.webp", w: 1416, h: 2379, alt: "Zayn alone at the open window under a burning sunset. A friend tips his head to crack his neck and he bites a hidden french fry: CRUNCH. A shy rose in the kitchen, and a mouse dancing for a silent snowman and cat." },
      { src: "media/high-squad/5.webp", w: 1416, h: 2719, alt: "The friends under the lights at the ice rink at blue hour, Zayn losing his balance on skates with both arms in the air, and everyone sprinting for the old Christmas tram with a bag full of skates, Zayn's hand almost in the hand of the friend on the step." },
      { src: "media/high-squad/6.webp", w: 1416, h: 3455, alt: "Four friends in flight suits strike kung fu poses in deadly earnest, then the whole row sits behind the glass, suddenly nervous, Zayn flies high in the wind tunnel, and then drifts face first into the glass wall while the instructor pulls him back by the ankle." },
      { src: "media/high-squad/7.webp", w: 1416, h: 2719, alt: "Six friends hold their presents over the Christmas table, two of them jump for joy behind Zayn, who has just lost the game and hides his face, and then they all squeeze into a silly selfie." },
      { src: "media/high-squad/8.webp", w: 1416, h: 2733, alt: "The Christmas selfie is only a card again, held in two hands in the dark car. Zayn sits with all the cards in his lap while the others sleep. Then the car door opens at the airport." },
      { src: "media/high-squad/9.webp", w: 1416, h: 2549, alt: "The friends pose under the airport sign, wave as Zayn walks through the gates, and alone in his plane seat he looks down at a card with the whole squad on it, a tear leaving his eye." }
] },
  },
  {
    id: 'kujira-xmas-bbq',
    code: 'kujira-2026',
    title: 'Kujira Xmas BBQ',
    date: '2026-12-12',
    where: 'Kujira, Farsta',
    crew: ['emma', 'tracy', 'tony', 'nam', 'jane', 'sonem', 'tina'],
    couples: [], // Tracy and Tony each pay their own this time
    bills: [
      { by: 'nam', what: 'BBQ buffet', sub: '7 × 299 + 2 colas', icon: '🍖', kr: 2149, photo: 'media/receipts/kujira.jpg' },
      // the bottle is on Nam
      { by: 'nam', what: 'Ninki-ichi Umeshu', sub: 'The bottle', icon: '🍶', kr: 1090, for: ['nam'], treat: 'Merry Christmas! 🎄', photo: 'media/receipts/kujira.jpg' },
    ],
    payments: [],
    photos: [
      { src: 'media/kujira/1.jpg', thumb: 'media/kujira/1-t.jpg', alt: 'Round the grill', focus: [0, .14, 1, .9] },
      { video: true, src: 'media/kujira/clip.mp4', poster: 'media/kujira/clip.jpg', alt: 'On the grill', focus: [0, .32, 1, .85] },
      { src: 'media/kujira/2.jpg', thumb: 'media/kujira/2-t.jpg', alt: 'Grilling', focus: [.04, 0, 1, .74] },
      { src: 'media/kujira/3.jpg', thumb: 'media/kujira/3-t.jpg', alt: 'Sushi', focus: [.12, .06, .86, .8] },
      { src: 'media/kujira/4.jpg', thumb: 'media/kujira/4-t.jpg', alt: 'Santa hat', focus: [.04, .24, .96, .82] },
    ],
  },
  {
    id: 'activate-hotpot',
    code: 'hotpot-2026',
    landing: 'pay', // settled long ago: no first-visit Bills tab
    title: 'Activate Hotpot',
    date: '2026-11-14',
    crew: ['joakim', 'emma', 'dauto', 'huy', 'toan', 'jane', 'tony', 'son', 'nam', 'tracy', 'xuan', 'thu'],
    // Joakim, Spring and Autumn skipped the game: Activate splits over the other 9 (125 kr each)
    bills: [
      { by: 'jane', what: 'Activate', sub: 'Game', icon: '🎮', for: GAME, kr: 750 },
      { by: 'dauto', what: 'Activate', sub: 'Game', icon: '🎮', for: GAME, kr: 375 },
      { by: 'tracy', what: 'Hemköp', sub: 'Mall of Scandinavia · meat & drinks', icon: '🥩', kr: 832.64, own: 116.08, ownWhat: 'kamben ×3', photo: 'media/receipts/hemkop.jpg' },
      { by: 'emma', what: 'ICA Kvantum', sub: 'Mall of Scandinavia · veggies & tofu', icon: '🥬', kr: 308.20, photo: 'media/receipts/ica-mos.jpg' },
      { by: 'tracy', what: 'ICA Supermarket', sub: 'Vanadis · drinks, chips & ice', icon: '🥤', kr: 225.86, photo: 'media/receipts/ica-vanadis.jpg' },
      { by: 'xuan', what: 'Snacks', icon: '🍿', kr: 135 },
      { by: 'tracy', what: 'Chả tôm + chả mực', sub: 'Shrimp & squid cakes', icon: '🦐', kr: 620 },
    ],
    payments: [
      { from: 'nam', to: 'jane', kr: 28, date: '2026-11-17' },
      { from: 'nam', to: 'jane', kr: 137, date: '2026-11-17' },
    ],
    photos: [
      { src: 'media/gallery/1.jpg', thumb: 'media/gallery/1-t.jpg', alt: 'The crew at Activate', focus: [0, .04, 1, 1] },
      { src: 'media/gallery/2.jpg', thumb: 'media/gallery/2-t.jpg', alt: 'The hotpot spread', focus: [0, .1, 1, .95] },
      { src: 'media/gallery/3.jpg', thumb: 'media/gallery/3-t.jpg', alt: 'Meat for the hotpot', focus: [0, .32, 1, 1] },
      { video: true, src: 'media/gallery/v1.mp4', poster: 'media/gallery/v1.jpg', alt: 'Hotpot time', focus: [0, .16, 1, .9] },
      { video: true, src: 'media/gallery/v2.mp4', poster: 'media/gallery/v2.jpg', alt: 'Karaoke', focus: [0, .36, 1, .92] },
      { video: true, src: 'media/gallery/v3.mp4', poster: 'media/gallery/v3.jpg', alt: 'More karaoke', focus: [0, .3, 1, .88] },
      { video: true, src: 'media/gallery/v4.mp4', poster: 'media/gallery/v4.jpg', alt: 'Laughing too hard', focus: [.24, .34, .96, .86] },
    ],
  },
];
