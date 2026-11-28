// THE STORY BEFORE THE GAME: cards, each a small scene made the way the game makes its world (the same models, the same
// light), only nearer (the people about twice their size on the road), its people moving (typing, walking, the bus
// rocking) and the day going by in it, a line or two of text under it. A tap (a click, a key) brings the whole line or
// the next card; «Пропустить» goes straight to the road.
// A scene: its room or its street as one still picture (bg), the things that move as units (each one model per frame,
// drawn back to front by how far back they stand), and what is drawn over them every frame (rain on a window, a clock).
// =====================================================================================================================
const CARD = { W: 256, H: 176, S: 3 };
// a model moved (all its points; its faces' textures still asked in the frame they were made in) and models put together
function t3shift(M, dx, dn, dz) { const seen = new Set(), S = p => { if (!seen.has(p)) { seen.add(p); p[0] += dx; p[1] += dn; p[2] += dz } };
  for (const f of M.faces) { if (f.tex) { const tx = f.tex; f.tex = (x, n, z, ...a) => tx(x - dx, n - dn, z - dz, ...a) } f.pts.forEach(S); f.c = [f.c[0] + dx, f.c[1] + dn, f.c[2] + dz] } for (const L of M.lines) { S(L.a); S(L.b) } for (const d of M.dots) S(d[0]); return M }
const t3join = (A, ...Bs) => { for (const B of Bs) { A.faces.push(...B.faces); A.lines.push(...B.lines); A.dots.push(...B.dots) } return A };
// a card's model drawn: scaled to the card, its origin at O on the card
function cardDraw(M, weather, S = CARD.S) { if (!weather) for (const f of M.faces) f.clean = true; t3scale(M, S); const sp = t3sprite(() => M, [0])[0]; return { cv: sp.s.canvas(), ax: sp.ax, ay: sp.ay } }
const cardP = (O, x, n, z, S = CARD.S) => [O[0] + (x + n * T3S) * S, O[1] + (-n - z * T3K) * S];

// ---- the furniture of the office ----
function cardDesk(x0, n0, x1, n1, o = {}) { const M = T3(), top = o.col || [204, 200, 190], leg = [120, 124, 130];
  t3box(M, x0, n0, 7, x1, n1, 7.4, top, { tex: (x, n, z, c) => (z > 7.3 && h2(Math.floor(x * 3), Math.floor(n * 3), 31) < .04 ? cmul(c, .94) : c) });
  for (const x of [x0 + .2, x1 - .6]) t3box(M, x, n0 + .3, 0, x + .4, n1 - .3, 7, leg); // (two side panels)
  t3box(M, x0 + .6, o.back ? n0 + .2 : n1 - .6, 2.4, x1 - .6, o.back ? n0 + .6 : n1 - .2, 7, cmul(top, .86)); // (the panel at the far side from the sitter)
  return M }
// a monitor on its stand: the screen to the north (face: 1) or the south (-1); its glass a plain light (the picture on it is drawn over, every frame)
function cardMonitor(x, n, face, glass = [176, 204, 226]) { const M = T3(), d = face > 0 ? 1 : -1, dark = [40, 42, 48];
  t3box(M, x - 1.1, n - .5, 7.4, x + 1.1, n + .5, 7.6, dark); t3box(M, x - .25, n - .15 * d - .2, 7.6, x + .25, n - .15 * d + .2, 9.2, dark);
  t3box(M, x - 2.9, n - .25, 8.9, x + 2.9, n + .25, 12.4, dark, { tex: (X, N, Z, c) => (d * (N - n) < 0 || Math.abs(X - x) > 2.65 || Z < 9.1 || Z > 12.2 ? c : glass) });
  return M }
function cardChair(x, n, back, col = [52, 56, 66]) { const M = T3(), metal = [96, 98, 104];
  t3box(M, x - 2.2, n - 2, 4.2, x + 2.2, n + 2, 4.8, col); t3cyl(M, x, n, .3, 1.1, 4.2, metal);
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + .3, ex = x + Math.cos(a) * 2.4, en = n + Math.sin(a) * 2.4; t3box(M, Math.min(x, ex) - .2, Math.min(n, en) - .2, .5, Math.max(x, ex) + .2, Math.max(n, en) + .2, .9, metal); t3ball(M, [ex, en, .35], .35, .35, .35, [30, 30, 34]) }
  if (back) { const bn = n + back * 2.3; t3box(M, x - 2, bn - .25, 5.2, x + 2, bn + .25, 10.6, col); t3box(M, x - .2, bn - .2, 4.6, x + .2, bn + .2, 5.4, metal) }
  return M }

// ---- what the cards have in common: letters in the game's pixel font, rain, light, a cut to black, trees, people ----
Object.assign(PF_FONT, { ':': ['.', '#', '.', '#', '.'], '-': ['...', '...', '###', '...', '...'], '?': ['##.', '..#', '.#.', '...', '.#.'], '!': ['#', '#', '#', '.', '#'] });
function cardText(g, t, x, y, col, k = 1) { g.fillStyle = col; let X = Math.round(x); y = Math.round(y);
  for (const ch of t) { if (ch === ' ') { X += 2 * k; continue } const f = PF_FONT[ch]; if (!f) { X += 4 * k; continue }
    f.forEach((row, j) => [...row].forEach((v, i) => { if (v === '#') g.fillRect(X + i * k, y + j * k, k, k) })); X += (f[0].length + 1) * k } }
const cardTextW = (t, k = 1) => pfTextW(t) * k;
// rain over the whole card: k how hard, w the wind's slant
function cardRain(g, T, k = 1, w = .35) { g.fillStyle = 'rgba(200,214,236,.42)';
  for (let i = 0; i < 70 * k; i++) { const sp = 150 + h2(i, 2, 41) * 60, y = (h2(i, 1, 41) * 220 + T * sp) % 200 - 12, x = (h2(i, 0, 41) * 300 + y * w) % 280 - 12; g.fillRect(Math.round(x), Math.round(y), 1, 3) } }
// a light (added: a lamp, a screen) over a disc of r px, fading out from its middle
function cardGlow(g, x, y, r, rgb, a) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore() }
const cardShade = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, CARD.W, CARD.H) };
// the dark between two moments of one card (v: where in its moment; d: how long the dark lasts each side)
const cardCut = (g, v, lo = true, hi = true, d = .07) => { const a = Math.max(lo ? 1 - v / d : 0, hi ? 1 - (1 - v) / d : 0); if (a > 0) cardShade(g, `rgba(12,10,8,${Math.min(1, a)})`) };
// the rain's rings on the puddles (P: the card's projection)
function cardRipples(g, P, T) { g.fillStyle = 'rgba(200,214,236,.28)';
  for (let i = 0; i < 16; i++) { const pd = STREET_PUDDLES[i % STREET_PUDDLES.length], ph = (T * 1.6 + h2(i, 1, 43)) % 1, cyc = Math.floor(T * 1.6 + h2(i, 1, 43)), x = pd[0] + (h2(i, cyc, 44) - .5) * pd[2] * 1.2, n = pd[1] + (h2(i, cyc, 45) - .5) * pd[3] * 1.2;
    if (!inPuddle(x, n)) continue; const [cx, cy] = P(x, n, 0), r = 1 + ph * 3; for (let a = 0; a < 12; a++) { const t = a / 12 * TAU; g.fillRect(Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r * .45), 1, 1) } } }
// a round dot of whole pixels (a button on the phone)
function cardDisc(g, x, y, r, col) { g.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * .8)); g.fillRect(Math.round(x - w), Math.round(y + j), 2 * w + 1, 1) } }
// a word said, in a bubble over someone's head (x, y: the top of the head on the card), as in a comic; a: how clearly
function cardSay(g, t, x, y, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha = Math.min(1, a); const w = cardTextW(t) + 6, h = 9, bx = Math.round(x - w / 2), by = Math.round(y - h - 6), X = Math.round(x);
  g.fillStyle = '#2a2a30'; g.fillRect(bx - 1, by - 1, w + 2, h + 2); g.fillRect(X - 2, by + h, 5, 3); g.fillRect(X - 1, by + h + 3, 2, 1);
  g.fillStyle = '#f4f2ec'; g.fillRect(bx, by, w, h); g.fillRect(X - 1, by + h, 3, 2); cardText(g, t, bx + 3, by + 2, '#2a2a30'); g.restore() }
// a tear-off calendar's leaf in the corner: the month, the day, the day of the week and the time
function cardCalendar(g, day, wd, time, x = 6, y = 6) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 1, y + 1, 34, 32); g.fillStyle = '#f0ece2'; g.fillRect(x, y, 34, 32); g.fillStyle = '#c0453a'; g.fillRect(x, y, 34, 8);
  cardText(g, 'ОКТЯБРЬ', x + 17 - cardTextW('ОКТЯБРЬ') / 2, y + 2, '#f8eee4'); cardText(g, day, x + 17 - cardTextW(day, 2) / 2, y + 10, '#2a2a30', 2); const t = wd + ' ' + time; cardText(g, t, x + 17 - cardTextW(t) / 2, y + 23, '#6a6a72') }
// the phone, close, in a corner of the card (as a drawing in a comic): its lines, the two buttons of a call (ring), how clearly it is seen (a),
// a slider (0..1) under the question, or its screen gone dark
function cardPhone(g, a, lines, o = {}) { if (a <= 0) return; g.save(); g.globalAlpha = Math.min(1, a); const w = 54, h = 86, x = CARD.W - w - 8, y = 8, T = o.T || 0;
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 2, y + 2, w, h); g.fillStyle = '#1c1c22'; g.fillRect(x, y, w, h); g.fillStyle = '#3c3c46'; g.fillRect(x + 1, y + 1, w - 2, 1); g.fillRect(x + w / 2 - 5, y + 3, 10, 1);
  g.fillStyle = o.off ? '#050506' : '#101a2c'; g.fillRect(x + 3, y + 6, w - 6, h - 12);
  if (!o.off) { lines.forEach((t, i) => cardText(g, t, x + w / 2 - cardTextW(t) / 2, y + 16 + i * 10, i ? '#9aa6bc' : '#f2f4f8'));
    if (o.ring) { const p = Math.sin(T * 9) > 0; cardDisc(g, x + 15, y + h - 20, o.decline ? 7 : 5, o.decline ? '#f05a4a' : '#d0403a'); if (!o.decline) cardDisc(g, x + w - 15, y + h - 20, p ? 6 : 5, '#3cb060'); cardText(g, 'Х', x + 14, y + h - 22, '#fff') }
    if (o.slide != null) { g.fillStyle = '#2c3446'; g.fillRect(x + 8, y + h - 24, w - 16, 7); cardDisc(g, x + 11 + (w - 22) * o.slide, y + h - 21, 3, '#e8ecf4') } }
  g.restore() }
// a spruce of stacked cones, a birch in its autumn yellow
function cardCone(M, x, n, r, z0, z1, col, o = {}) { const seg = 9, tip = [x, n, z1], ctr = [x, n, z0 + (z1 - z0) * .3];
  for (let i = 0; i < seg; i++) { const a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU; t3face(M, [[x + Math.cos(a0) * r, n + Math.sin(a0) * r, z0], [x + Math.cos(a1) * r, n + Math.sin(a1) * r, z0], tip], col, ctr, o) } }
function cardSpruce(M, x, n, h, seed) { t3cyl(M, x, n, .7, 0, h * .2, [92, 66, 46]); const col = cmix([44, 70, 52], [58, 82, 56], h2(seed, 1, 3));
  for (const [r, a, b] of [[.21, .12, .46], [.17, .3, .64], [.12, .48, .82], [.07, .66, 1]]) cardCone(M, x, n, h * r, h * a, h * b, col, { tex: (X, N, Z, c) => (h2(Math.floor(X * 2), Math.floor(Z * 2 + N), seed) < .2 ? cmul(c, 1.22) : c) }) }
function cardBirch(M, x, n, h, seed) { t3cyl(M, x, n, .55, 0, h * .8, [226, 224, 214], { tex: (X, N, Z, c) => (h2(Math.floor(Z * 1.5), Math.floor(X * 3 + N * 3), seed) < .22 ? [44, 44, 40] : c) });
  for (let k = 0; k < 6; k++) { const a = k * 2.3 + seed, r = 2 + (k % 3); t3ball(M, [x + Math.cos(a) * r, n + Math.sin(a) * r * .8, h * (.62 + (k % 3) * .12)], 3.4, 3, 3.2, k % 2 ? [214, 168, 58] : [196, 140, 48]) } }
// a person on a card, turned to dir (in eighths of a turn: 0 north, 2 east, 4 toward us, 6 west); look, or a function giving it when
// the frames are made (the hero: chosen after the page has loaded)
function cardPerson(look, pose, dir, extra) { const L = typeof look === 'function' ? look() : look, M = personModel(L, Object.assign({ fine: 1 }, pose)); if (extra) extra(M, L); t3rot(M, dir * 45); return M }
// an umbrella held over the head (added to a person's model before it is turned)
const cardUmbrella = col => (M, L) => { const H = (L.h || 17.6) + 2.6; t3ball(M, [0, 1, H], 5.2, 5.2, 2.2, col, { from: .5, seg: 10, tex: (x, n, z, c) => (Math.floor((Math.atan2(n - 1, x) + Math.PI) / (Math.PI / 4)) % 2 ? cmul(c, .84) : c) });
  t3line(M, [0, 1, H + 2.3], [0, 1, H + 2.9], [40, 40, 44]); t3line(M, [0, 1, H], [1.8, .4, H * .56], [44, 44, 48]) };
// someone going about a card: keys [u, x, n, face]: where they are at the moment u of the card, and which way they face standing there
// (eighths of a turn). Between two keys at different places they walk (their steps as long as their speed), between two at one place they
// stand idling. o.poses: [name, pose, dir] frames of their own, o.pose(T, u) the name of the one to show now (or nothing); o.base: a pose
// for all their frames (what they carry); o.enter, o.exit: not there before the first key or after the last (fading over o.fadeIn, o.fadeOut
// of the card, a moment if not said; 0: at once); o.clip(T, u, x, n): a rectangle they are seen only within; o.clock: the card's moment as
// they count it
function cardActor(look, keys, o = {}) { const dirOf = (dx, dn) => (Math.round(Math.atan2(dx, dn) / (Math.PI / 4)) % 8 + 8) % 8, F = [], idx = new Map(),
    add = (key, pose, dir) => { if (!idx.has(key)) { idx.set(key, F.length); F.push([pose, dir]) } }, segs = []; let acc = 0;
  for (let i = 0; i + 1 < keys.length; i++) { const [u0, x0, n0, f0] = keys[i], [u1, x1, n1] = keys[i + 1], d = Math.hypot(x1 - x0, n1 - n0), dr = d > .01 ? dirOf(x1 - x0, n1 - n0) : null;
    if (dr != null) for (let f = 0; f < 8; f++) add('w' + dr + '/' + f, Object.assign({ walk: f / 8 }, o.base), dr); segs.push({ u0, u1, x0, n0, x1, n1, d, dr, f0, acc }); acc += d }
  for (const k of keys) for (let f = 0; f < 4; f++) add('i' + k[3] + '/' + f, Object.assign({ sway: (f / 3 * 2 - 1) * .3 }, o.base), k[3]); // (standing: the weight shifting slowly, a little, from foot to foot)
  for (const [key, pose, dir] of o.poses || []) add(key, Object.assign({}, o.base, pose), dir);
  const first = keys[0], last = keys[keys.length - 1], clk = (T, u) => (o.clock ? o.clock(T, u) : u),
    spot = w => { if (w <= first[0]) return [first[1], first[2], null, 0, first[3]]; if (w >= last[0]) return [last[1], last[2], null, 0, last[3]];
      const s = segs.find(q => w >= q.u0 && w <= q.u1), k = s.u1 > s.u0 ? (w - s.u0) / (s.u1 - s.u0) : 1; return [s.x0 + (s.x1 - s.x0) * k, s.n0 + (s.n1 - s.n0) * k, s, k, s.f0] };
  return { n: o.sortN ?? keys[0][2], frames: F.length, make: f => cardPerson(look, F[f][0], F[f][1], o.extra), where: (T, u) => spot(clk(T, u)).slice(0, 2), at: (T, u) => { if (o.when && !o.when(T, u)) return null;
    const w = clk(T, u), id = Math.round((Math.sin(T * 1.1 + first[1] * .7) + 1) * 1.5); if (o.enter && w < first[0]) return null; if (o.exit && w > last[0]) return null;
    const [x, n, s, k, face] = spot(w); let f = s && s.dr != null ? idx.get('w' + s.dr + '/' + Math.floor((s.acc + s.d * k) / 10.7 * 8) % 8) : idx.get('i' + face + '/' + id);
    const p = o.pose && o.pose(T, u); if (p != null && idx.has(p)) f = idx.get(p);
    const fi = o.fadeIn ?? .03, fo = o.fadeOut ?? .03; return { x, n, s: o.sortN ?? n, f, a: Math.min(o.enter && fi > 0 ? (w - first[0]) / fi : 1, o.exit && fo > 0 ? (last[0] - w) / fo : 1), clip: o.clip && o.clip(T, u, x, n) } } } }
// a stretch, step by step (standing, facing dir): the hands to the chest, by the face, up over the head, up with the back arched and the
// head back (held), and down the same way; stretchAt(t, d): which of them t seconds into a stretch of d seconds
const STRETCH_POSES = (dir, base = {}) => [['s1', Object.assign({}, base, { handR: 'hug', handL: 'hug', bow: .1 }), dir], ['s2', Object.assign({}, base, { handR: 'face', handL: 'face', bow: 0 }), dir],
  ['s3', Object.assign({}, base, { handR: 'up', handL: 'up', bow: -.1 }), dir], ['s4', Object.assign({}, base, { handR: 'up', handL: 'up', bow: -.3 }), dir]];
// the head turned by degrees (seven steps from the left to the right), and where it is turned at the moment w of a path [[w, -1..1], ..] (eased)
const LOOK_POSES = (dir, base = {}) => [0, 1, 2, 3, 4, 5, 6].map(i => ['k' + i, Object.assign({}, base, { look: i / 3 - 1 }), dir]);
const lookAt = (w, path) => { let v = path[0][1]; for (let i = 0; i + 1 < path.length; i++) { const [a, va] = path[i], [b, vb] = path[i + 1]; if (w >= a && w <= b) { const k = (w - a) / (b - a), e = k * k * (3 - 2 * k); v = va + (vb - va) * e; break } if (w > b) v = vb }
  return 'k' + Math.round((v + 1) * 3) };
const stretchAt = (t, d) => { const k = t / d, st = ['s1', 's2', 's3', 's4']; if (k < 0 || k > 1) return null; const up = k < .5 ? k / .4 : (1 - k) / .3; return st[Math.max(0, Math.min(3, Math.floor(up * 4)))] };
// the townsfolk of the cards: at the bus stop, in the bus
const CARD_FOLK = [
  { id: 'folk-1', sex: 'm', h: 17.8, build: 1.1, skin: 3, hair: [40, 36, 34], cut: 'short', hat: 'cap', hatCol: [54, 58, 64], top: [74, 78, 66], topKind: 'jacket', legs: [46, 48, 56], boots: [32, 30, 30] },
  { id: 'folk-2', sex: 'f', h: 16, build: 1.15, skin: 0, hair: [196, 192, 186], cut: 'short', hat: 'beanie', hatCol: [128, 52, 70], top: [104, 72, 88], topKind: 'jacket', legs: [62, 58, 66], boots: [44, 36, 34], age: 'old' },
  { id: 'folk-3', sex: 'm', h: 17.6, build: .9, skin: 2, hair: [30, 26, 24], cut: 'short', hat: 'hood', hatCol: [58, 92, 118], top: [58, 92, 118], topKind: 'hoodie', legs: [40, 44, 60], boots: [214, 214, 210], carry: 'backpack', carryCol: [44, 46, 50] },
  { id: 'folk-4', sex: 'f', h: 16.8, build: .95, skin: 1, hair: [72, 46, 32], cut: 'long', top: [150, 152, 160], topKind: 'jacket', legs: [36, 36, 42], boots: [30, 26, 26] },
  { id: 'folk-5', sex: 'm', h: 18, build: 1.05, skin: 0, hair: [130, 120, 110], cut: 'short', beard: [120, 112, 104], top: [42, 44, 50], topKind: 'jacket', legs: [42, 44, 50], boots: [26, 24, 24], age: 'old' },
  { id: 'folk-6', sex: 'f', h: 16.4, build: 1, skin: 2, hair: [150, 60, 40], cut: 'tail', top: [96, 120, 92], topKind: 'fleece', legs: [56, 60, 80], boots: [60, 44, 36] }];
const heroIn = where => () => HERO[where] || HERO.look;

// =====================================================================================================================
// THE OFFICE, SHOT BY SHOT. Monday from the morning to the night in six shots, each a few minutes of the day seen near enough to follow,
// each going on by itself to the next when it has been told (a tap goes on sooner):
//   1 morning: Лена already at her desk; Олег and then the hero come in out of the rain by the door, hang up their things, go round to
//     their desks and sit down; the hero's screen comes on
//   2 the report, near: the screen and the keyboard, the hands typing, the lines of it growing; the boss's message popping up, the hands
//     stopping, the mouse; a word unwritten and written again
//   3 the meeting: the boss at the chart (the figures going down); notes, a yawn, someone nodding off, the hero doodling; «Отчёт с тебя»
//   4 at the water cooler: the others on about their weekends; the hero makes a coffee; «А ты?» «…А я работаю»
//   5 evening, nearer the hero's desk: the boss with the red folder, «Это к утру»; the hero looks at it, rubs the forehead
//   6 night: Лена goes home, the lights go off over the empty desks, the cleaner comes in with her mop; the hero is still at it
// The people come in and go out by the doors; each shot's clock goes at the pace of the minutes it shows. Times are in seconds.
// =====================================================================================================================
const OFFICE_BOSS = { id: 'boss', det: true, sex: 'm', h: 18.8, build: 1.28, skin: 0, hair: [126, 118, 110], cut: 'short', top: [74, 78, 86], topKind: 'blazer', shirt: [236, 236, 230], tie: [44, 58, 104], legs: [70, 74, 82], boots: [30, 28, 28], sole: [20, 20, 20] };
const OF_LENA = { id: 'lena', sex: 'f', h: 16.6, build: .95, skin: 0, hair: [40, 34, 30], cut: 'long', top: [120, 128, 138], topKind: 'fleece', legs: [50, 50, 60], boots: [40, 36, 34] };
const OF_LENA_OUT = Object.assign({}, OF_LENA, { id: 'lena-out', top: [112, 64, 80], topKind: 'jacket' }); // (in her coat)
const OF_OLEG = { id: 'oleg', sex: 'm', h: 18, build: 1.08, skin: 2, hair: [196, 170, 120], cut: 'short', top: [86, 108, 84], topKind: 'fleece', legs: [56, 64, 86], boots: [44, 40, 38] };
const OF_OLEG_OUT = Object.assign({}, OF_OLEG, { id: 'oleg-out', top: [58, 60, 68], topKind: 'jacket' });
const OF_GUY = { id: 'office-guy', sex: 'm', h: 17.6, build: .95, skin: 2, hair: [60, 44, 34], cut: 'short', top: [176, 196, 214], topKind: 'jacket', legs: [52, 54, 62], boots: [34, 30, 28] };
const OF_GIRL = { id: 'office-girl', sex: 'f', h: 16.4, build: .9, skin: 1, hair: [118, 62, 42], cut: 'tail', top: [192, 150, 74], topKind: 'fleece', legs: [44, 44, 52], boots: [40, 34, 32] };
const OF_CLEANER = { id: 'cleaner', sex: 'f', h: 15.8, build: 1.18, skin: 0, hair: [150, 140, 130], cut: 'short', hat: 'beanie', hatCol: [190, 70, 84], top: [70, 112, 150], topKind: 'jacket', legs: [60, 60, 70], boots: [40, 40, 44], age: 'old' };
const SEC = T => T; // (the actors of the office count in seconds)
// someone sitting, turned to dir: the chair under them with its back behind, the person (pose: hands, look; pose.chair: the seat, the
// lean, the bow, desk: a table's height for the hands, type: the typing hands' frame); or the chair left empty
function cardSeat(look, x, n, dir, pose = {}) { const L = typeof look === 'function' ? look() : look, P = personModel(L, Object.assign({ fine: 1 }, pose, { chair: Object.assign({ seat: 4.8, lean: .4, bow: 0 }, pose.chair) }));
  const M = t3join(cardChair(0, .6, 1), P); t3rot(M, dir * 45); return t3shift(M, x, n, 0) }
const cardChairAt = (x, n, dir) => { const M = cardChair(0, .6, 1); t3rot(M, dir * 45); return t3shift(M, x, n, 0) };
// a seated unit: frames by name (a pose each, null: the chair empty), the one shown now by pick(T)
function cardSitter(look, x, n, dir, poses, pick) { const names = Object.keys(poses);
  return { n, frames: names.length, at: (T, u) => ({ f: Math.max(0, names.indexOf(pick(T, u))) }), make: f => (poses[names[f]] ? cardSeat(look, x, n, dir, poses[names[f]]) : cardChairAt(x, n, dir)) } }
const atDesk = (type, lean, bow, extra = {}) => Object.assign({}, extra, { chair: Object.assign({ desk: 7.4, type, lean, bow }, extra.chair) });
const TYPING = (lean, bow) => ({ t0: atDesk(0, lean, bow), t1: atDesk(1, lean, bow), t2: atDesk(0, lean, bow), t3: atDesk(3, lean, bow) }); // (the typing hands' four frames)
const typeF = (T, fps = 6) => 't' + ((Math.floor(T * fps) % 4) + 4) % 4;
// a shot whose happenings all come d seconds later: the room seen quiet first, the words under it told meanwhile
const ofLater = (C, d) => Object.assign({}, C, { dur: C.dur + d, units: C.units.map(U => (U.at ? Object.assign({}, U, { at: (T, u) => U.at(T - d, u) }) : U)),
  under: (g, T, u) => C.under.call(C, g, T - d, u), over: (g, T, u) => C.over.call(C, g, T - d, u) });
// where someone said something: a bubble over their head for the moments a..b (seconds)
const saidBy = (g, P, t, x, n, h, T, a, b) => cardSay(g, t, ...P(x, n, h + 2.2), Math.min((T - a) / .15, (b - T) / .15));

// ---- the open floor ----
// the carpet; the back wall with its three windows (the town and the sky in them drawn under the people, by the hour); the side wall with
// the door from the corridor (its doorway dark: the door itself is a unit, shut or open), a light switch, a fire extinguisher, the
// whiteboard; the water cooler in the corner, a plant, the printer
const OF_WINS = [[-31, -13], [-8, 8], [13, 31]], OF_DOOR = [-34, 3.5, 11.5]; // (the door: in the wall x = -34, from n 3.5 to 11.5)
function officeSet() { const M = T3(), wall = [178, 176, 166], side = [160, 158, 150], carpet = [92, 96, 106], WZ = [7, 21], [, d0, d1] = OF_DOOR;
  const inWin = (x, z) => OF_WINS.some(([a, b]) => x > a && x < b) && z > WZ[0] && z < WZ[1];
  t3face(M, [[-34, -8, 0], [34, -8, 0], [34, 34, 0], [-34, 34, 0]], carpet, [0, 17, -5], { tex: (x, n, z, c) => { const gx = ((x % 8) + 8) % 8, gn = ((n % 8) + 8) % 8; return gx < .35 || gn < .35 ? cmul(c, .86) : h2(Math.floor(x * 2), Math.floor(n * 2), 3) < .06 ? cmul(c, 1.06) : c } });
  t3face(M, [[-34, 34, 0], [34, 34, 0], [34, 34, 24], [-34, 34, 24]], wall, [0, 44, 12], { tex: (x, n, z, c) => {
    if (z < .8) return [96, 92, 86];
    for (const [a, b] of OF_WINS) if (x > a - .7 && x < b + .7 && z > WZ[0] - .7 && z < WZ[1] + .7) { if (!inWin(x, z) || Math.abs(x - (a + b) / 2) < .25) return [214, 214, 210];
      return cmix([150, 160, 172], [120, 132, 146], (z - WZ[0]) / (WZ[1] - WZ[0])) } // (the glass: the town beyond it is drawn over, officeWindows)
    return c } });
  t3face(M, [[-34, -8, 0], [-34, 34, 0], [-34, 34, 24], [-34, -8, 24]], side, [-44, 17, 12], { tex: (x, n, z, c) => {
    if (n > d0 - .7 && n < d1 + .7 && z < 21.7) return n < d0 || n > d1 || z > 21 ? [126, 112, 94] : [34, 32, 30]; // (the doorway and its frame)
    if (Math.abs(n - (d1 + 1.4)) < .4 && Math.abs(z - 9.5) < .6) return [226, 224, 218]; // (the light switch)
    if (n > 19 && n < 27 && z > 8 && z < 18) { if (n < 19.3 || n > 26.7 || z < 8.3 || z > 17.7) return [150, 152, 156]; const r = h2(Math.floor(n * 2), Math.floor(z * 2), 9);
      return Math.abs(Math.sin(n * 1.7 + z * .4) * 2 - (z - 13.5)) < .25 && n < 24 ? [60, 90, 170] : Math.abs(n - 25.2 - Math.sin(z * 2) * .4) < .2 && z > 10 && z < 16 ? [200, 70, 56] : r < .015 ? [190, 60, 50] : [236, 238, 236] } // (the whiteboard)
    return z < .8 ? [92, 88, 82] : c } });
  t3cyl(M, -32.8, 14, .55, 0, 3.6, [190, 40, 36], { topCol: [40, 40, 44] }); // (the fire extinguisher)
  t3box(M, -32, 29, 0, -28, 33, 9, [214, 214, 212]); t3cyl(M, -30, 31, 1.6, 9, 13, [150, 196, 230], { topCol: [120, 170, 214] }); // (the water cooler)
  t3cyl(M, 30, 30, 1.6, 0, 3, [150, 90, 60], { topCol: [70, 50, 36] }); for (let k = 0; k < 7; k++) { const a = k * 2.4; t3ball(M, [30 + Math.cos(a) * 1.4, 30 + Math.sin(a) * 1.2, 4.5 + (k % 3) * 1.4], 1.6, 1.4, 1.5, k % 2 ? [62, 104, 66] : [52, 90, 58]) }
  t3box(M, 21, 29.5, 0, 27, 33, 6, [120, 124, 130]); t3box(M, 21.6, 30, 6, 26.4, 32.6, 8.6, [206, 208, 210], { tex: (x, n, z, c) => (z > 8.4 && n < 31 ? [70, 72, 78] : c) }); // (the printer on its cabinet)
  for (const [x, n] of [[-24, 9], [26, 9], [16.6, 25]]) t3cyl(M, x, n, 1, 0, 2.4, [80, 84, 90], { topCol: [40, 42, 46] }); // (bins)
  return M }
// the windows' town by the hour (dusk 0 the day .. 1 the night: the sky, the lit windows), the rain on the glass; the clock (h: the hour,
// with its minutes) and the tear-off calendar on the back wall
function officeUnder(g, O, S, T, dusk, h, day = ['13', 'ПН'], rain = 1) { const P = (x, n, z) => cardP(O, x, n, z, S), k = S / 3;
  for (const [a, b] of OF_WINS) { const q = [P(a, 34, 7), P(b, 34, 7), P(b, 34, 21), P(a, 34, 21)]; g.save(); g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
    officeTown(g, P, a, b, dusk, T, k);
    g.fillStyle = 'rgba(214,226,240,.5)'; if (rain) for (let i = 0; i < 26; i++) { const x = q[0][0] + h2(i, 3, 5) * (q[1][0] - q[0][0]) + 4, y = q[2][1] + ((h2(i, 4, 5) * 60 * k + T * 70 * k * (.8 + h2(i, 6, 5) * .5)) % (q[0][1] - q[2][1] + 6)) - 3; g.fillRect(Math.round(x), Math.round(y), 1, Math.round(2 * k)); g.fillRect(Math.round(x - 1), Math.round(y + 2 * k), 1, 1) }
    { const m = (a + b) / 2, p = P(m - .25, 34, 21), q = P(m + .25, 34, 7); g.fillStyle = '#d6d6d2'; g.fillRect(Math.round(p[0]), Math.round(p[1]), Math.max(1, Math.round(q[0] - p[0])), Math.round(q[1] - p[1])) } // (the mullion)
    g.restore() }
  { const [cx, cy] = P(-10.5, 34, 17), r = 4.2 * k; g.fillStyle = '#f2f0ea'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.strokeStyle = '#3a3c42'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = '#24262c'; for (const [a, l] of [[(h % 12) / 12 * TAU, r * .55], [(h % 1) * TAU, r * .85]]) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); g.stroke() } }
  { const [x, y] = P(9.4, 34, 19.6), w = Math.round(12 * k), hh = Math.round(14 * k); g.fillStyle = '#f0ece2'; g.fillRect(Math.round(x), Math.round(y), w, hh); g.fillStyle = '#c0453a'; g.fillRect(Math.round(x), Math.round(y), w, Math.round(3 * k)); cardText(g, day[0], x + w / 2 - cardTextW(day[0]) / 2, y + 4 * k, '#2a2a30'); cardText(g, day[1], x + w / 2 - cardTextW(day[1]) / 2, y + 9 * k, '#7a7a82') } }
// the town beyond a window (x from a to b on the back wall, z 7..21), as one view through all three: the sky (grey day, or the evening's),
// the far blocks pale in the haze, the nearer ones darker with their windows in rows (lit as it gets dark), a crane over a building site,
// the street's trees' crowns below, autumn yellow; its mullion over it
function officeTown(g, P, a, b, dusk, T, k) { const Z0 = 7, Z1 = 21, top = P(a, 34, Z1), bot = P(a, 34, Z0), rect = (x0, x1, z0, z1, col) => { const p = P(x0, 34, z1), q = P(x1, 34, z0); g.fillStyle = col; g.fillRect(Math.round(p[0]), Math.round(p[1]), Math.max(1, Math.round(q[0] - p[0])), Math.max(1, Math.round(q[1] - p[1]))) };
  const sky = g.createLinearGradient(0, top[1], 0, bot[1]); sky.addColorStop(0, crgb(cmix([142, 154, 170], [38, 46, 72], dusk))); sky.addColorStop(1, crgb(cmix([196, 200, 202], [104, 86, 100], dusk))); g.fillStyle = sky; g.fillRect(Math.round(top[0]) - 2, Math.round(top[1]), Math.round(P(b, 34, Z1)[0] - top[0]) + 4, Math.round(bot[1] - top[1]));
  const haze = cmix([168, 176, 188], [56, 64, 90], dusk), far = cmix([132, 142, 156], [40, 48, 70], dusk), mid = cmix([98, 106, 120], [26, 30, 46], dusk), win = cmix([138, 148, 162], [38, 44, 62], dusk);
  for (let i = Math.floor((a + 60) / 1.6) - 1; i <= Math.floor((b + 60) / 1.6) + 1; i++) { const x = i * 1.6 - 60, h = 3 + h2(i, 1, 301) * 3.5; rect(x, x + 1.6, Z0, Z0 + 4 + h, crgb(haze)) } // (the farthest, in the haze)
  for (let i = Math.floor((a + 60) / 2.2) - 1; i <= Math.floor((b + 60) / 2.2) + 1; i++) { const x = i * 2.2 - 60 + h2(i, 4, 302) * .4, w = 1.4 + h2(i, 5, 302) * .7, h = 2 + h2(i, 6, 302) * 4.5; rect(x, x + w, Z0, Z0 + 2 + h, crgb(far));
    if (h2(i, 7, 302) < .3) rect(x + w * .4, x + w * .44, Z0 + 2 + h, Z0 + 3.4 + h, crgb(far)) } // (an aerial)
  for (let i = Math.floor((a + 60) / 3.4) - 1; i <= Math.floor((b + 60) / 3.4) + 1; i++) { const x = i * 3.4 - 60 + h2(i, 8, 303) * .5, w = 2.2 + h2(i, 9, 303) * .9, h = 1.5 + h2(i, 10, 303) * 5.5; if (h2(i, 11, 303) < .2) continue;
    rect(x, x + w, Z0, Z0 + h, crgb(mid)); rect(x + w - .25, x + w, Z0, Z0 + h, crgb(cmul(mid, .82))); // (its side in shade)
    for (let z = Z0 + .9; z < Z0 + h - .5; z += .9) for (let xx = x + .35; xx < x + w - .45; xx += .6) { const lit = h2(Math.round(xx * 10), Math.round(z * 10), 304) < dusk * .55; rect(xx, xx + .3, z, z + .35, lit ? 'rgb(255,214,140)' : crgb(win)) } }
  { const cx = 20.5, base = Z0 + 3; if (cx > a - 4 && cx < b + 6) { g.strokeStyle = crgb(cmix([78, 84, 96], [24, 26, 38], dusk)); g.lineWidth = 1; const L = (x0, z0, x1, z1) => { const p = P(x0, 34, z0), q = P(x1, 34, z1); g.beginPath(); g.moveTo(Math.round(p[0]) + .5, Math.round(p[1]) + .5); g.lineTo(Math.round(q[0]) + .5, Math.round(q[1]) + .5); g.stroke() };
    L(cx, base, cx, Z0 + 12); L(cx + .3, base, cx + .3, Z0 + 12); L(cx - 2.4, Z0 + 12, cx + 6, Z0 + 12); L(cx - 2.4, Z0 + 11.6, cx + 6, Z0 + 12); L(cx + 4.2, Z0 + 12, cx + 4.2, Z0 + 9.8 + Math.sin(T * .3) * .2); rect(cx - 2.4, cx - 1.4, Z0 + 11, Z0 + 12, crgb(cmix([78, 84, 96], [24, 26, 38], dusk))) } } // (a crane, its hook hanging)
  for (let i = Math.floor((a + 60) / 1.3) - 1; i <= Math.floor((b + 60) / 1.3) + 1; i++) { const x = i * 1.3 - 60, r = h2(i, 12, 305), cz = Z0 + .3 + r * 1.1, col = cmix(r < .35 ? [206, 150, 60] : r < .7 ? [178, 112, 52] : [136, 120, 60], [40, 36, 40], dusk * .8);
    const p = P(x, 34, cz), rr = Math.max(2, Math.round((1.1 + r * .6) * 3 * k)); cardDisc(g, p[0], p[1], rr, crgb(col)); cardDisc(g, p[0] - rr * .3, p[1] - rr * .35, Math.max(1, rr - 2), crgb(cmul(col, 1.12))) } // (the street's trees)
  g.fillStyle = `rgba(28,36,60,${.25 * dusk})`; g.fillRect(0, 0, CARD.W, CARD.H) }
// the door: shut, or open out into the corridor (the corridor's light in the doorway, the leaf's edge by its hinge) over the moments given;
// a part of the wall, so drawn before anyone in the room. The doorway on the card (one beyond the wall is seen only in it)
function ofDoor(opens) { const [wx, d0, d1] = OF_DOOR, col = [150, 128, 100];
  return { n: 40, frames: 2, at: T => ({ f: opens.some(([a, b]) => T > a && T < b) ? 1 : 0 }), make: f => { const M = T3();
    if (!f) t3box(M, wx, d0 + .1, 0, wx + .3, d1 - .1, 21, col, { tex: (x, n, z, c) => (Math.abs(n - (d1 - 1.1)) < .35 && Math.abs(z - 10) < .35 ? [210, 196, 150] : Math.abs(n - (d0 + d1) / 2) < 3 && z > 2 && z < 19 && (Math.abs(n - (d0 + d1) / 2) > 2.7 || z < 2.3 || z > 18.7) ? cmul(c, .82) : c) });
    else t3face(M, [[wx + .05, d0 + .1, 0], [wx + .05, d1 - .1, 0], [wx + .05, d1 - .1, 21], [wx + .05, d0 + .1, 21]], [184, 178, 162], [wx - 10, (d0 + d1) / 2, 10],
      { tex: (x, n, z, c) => (n < d0 + .9 ? cmul(col, .8) : z < 1.6 ? [124, 118, 108] : z > 20 && Math.abs(n - (d0 + d1) / 2) < 2.2 ? [250, 244, 220] : z < 2 ? [100, 96, 88] : c) });
    return M } } }
const ofDoorway = (O, S) => { const [wx, d0, d1] = OF_DOOR; return [[d0 + .1, 0], [d1 - .1, 0], [d1 - .1, 21], [d0 + .1, 21]].map(([n, z]) => cardP(O, wx, n, z, S)) };
const ofThrough = (O, S) => (T, u, x) => (x < OF_DOOR[0] + .4 ? ofDoorway(O, S) : null); // (seen only in the doorway while still beyond the wall)
// a scarf hung with a coat on a hook (the coat's top at z): over the hook, its two ends down the coat's front (toward us), the one longer
function scarfOn(M, z, col) { const d = cmul(col, .8); t3limb(M, [-.7, -.55, z + .3], [.6, -.55, z + .3], .4, .4, col); t3limb(M, [-.7, -.7, z + .1], [-.9, -.85, z - 5.4], .42, .36, col);
  t3limb(M, [.6, -.7, z + .1], [.7, -.8, z - 4.2], .4, .34, d); t3box(M, -1.3, -1.1, z - 5.9, -.5, -.6, z - 5.3, d) } // (the fringe at the long end)
// the coat stand by the door, and whose things hang on it now: has(T) → [Лена's coat, Олег's jacket, the hero's coat]
function ofRack(has) { const x = -31.6, n = 16.4;
  return { n, frames: 8, at: T => { const h = has(T); return { f: (h[0] ? 1 : 0) + (h[1] ? 2 : 0) + (h[2] ? 4 : 0) } }, make: f => { const M = T3(), dark = [44, 44, 48];
    t3cyl(M, x, n, 1.5, 0, .5, dark); t3cyl(M, x, n, .28, .5, 20, dark); for (const a of [0, 1.6, 3.2, 4.8]) t3line(M, [x, n, 19.4], [x + Math.cos(a) * 1.5, n + Math.sin(a) * 1.2, 20.4], dark);
    const hang = (dx, dn, col, long, scarf) => { const C = T3(); t3torso(C, long ? 7.5 : 11, 19, 1.6, .6, 1.8, .55, col); for (const s of [-1, 1]) t3limb(C, [s * 1.8, 1, 18.4], [s * 2, 1.1, (long ? 7.5 : 11) + 2.4], .48, .44, cmul(col, .94));
      if (scarf) scarfOn(C, 19, scarf); t3join(M, t3shift(C, x + .6 + dx, n - 1 + dn, 0)) };
    if (f & 1) hang(0, -1.2, OF_LENA_OUT.top, 1); if (f & 2) hang(.3, .2, OF_OLEG_OUT.top, 0); const L = heroIn('look')(); if (f & 4 && L.topKind === 'coat') hang(.1, 1.4, L.top, 1, L.scarf && L.scarf[0]);
    return M } } }
// the desks: Лена's on the left and Олег's on the right, each turned to its sitter (their screens' backs to us), and the hero's at the back
const ofDeskL = { n: 7.5, frames: 1, make: () => { const M = t3join(cardDesk(-22, 4, -2, 11, { back: true }), cardMonitor(-12, 6.6, 1)); t3box(M, -14.3, 8.9, 7.4, -9.7, 10.2, 7.7, [52, 54, 60]);
  t3cyl(M, -19, 7, .9, 7.4, 8.2, [150, 90, 60], { topCol: [60, 104, 64] }); t3cyl(M, -5, 8.4, .55, 7.4, 8.6, [200, 80, 90], { topCol: [140, 90, 60] }); return M } };
const ofDeskR = { n: 7.5, frames: 1, make: () => { const M = t3join(cardDesk(6, 4, 24, 11, { back: true }), cardMonitor(15, 6.6, 1)); t3box(M, 12.7, 8.9, 7.4, 17.3, 10.2, 7.7, [52, 54, 60]);
  t3box(M, 20, 6, 7.4, 22.4, 8.2, 9.6, [44, 44, 48]); t3box(M, 7.5, 6.5, 7.4, 10.5, 9.5, 7.9, [236, 236, 230]); return M } }; // (a speaker, papers)
// the hero's desk with the hero at it (poses by name; null: the chair empty), the papers piling up and the cups by the hour
function ofHeroDesk(poses, pick) { const names = Object.keys(poses);
  return { n: 25, frames: names.length, at: (T, u) => ({ f: Math.max(0, names.indexOf(pick(T, u))) }), make: f => { const M = t3join(cardDesk(-10, 22, 14, 28, { back: true }), cardMonitor(2, 23.6, 1));
    t3box(M, -.3, 25.3, 7.4, 4.3, 26.6, 7.7, [52, 54, 60]); return t3join(M, poses[names[f]] ? cardSeat(heroIn('office'), 2, 30.6, 4, poses[names[f]]) : cardChairAt(2, 30.6, 4)) } } }
const ofPapers = (pick, folder) => ({ n: 24, frames: 4, at: T => ({ f: pick(T) }), make: f => { const M = T3(), h = [4, 7, 10, 10][f];
  for (let k = 0; k < h; k++) t3box(M, -8 + (k * 7 % 3) * .12, 23 + (k * 5 % 3) * .1, 7.4 + k * .18, -4.5 + (k * 7 % 3) * .12, 26 + (k * 5 % 3) * .1, 7.58 + k * .18, k % 2 ? [244, 244, 240] : [232, 230, 222]);
  if (f === 3) { const z = 7.4 + h * .18; t3box(M, -8.3, 22.8, z, -4.1, 26.2, z + .8, [150, 46, 50], { tex: (x, n, zz, c) => (zz > z + .7 && Math.abs(x + 6.2) < 1 && Math.abs(n - 24.5) < .5 ? [236, 232, 220] : c) }) } return M } });
const ofMugs = pick => ({ n: 24.5, frames: 4, at: T => ({ f: pick(T) }), make: f => { const M = T3(); for (let k = 0; k < f; k++) t3cyl(M, 9 + k * 1.7, 24.6 - (k % 2) * 1, .55, 7.4, 8.6, [236, 232, 222], { topCol: k < f - 1 ? [120, 96, 70] : [90, 60, 40] }); return M } });
// a screen's light on its sitter's face (the screens turned away from us): x, n of the screen, how bright
const ofGlow = (g, P, x, n, a = 1) => { const [sx, sy] = P(x, n, 10.6); cardGlow(g, sx, sy, 14, '90,120,170', .18 * a) };
// the heroes' seated poses at their desk
const OF_HERO_SIT = Object.assign({ empty: null, sit: atDesk(0, .3, .1) }, TYPING(.5, .25),
  { w0: atDesk(0, .55, .5), w1: atDesk(1, .55, .5), w2: atDesk(0, .55, .5), w3: atDesk(3, .55, .5), up: atDesk(0, .3, -.05), folder: atDesk(0, .5, .6), brow: Object.assign(atDesk(0, .45, .3), { handR: 'eyes' }),
    eyes: Object.assign(atDesk(0, .45, .3), { handR: 'eyes', handL: 'eyes' }), ss1: Object.assign(atDesk(0, .35, .05), { handR: 'hug', handL: 'hug' }), ss2: Object.assign(atDesk(0, .25, -.05), { handR: 'face', handL: 'face' }), ss3: Object.assign(atDesk(0, .15, -.15), { handR: 'up', handL: 'up' }), ss4: Object.assign(atDesk(0, 0, -.32), { handR: 'up', handL: 'up' }), sigh: Object.assign(atDesk(0, .7, .8), { handR: 'lap', handL: 'lap' }), wave: Object.assign(atDesk(0, .3, 0), { handR: 'up', look: -1 }) });

// ---- 1. the morning ----
const OF_O = [CARD.W / 2 - 14, CARD.H - 6];
const OF1_OLEG = cardActor(OF_OLEG_OUT, [[.4, -40, 7.5, 2], [1.5, -29, 7.5, 2], [2.3, -28.6, 15.6, 6], [3.2, -28.6, 15.6, 6]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, fadeOut: 0, clip: ofThrough(OF_O, 3),
  poses: [['hang', { handR: 'out' }, 6]], pose: T => (T > 2.4 && T < 3.1 ? 'hang' : null) });
const OF1_OLEG2 = cardActor(OF_OLEG, [[3.2, -28.6, 15.6, 6], [3.5, -28.6, 15.6, 4], [3.8, -28.6, 18.2, 2], [7.5, 13, 18.2, 2], [8.1, 15, 16.6, 4], [8.4, 15, 16.6, 4]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, fadeOut: 0 });
const OF1_HERO = cardActor(heroIn('look'), [[3.9, -40, 7.5, 2], [5, -29, 7.5, 2], [5.8, -28.6, 15.6, 6], [7.3, -28.6, 15.6, 6]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, fadeOut: 0, clip: ofThrough(OF_O, 3),
  poses: [['hang', { handR: 'out' }, 6], ['wipe', { handR: 'eyes' }, 6]], pose: T => (T > 5.9 && T < 7.2 ? (heroIn('look')().topKind === 'coat' ? 'hang' : 'wipe') : null) });
const OF1_HERO2 = cardActor(heroIn('office'), [[7.3, -28.6, 15.6, 6], [7.6, -28.6, 15.6, 4], [7.9, -28.6, 18.2, 2], [9.3, -14, 18.2, 0], [10.6, -14, 31, 2], [11.8, -.8, 31, 2], [12.4, -.8, 31, 2]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, fadeOut: 0 });
const SHOT_MORNING = ofLater({
  O: OF_O, dur: 15.5, auto: 1, live: 1, beats: [.02],
  bg: officeSet,
  under(g, T) { officeUnder(g, this.O, 3, T, 0, 8 + 56 / 60 + T / this.dur * 5 / 60) },
  units: [ofDoor([[.2, 1.9], [3.6, 5.4]]), ofRack(T => [1, T > 3.1, T > 7]), ofDeskL, ofDeskR, ofPapers(() => 0), ofMugs(T => (T > 12.4 ? 1 : 0)),
    ofHeroDesk(OF_HERO_SIT, T => (T < 12.4 ? 'empty' : T < 13.4 ? 'sit' : typeF(T))),
    cardSitter(OF_LENA, -12, 13.6, 4, Object.assign({ look: atDesk(0, .3, 0, { look: -1 }) }, TYPING(.5, .2)), T => ((T > 1 && T < 2.6) || (T > 4.8 && T < 7.8) ? 'look' : typeF(T + .3))),
    cardSitter(OF_OLEG, 15, 13.6, 4, Object.assign({ empty: null }, TYPING(.55, .15)), T => (T < 8.4 ? 'empty' : typeF(T, 5))),
    OF1_OLEG, OF1_OLEG2, OF1_HERO, OF1_HERO2],
  over(g, T) { const P = (x, n, z) => cardP(this.O, x, n, z); cardShade(g, 'rgba(60,76,110,.14)'); ofGlow(g, P, -12, 12.6); if (T > 8.4) ofGlow(g, P, 15, 12.6); if (T > 13) ofGlow(g, P, 2, 29.6, Math.min(1, (T - 13) / .4));
    saidBy(g, P, 'ПРИВЕТ!', -12, 13.6, 13, T, 1.2, 2.4); { const [x, n] = OF1_OLEG.where(T); saidBy(g, P, 'ЗДОРОВО.', x, n, 18, T, 2.4, 3.4) }
    saidBy(g, P, 'МОКРО ТАМ?', -12, 13.6, 13, T, 5.4, 6.8); { const [x, n] = OF1_HERO.where(T); saidBy(g, P, 'УГУ. ЛЬЕТ.', x, n, 18, T, 6.8, 8) } },
  lines: () => [] }, 3);
Object.assign(SHOT_MORNING, { bed: [['rain_light', .16, 900], ['hum', .22, 500]], cues: [[3.2, 'door'], [4.9, 'thud'], [6.6, 'door'], [8.4, 'thud']] });

// ---- 2. the report, near: as if from the chair, over the hero's hands (the desk turned to us), the partition beyond with its notes ----
const REP_O = [35, 488], REP_S = 12;
// the report as it was left, then what is written now: the keys and how fast (a second each, or a pause); '|' a new line, '<' a key back
// (the last word taken back and written otherwise). The boss's message comes up in the pause after the fourth line, and is shut with a
// click (the player's, or the hero's own after a while); the player's presses type it faster (each brings the shot's clock on)
const REP_PRE = 'ВЫРУЧКА ЗА КВАРТАЛ|ПЛАН: 14,0 МЛН|', REP_PLAY = [.6, ['ФАКТ: 12,4 МЛН|ОТСТАВАНИЕ: 1,6', 7], 2.6, ['|ПРИЧИНЫ: СЕЗОН,|ВНЕШНИЕ ФАКТОРЫ', 7], 1.1, ['<<<<<<<', 11], .5, ['УСЛОВИЯ', 6]];
const REP_KEYS = REP_PLAY.filter(s => typeof s !== 'number').map(s => s[0]).join(''), REP_POP = [5, 6.3], REP_SHUT = 5.5, REP_MOUSE = [5.5, 6.6], REP_MASH = [.6, 12.2];
// by T: how many of the keys are pressed, and whether the hands are at them
function repAt(T) { let t = 0, c = 0; for (const s of REP_PLAY) { if (typeof s === 'number') { if (T < t + s) return [c, 0]; t += s; continue }
    const d = s[0].length / s[1]; if (T < t + d) return [c + Math.floor((T - t) * s[1]), 1]; t += d; c += s[0].length } return [c, 0] }
// the calendar's marks for day d of the week (0 Monday the 13th): the days before it crossed out, today ringed
function repCal(g, P, d) { g.strokeStyle = '#c83228'; g.lineWidth = 1;
  for (let k = 0; k <= d; k++) { const [x, y] = P(-9.3 + k * .7, 28.75, 9.6), r = 2.5; g.beginPath();
    if (k < d) { g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r) } else g.arc(x, y, r + .8, 0, TAU); g.stroke() } }
function repText(c) { let s = REP_PRE; for (const ch of REP_KEYS.slice(0, c)) s = ch === '<' ? s.slice(0, -1) : s + ch; return s.split('|') }
function reportSet() { const M = T3(), top = [196, 188, 172], dark = [36, 36, 42], felt = [112, 122, 138];
  t3box(M, -16, 14, 6.8, 16, 29, 7.4, top, { tex: (x, n, z, c) => (h2(Math.floor(x * 3), Math.floor(n * 3), 31) < .04 ? cmul(c, .94) : c) });
  // the partition beyond the desk: its felt, its rim, and the room above it, far and pale
  t3face(M, [[-16, 29, 7.4], [16, 29, 7.4], [16, 29, 40], [-16, 29, 40]], felt, [0, 40, 15], { tex: (x, n, z, c) => (z > 12.6 ? (z < 13 ? [176, 178, 184] : z > 15.5 && Math.abs(((x + 40) % 9) - 4.5) < 2.2 && z < 16 ? [236, 236, 226] : [150, 150, 146]) : h2(Math.floor(x * 4), Math.floor(z * 4), 5) < .1 ? cmul(c, .92) : c) });
  // pinned to it: a calendar (today ringed on it, the days gone crossed out: drawn over, repCal), two notes
  t3box(M, -11, 28.8, 7.9, -6.8, 29, 12.2, [240, 238, 230], { tex: (x, n, z, c) => (z > 11.3 ? [192, 70, 58] : Math.abs(((x + 11) % .7)) < .12 || Math.abs(((z - 7.9) % .7)) < .1 ? [196, 196, 192] : c) });
  const scrawl = (x0, z1, ink) => (x, n, z, c) => (x > x0 + .3 && x < x0 + 1.5 + h2(Math.floor((z1 - z) / .45), 3, 7) * .3 && (z1 - z) > .35 && ((z1 - z) % .45) < .12 ? ink : c);
  t3box(M, 5.5, 28.8, 7.8, 7.5, 29, 9.6, [236, 150, 170], { tex: scrawl(5.5, 9.6, [150, 70, 100]) }); t3box(M, 7.6, 28.8, 10.2, 9.6, 29, 12.2, [240, 220, 110], { tex: scrawl(7.6, 12.2, [120, 100, 50]) });
  // the screen, big: its foot, its neck, the frame with the glass (the picture on it is drawn over)
  t3box(M, -1.8, 25.8, 7.4, 1.8, 27.4, 7.7, dark); t3box(M, -.35, 26.6, 7.7, .35, 27, 9.4, dark);
  t3box(M, -4.2, 25.8, 9.2, 4.2, 26.4, 14.4, dark, { tex: (x, n, z, c) => (n < 25.85 && Math.abs(x) < 3.95 && z > 9.45 && z < 14.15 ? [210, 220, 230] : c) });
  // the keyboard and its keys, the mouse, the mug, a photo of the sea in its frame, papers and a pen
  t3box(M, -3.3, 20.1, 7.4, 3.3, 22.5, 7.8, [58, 60, 66], { tex: (x, n, z, c) => (z > 7.75 && ((x + 3.3) * 2.2) % 1 > .22 && ((n - 20.1) * 2.2) % 1 > .25 && x > -3.1 && x < 3.1 && n > 20.3 && n < 22.3 ? [196, 198, 204] : c) });
  t3box(M, 3.9, 19.8, 7.4, 8.4, 23.4, 7.46, [70, 90, 120]); t3ball(M, [5.2, 21.4, 7.75], .5, .75, .38, [214, 214, 218]);
  t3cyl(M, -6.4, 21.6, .95, 7.4, 9.2, [236, 232, 222], { topCol: [90, 60, 40] }); t3line(M, [-5.45, 21.4, 8.9], [-5.1, 21.4, 8.1], [236, 232, 222]);
  t3box(M, -9.4, 24.6, 7.4, -6.8, 25, 10, [92, 66, 44], { tex: (x, n, z, c) => (n < 24.65 && x > -9.15 && x < -7.05 && z > 7.65 && z < 9.75 ? (z < 8.4 ? [214, 196, 150] : z < 9.1 ? [80, 140, 186] : [170, 200, 226]) : c) });
  for (let k = 0; k < 3; k++) t3box(M, 6.6 + k * .2, 23.4 - k * .3, 7.4 + k * .06, 11 + k * .2, 27.4 - k * .3, 7.46 + k * .06, k % 2 ? [244, 244, 240] : [236, 234, 226]); t3line(M, [7.4, 22.8, 7.62], [10, 24.2, 7.62], [40, 60, 140]);
  return M }
// the hero's forearms and hands from below, typing (four frames), resting, or the right hand on the mouse
function reportHands(f) { const M = T3(), L = heroIn('office')(), sl = L.top, skin = SKINS[L.skin || 0], cuff = L.topKind === 'blazer' ? L.shirt : cmul(sl, .82);
  for (const s of [-1, 1]) { const mouse = f === 5 && s > 0, rest = f === 4, up = !rest && !mouse && (f % 2 ? s > 0 : s < 0) ? .35 : 0,
      w = mouse ? [4.8, 20.2, 7.9] : [s * 1.5 + (f === 1 ? .2 : f === 3 ? -.2 : 0), 19.9 - (rest ? .5 : 0), 7.95 + up - (rest ? .25 : 0)], e = [s * 3.9 + (mouse ? 1 : 0), 15, 6.2];
    t3limb(M, e, [w[0] + (e[0] - w[0]) * .12, w[1] - 1.1, w[2] - .15], .62, .55, sl, { seg: 8 }); t3limb(M, [w[0] + (e[0] - w[0]) * .12, w[1] - 1.1, w[2] - .15], [w[0], w[1] - .45, w[2]], .5, .48, cuff, { seg: 8 });
    t3ball(M, [w[0], w[1] + .35, w[2] + .1], .62, .78, .36, skin, { seg: 8 }); for (let k = 0; k < 4; k++) t3ball(M, [w[0] + (k - 1.5) * .3, w[1] + 1.05 - Math.abs(k - 1.5) * .1, w[2] - .02 - (up && k === 1 ? .1 : 0)], .14, .32, .14, skin, { seg: 6 }) }
  return M }
// the glass of the screen on the card: x0, y0, w, h; where the boss's message has its cross
function repGlass(P) { const a = P(-3.95, 25.8, 14.15), b = P(3.95, 25.8, 9.45); return [Math.round(a[0]), Math.round(a[1]), Math.round(b[0] - a[0]), Math.round(b[1] - a[1])] }
const repCross = () => { const [x0, y0, w, h] = repGlass((x, n, z) => cardP(REP_O, x, n, z, REP_S)); return [x0 + w - 7, y0 + h - 16] };
let REP_HEARD = 0; // (the keys heard so far)
function reportScreen(g, P, T) { const [x0, y0, w, h] = repGlass(P), [c, typing] = repAt(T); if (c !== REP_HEARD) { if (c > REP_HEARD) isnd('key'); REP_HEARD = c }
  g.fillStyle = '#eef2f6'; g.fillRect(x0, y0, w, h); g.fillStyle = '#466ea8'; g.fillRect(x0, y0, w, 7); cardText(g, 'ОТЧЕТ ЗА КВАРТАЛ', x0 + 3, y0 + 1, '#ffffff');
  const L = repText(c); L.forEach((t, i) => cardText(g, t, x0 + 3, y0 + 10 + i * 7, '#30343c'));
  if (Math.floor(T * 2.4) % 2 || typing) { const t = L[L.length - 1] || ''; g.fillStyle = '#30343c'; g.fillRect(x0 + 3 + (t ? cardTextW(t) + 1 : 0), y0 + 9 + (L.length - 1) * 7, 1, 7) } // (the cursor)
  cardText(g, T < 7.5 ? '10:42' : '10:43', x0 + w - cardTextW('10:42') - 2, y0 + h - 6, '#8a90a0');
  if (T > REP_POP[0] && T < REP_POP[1]) { const e = Math.min(1, (T - REP_POP[0]) / .25), bw = 46, bh = 17, bx = x0 + w - bw - 2, by = y0 + h - 2 - bh * e; // (the boss's message coming up)
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.fillStyle = '#2c3240'; g.fillRect(bx, by, bw, bh); g.fillStyle = '#d0403a'; g.fillRect(bx + 2, by + 2, 4, 4);
    cardText(g, 'НАЧАЛЬНИК', bx + 8, by + 2, '#ffffff'); cardText(g, 'КАК ОТЧЕТ?', bx + 3, by + 10, '#c8d0e0'); cardText(g, 'Х', bx + bw - 6, by + 1, '#9aa4b8'); // (its cross)
    if (T > REP_MOUSE[0] + .3) { const px = bx + bw - 4, py = by + 4; g.fillStyle = '#ffffff'; g.fillRect(px, py, 1, 5); g.fillRect(px + 1, py + 1, 1, 3); g.fillRect(px + 2, py + 2, 1, 2) } // (the pointer on it)
    g.restore() } }
const SHOT_REPORT = {
  O: REP_O, S: REP_S, dur: 15.6, auto: 1, cross: 1, beats: [.05], reuse: 'report', bed: [['hum', .25, 600], ['rain_light', .12, 900]],
  acts: [{ at: REP_MASH[0], to: REP_MASH[1], kind: 'mash', boost: .3, spot: () => cardP(REP_O, 0, 21.3, 7.8, REP_S) },
    { at: REP_SHUT, kind: 'tap', hint: 'ЗАКРЫТЬ', up: 1, wait: 5, snd: 'click', spot: repCross }],
  cues: [[REP_POP[0], 'ping']],
  bg: reportSet,
  units: [{ n: 15, frames: 6, at: T => ({ f: T > REP_MOUSE[0] && T < REP_MOUSE[1] ? 5 : !repAt(T)[1] ? 4 : Math.floor(T * 8) % 4 }), make: reportHands }],
  over(g, T) { const P = (x, n, z) => cardP(this.O, x, n, z, REP_S); repCal(g, P, 0); reportScreen(g, P, T);
    { const [gx, gy] = P(3.95, 25.75, 14.15), x = Math.round(gx) - 12, y = Math.round(gy) - 5; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 1, y + 1, 24, 15); g.fillStyle = '#f0dc6e'; g.fillRect(x, y, 24, 15); cardText(g, 'СДАТЬ', x + 2, y + 2, '#5a4a20'); cardText(g, '18:00', x + 3, y + 8, '#a03a2a') } // (a note stuck on its corner)
    g.fillStyle = 'rgba(236,236,240,.35)'; for (let k = 0; k < 5; k++) { const ph = (T * .5 + k / 5) % 1, [sx, sy] = P(-6.4 + Math.sin(ph * 6 + k) * .4, 21.6, 9.4 + ph * 3.2); g.globalAlpha = 1 - ph; g.fillRect(Math.round(sx), Math.round(sy), 1, 2); g.globalAlpha = 1 } // (the coffee's steam)
    { const [sx, sy] = P(0, 24, 9); cardGlow(g, sx, sy, 60, '200,220,255', .1) } cardShade(g, 'rgba(60,76,110,.1)') },
  lines: () => [] };

// ---- 3. the meeting, in three shots: the room (the table across it, two on its far side facing us, two on its near side with their
// backs to us, the hero at its right end, the boss at its left by the screen on the left wall: what they all look at); the screen near
// (the chart, the revenue going down); the room again («Отчёт с тебя»). The people are drawn in two halves, below the table's top and
// above it, the table between, and the table's far legs before the hero's legs, its near legs after: each thing hides what is behind it ----
const MEET_O = [94, 190], MEET_S = 3.4, MEET_WALL = -24, MEET_SCR = [7, 23, 8, 19], MEET_WIN = [14, 30, 7, 21], MEET_AT = [-14.5, 12.6], MEET_TOP = 7.6, MEET_HERO = [19.8, 12.6]; // (the left wall; the screen on it: from n, to n, from z, to z; the window on the back wall; where the boss stands; the table's top; the hero's chair)
const MEET_T = [-10, 9.5, 16, 15.6], MEET_FAR = 19.4, MEET_NEAR = 5.7; // (the table: x0, n0, x1, n1; the far side's chairs, the near side's)
const MT = T => T + ((INTRO.C && INTRO.C.t0) || 0); // (the meeting's own time, going on from one of its shots to the next)
function meetingSet() { const M = T3(), wall = [176, 172, 160], side = [160, 156, 146], carpet = [88, 92, 104], W = MEET_WALL;
  t3face(M, [[W, -8, 0], [46, -8, 0], [46, 30, 0], [W, 30, 0]], carpet, [0, 12, -5], { tex: (x, n, z, c) => (h2(Math.floor(x * 2), Math.floor(n * 2), 3) < .06 ? cmul(c, 1.06) : c) });
  t3face(M, [[W, 30, 0], [46, 30, 0], [46, 30, 24], [W, 30, 24]], wall, [0, 40, 12], { tex: (x, n, z, c) => { const [w0, w1, v0, v1] = MEET_WIN;
    if (x > w0 - .6 && x < w1 + .6 && z > v0 - .6 && z < v1 + .6) return x < w0 || x > w1 || z < v0 || z > v1 || Math.abs(x - (w0 + w1) / 2) < .25 ? [214, 214, 210] : [150, 162, 176];
    return z < .8 ? [96, 92, 86] : c } });
  t3face(M, [[W, -8, 0], [W, 30, 0], [W, 30, 24], [W, -8, 24]], side, [W - 10, 12, 12], { tex: (x, n, z, c) => { const [s0, s1, z0, z1] = MEET_SCR;
    if (n > s0 - .6 && n < s1 + .6 && z > z0 - .6 && z < z1 + 1.2) return z > z1 + .5 ? [70, 72, 78] : n < s0 || n > s1 || z < z0 || z > z1 ? [214, 214, 210] : [236, 238, 240]; // (the screen let down, its roller)
    return z < .8 ? [92, 88, 82] : c } });
  t3cyl(M, 38, 26, 1.6, 0, 3, [150, 90, 60], { topCol: [70, 50, 36] }); for (let k = 0; k < 7; k++) { const a = k * 2.4; t3ball(M, [38 + Math.cos(a) * 1.4, 26 + Math.sin(a) * 1.2, 4.5 + (k % 3) * 1.4], 1.6, 1.4, 1.5, k % 2 ? [62, 104, 66] : [52, 90, 58]) }
  return M }
// the table in two: its far legs (back), and its top with its near legs and what lies flat on it (front)
function meetingTable(front) { const M = T3(), wood = [150, 116, 84], legC = [80, 70, 60], [x0, n0, x1, n1] = MEET_T, leg = (x, n) => t3box(M, x - .4, n - .4, 0, x + .4, n + .4, MEET_TOP - .6, legC);
  if (!front) { leg(x0 + .6, n1 - .6); leg(x1 - .6, n1 - .6); return M }
  t3box(M, x0, n0, MEET_TOP - .6, x1, n1, MEET_TOP, wood, { tex: (x, n, z, c) => (Math.floor(x * .8) % 7 === 0 ? cmul(c, .94) : c) }); leg(x0 + .6, n0 + .6); leg(x1 - .6, n0 + .6);
  for (const x of [-5, 7]) t3box(M, x - 1.4, n1 - 3.2, MEET_TOP, x + 1.4, n1 - 1, MEET_TOP + .2, [236, 236, 230]);
  for (const x of [0, 11]) t3box(M, x - 1.4, n0 + 1, MEET_TOP, x + 1.4, n0 + 3.2, MEET_TOP + .2, [236, 236, 230]);
  t3box(M, x1 - 3.2, 11.4, MEET_TOP, x1 - .8, 13.8, MEET_TOP + .2, [236, 236, 230]); return M }
// what stands up on it: the glasses of water, the jug, the projector turned to the screen
function meetingThings() { const M = T3();
  for (const [x, n] of [[-3, 13.6], [9, 13.6], [2, 11.2], [13, 11.2]]) t3cyl(M, x, n, .45, MEET_TOP, MEET_TOP + 1.4, [180, 210, 230], { topCol: [210, 230, 240] });
  t3cyl(M, 4.6, 12.6, .8, MEET_TOP, MEET_TOP + 2.4, [190, 214, 230], { topCol: [214, 230, 240] });
  t3box(M, -8.6, 11.4, MEET_TOP, -6.2, 13.6, MEET_TOP + 1.2, [214, 214, 218], { tex: (x, n, z, c) => (x < -8.5 && Math.hypot(n - 12.5, z - MEET_TOP - .6) < .4 ? [60, 70, 90] : c) }); return M }
// a part of a model: what is below the cut (lo) or at it and above
function t3part(M, cut, lo) { const k = z => (lo ? z < cut : z >= cut); M.faces = M.faces.filter(f => k(f.c[2])); M.lines = M.lines.filter(l => k((l.a[2] + l.b[2]) / 2)); M.dots = M.dots.filter(d => k(d[0][2])); return M }
// someone at the table: frames by name (as cardSitter), whole or cut at the table's top (part: 'lo', 'hi'), drawn in the order n
function meetSeat(look, x, n, dir, poses, pick, part, order) { const names = Object.keys(poses);
  return { n: order, frames: names.length, at: (T, u) => ({ f: Math.max(0, names.indexOf(pick(MT(T), u))) }), make: f => { const M = cardSeat(look, x, n, dir, poses[names[f]]); return part ? t3part(M, MEET_TOP, part === 'lo') : M } } }
// the chart on the screen, as seen on the left wall from here (askew: the near shot shows it), the window's rain, the clock
function meetingUnder(g, O, T) { const P = (n, z) => cardP(O, MEET_WALL, n, z, MEET_S), poly = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath() }, [s0, s1, z0, z1] = MEET_SCR;
  g.fillStyle = '#466ea8'; poly([P(s0, z1), P(s1, z1), P(s1, z1 - 1.4), P(s0, z1 - 1.4)]); g.fill();
  [8, 7.2, 6, 4.6, 3.2].forEach((hh, i) => { const n = s0 + 1.6 + i * 2.8; g.fillStyle = i > 2 ? '#c85a4a' : '#5a8ac8'; poly([P(n, z0 + 1), P(n + 1.8, z0 + 1), P(n + 1.8, z0 + 1 + hh), P(n, z0 + 1 + hh)]); g.fill() });
  const Q = (x, z) => cardP(O, x, 30, z, MEET_S), [w0, w1, v0, v1] = MEET_WIN, a = Q(w0, v1), b = Q(w1, v0); g.save(); g.beginPath(); g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.clip(); g.fillStyle = 'rgba(214,226,240,.55)';
  for (let k = 0; k < 14; k++) { const x = a[0] + h2(k, 3, 5) * (b[0] - a[0]), y = a[1] + ((h2(k, 4, 5) * 60 + T * 70) % (b[1] - a[1] + 6)) - 3; g.fillRect(Math.round(x), Math.round(y), 1, 2) } g.restore();
  { const [cx, cy] = Q(4, 18), r = 4.6, h = 12 + 4 / 60 + T / 14 * 4 / 60; g.fillStyle = '#f2f0ea'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.strokeStyle = '#3a3c42'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = '#24262c'; for (const [a, l] of [[(h % 12) / 12 * TAU, r * .55], [(h % 1) * TAU, r * .85]]) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); g.stroke() } } }
// the projector's beam over the table to the screen
function meetingBeam(g, O) { const [s0, s1, z0, z1] = MEET_SCR, P = (n, z) => cardP(O, MEET_WALL, n, z, MEET_S), a = cardP(O, -8.6, 12.5, MEET_TOP + .6, MEET_S);
  g.fillStyle = 'rgba(236,240,255,.07)'; g.beginPath(); [a, P(s0, z1), P(s1, z1), P(s1, z0), P(s0, z0)].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill() }
const MEET_SAY = [['ИТАК, КОЛЛЕГИ.', .5, 2.3], ['СМОТРИМ НА ГРАФИК.', 2.6, 4.7], ['ОТЧЕТ С ТЕБЯ.', 10.2, 12.4]];
const MEET_BOSS = cardActor(OFFICE_BOSS, [[0, ...MEET_AT, 2]], { clock: T => MT(T), sortN: 12, poses: [['talk', { handR: 'out' }, 2], ['chart', { handR: 'point' }, 7], ['you', { handR: 'point' }, 2]],
  pose: T => { const t = MT(T); return t > 2.6 && t < 6 ? 'chart' : t > 10.2 && t < 12.4 ? 'you' : t > .5 && t < 2.3 ? 'talk' : null } });
const MS = (type, lean, bow, extra) => atDesk(type, lean, bow, Object.assign({}, extra, { chair: Object.assign({ desk: MEET_TOP }, extra && extra.chair) }));
const SCREEN_ON = t => t > 2.8 && t < 9.9; // (when they all look at the screen)
// the far side (facing us): Lena writing it down, Oleg yawning, then his arms folded; the near side (their backs): the young one nodding
// off, the girl
const MEET_FARS = [[OF_LENA, -5, { a: MS(0, .55, .45), b: MS(1, .55, .45), scr: MS(0, .35, 0, { look: -.9 }) }, t => (SCREEN_ON(t) && !(t > 7 && t < 9) ? 'scr' : Math.floor(t * 2.5) % 2 ? 'a' : 'b')],
  [OF_OLEG, 7, { idle: MS(0, .4, .1), scr: MS(0, .35, 0, { look: -.9 }), yawn: MS(0, .2, -.15, { handR: 'mouth', look: -.5 }), arms: MS(0, .3, 0, { handR: 'hug', handL: 'hug', look: -.5 }) }, t => (t > 5.4 && t < 7 ? 'yawn' : t > 8 ? 'arms' : SCREEN_ON(t) ? 'scr' : 'idle')]];
const MEET_NEARS = [[OF_GUY, 0, { b0: MS(0, .4, .1, { look: .9 }), b1: MS(0, .45, .35, { look: .6 }), b2: MS(0, .5, .6, { look: .3 }), b3: MS(0, .55, .85) }, t => (t > 9.8 ? 'b0' : t > 8.2 ? 'b3' : t > 6.2 ? 'b2' : t > 3.8 ? 'b1' : 'b0')],
  [OF_GIRL, 11, { l: MS(0, .4, 0, { look: .9 }), w: MS(1, .5, .4) }, t => (t > 7.5 && t < 9 ? 'w' : 'l')]];
const MEET_UNITS = [...MEET_FARS.map(([L, x, p, k]) => meetSeat(L, x, MEET_FAR, 4, p, k, 'lo', 40)), { n: 35, frames: 1, make: () => meetingTable(false) },
  meetSeat(heroIn('office'), ...MEET_HERO, 6, { d0: MS(0, .5, .55), d1: MS(1, .5, .55), scr: MS(0, .35, 0, { look: .2 }), up: MS(0, .3, -.05, { look: .3 }), nod: MS(0, .35, .3, { look: .3 }) },
    t => (t > 12.6 && t < 13.3 ? 'nod' : t > 10 ? 'up' : SCREEN_ON(t) ? 'scr' : Math.floor(t * 1.6) % 2 ? 'd0' : 'd1'), 'lo', 32), // (doodling, until it is said to them)
  { n: 30, frames: 1, make: () => meetingTable(true) }, ...MEET_FARS.map(([L, x, p, k]) => meetSeat(L, x, MEET_FAR, 4, p, k, 'hi', 20)),
  { n: 15, frames: 1, make: meetingThings }, MEET_BOSS,
  meetSeat(heroIn('office'), ...MEET_HERO, 6, { d0: MS(0, .5, .55), d1: MS(1, .5, .55), scr: MS(0, .35, 0, { look: .2 }), up: MS(0, .3, -.05, { look: .3 }), nod: MS(0, .35, .3, { look: .3 }) },
    t => (t > 12.6 && t < 13.3 ? 'nod' : t > 10 ? 'up' : SCREEN_ON(t) ? 'scr' : Math.floor(t * 1.6) % 2 ? 'd0' : 'd1'), 'hi', 8),
  ...MEET_NEARS.map(([L, x, p, k]) => meetSeat(L, x, MEET_NEAR, 0, p, k, null, 3))];
// the room, from its moment t0 of the meeting on: its words, the projector's beam while the screen is on
const meetRoom = (t0, dur, o = {}) => Object.assign({ t0, O: MEET_O, S: MEET_S, dur, auto: 1, reuse: 'meeting', beats: [.03], bed: [['hum', .2, 400], ['rain_light', .08, 700]],
  bg: meetingSet, under(g, T) { meetingUnder(g, this.O, MT(T)) }, units: MEET_UNITS,
  over(g, T) { const t = MT(T), P = (x, n, z) => cardP(this.O, x, n, z, MEET_S); meetingBeam(g, this.O); cardShade(g, 'rgba(70,84,110,.12)');
    for (const [s, a, b] of MEET_SAY) saidBy(g, P, s, ...MEET_AT, 18.8, t, a, b); saidBy(g, P, 'ХОРОШО.', ...MEET_HERO, 13.5, t, 12.7, 14) }, lines: h => [''] }, o);
const SHOT_MEETING = meetRoom(0, 5.2, { cross: 1, lines: () => [] });
// ---- the screen, near, over their heads: the bars going down month by month, the red line falling after them, the boss's red dot ----
const CHART_SAY = [['ВЫРУЧКА ПАДАЕТ.', .4, 2.4], ['ТРЕТИЙ МЕСЯЦ ПОДРЯД.', 2.6, 4.4], ['НАДО УСКОРИТЬСЯ.', 4.6, 6.3]], CHART_BARS = [8.4, 7.6, 6.4, 5, 3.4], CHART_MONTHS = ['ИЮН', 'ИЮЛ', 'АВГ', 'СЕН', 'ОКТ'];
function chartNear(g, T) { const X0 = 40, Y0 = 22, W = 176, H = 104, bx = k => X0 + 22 + k * 30, base = Y0 + H - 16, unit = 8.4;
  g.fillStyle = '#1e2028'; g.fillRect(0, 0, CARD.W, CARD.H); // (the room dark round the screen)
  { const gr = g.createRadialGradient(CARD.W / 2, Y0 + H / 2, 10, CARD.W / 2, Y0 + H / 2, 150); gr.addColorStop(0, 'rgba(236,240,255,.12)'); gr.addColorStop(1, 'rgba(236,240,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, CARD.W, CARD.H) }
  g.fillStyle = '#46484e'; g.fillRect(X0 - 6, Y0 - 9, W + 12, 5); g.fillStyle = '#d6d6d2'; g.fillRect(X0 - 3, Y0 - 3, W + 6, H + 6); g.fillStyle = '#eef0f2'; g.fillRect(X0, Y0, W, H); // (the roller, the screen)
  g.fillStyle = '#466ea8'; g.fillRect(X0, Y0, W, 11); cardText(g, 'ВЫРУЧКА, МЛН', X0 + 5, Y0 + 3, '#ffffff');
  g.fillStyle = '#a8acb4'; g.fillRect(X0 + 12, base, W - 22, 1); g.fillRect(X0 + 12, Y0 + 18, 1, base - Y0 - 18); for (let k = 1; k <= 4; k++) { g.fillStyle = '#dcdee2'; g.fillRect(X0 + 13, base - k * 18, W - 23, 1) }
  CHART_BARS.forEach((h, k) => { const grow = clamp((T - .1 - k * .25) / .5, 0, 1), hh = Math.round(h * unit * grow); g.fillStyle = k > 2 ? '#c85a4a' : '#5a8ac8'; g.fillRect(bx(k), base - hh, 18, hh); g.fillStyle = k > 2 ? '#e07a6a' : '#7aa6dc'; g.fillRect(bx(k), base - hh, 18, Math.min(2, hh));
    cardTextC(g, CHART_MONTHS[k], bx(k) + 9, base + 4, '#6a6e78') });
  const k = clamp((T - 1.6) / 1.4, 0, 1), pts = CHART_BARS.map((h, i) => [bx(i) + 9, base - h * unit - 5]), n = k * (pts.length - 1); g.strokeStyle = '#d03a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i <= Math.ceil(n) && i < pts.length; i++) { const f = Math.min(1, n - (i - 1)), [ax, ay] = pts[i - 1], [cx, cy] = pts[i]; g.lineTo(ax + (cx - ax) * f, ay + (cy - ay) * f) } g.stroke(); g.lineWidth = 1;
  if (k >= 1) { const [ex, ey] = pts[pts.length - 1]; g.fillStyle = '#d03a2a'; g.beginPath(); g.moveTo(ex - 4, ey - 2); g.lineTo(ex + 4, ey - 2); g.lineTo(ex, ey + 5); g.fill() } // (its arrow down)
  { const d = T < 2.6 ? 4 - Math.min(1, T / 2.4) * 4 : T < 4.4 ? 2 + (T - 2.6) / 1.8 * 2 : 4, i = Math.min(4, Math.floor(d)), f = d - i, [ax, ay] = pts[i], [cx, cy] = pts[Math.min(4, i + 1)], jx = Math.sin(T * 9) * .8, jy = Math.cos(T * 7) * .8; // (the dot, a little unsteady)
    if (T > .3) { cardDisc(g, ax + (cx - ax) * f + jx, ay + (cy - ay) * f - 6 + jy, 2, '#ff3a2a'); cardGlow(g, ax + (cx - ax) * f + jx, ay + (cy - ay) * f - 6 + jy, 6, '255,60,40', .5) } }
  // before it, against its light: the heads of the ones looking at it (the hair, the shoulders)
  for (const [x, w, col, tail, dy] of [[14, 44, '#2a2018', 0, 6], [92, 50, '#1a1614', 0, 0], [178, 46, '#3a2014', 1, 4], [250, 42, '#241a14', 0, 8]]) { const y = CARD.H - 26 + dy;
    g.fillStyle = '#121318'; g.beginPath(); g.ellipse(x, CARD.H + 10, w * 1.1, 30, 0, Math.PI, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.ellipse(x, y, w * .36, w * .44, 0, 0, TAU); g.fill();
    if (tail) { g.fillRect(Math.round(x + w * .14), y + 6, 7, 26) } g.strokeStyle = 'rgba(236,240,255,.28)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, w * .36 - 1, w * .44 - 1, 0, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); g.lineWidth = 1 } // (the screen's light on the hair's edge)
  for (const [s, a, b] of CHART_SAY) cardSay(g, s, 206, 20, Math.min((T - a) / .15, (b - T) / .15)) }
const SHOT_CHART = { O: [128, 150], S: 4, dur: 6.6, auto: 1, cut: 1, hold: .05, beats: [0], bed: [['hum', .2, 400]], bg: () => T3(), units: [], over(g, T) { chartNear(g, T) }, lines: h => [''] };
const SHOT_MEETING2 = meetRoom(9.6, 4.8, { cut: 1 });

// ---- 4. at the water cooler: the corner by the kitchen counter ----
const COOL_O = [104, 192], COOL_S = 4;
function coolerSet() { const M = T3(), wall = [182, 178, 168], side = [164, 160, 152], floor = [150, 146, 138], cab = [196, 190, 176], dark = [40, 40, 44];
  t3face(M, [[-26, -10, 0], [46, -10, 0], [46, 26, 0], [-26, 26, 0]], floor, [0, 8, -5], { tex: (x, n, z, c) => (((x % 6) + 6) % 6 < .25 || ((n % 6) + 6) % 6 < .25 ? cmul(c, .88) : c) });
  t3face(M, [[-26, 26, 0], [46, 26, 0], [46, 26, 24], [-26, 26, 24]], wall, [0, 36, 12], { tex: (x, n, z, c) => { if (z < .8) return [100, 96, 90];
    if (x > 27 && x < 43 && z > 8 && z < 21) return x < 27.7 || x > 42.3 || z < 8.7 || z > 20.3 || Math.abs(x - 35) < .25 ? [214, 214, 210] : [150, 162, 176];
    if (x > -24 && x < -12 && z > 14 && z < 21.5) return x < -23.6 || x > -12.4 || z < 14.4 || z > 21.1 ? [60, 90, 150] : [236, 238, 240]; return c } }); // (a window; the poster)
  t3face(M, [[-26, -10, 0], [-26, 26, 0], [-26, 26, 24], [-26, -10, 24]], side, [-36, 8, 12], { tex: (x, n, z, c) => (z < .8 ? [92, 88, 82] : c) });
  t3box(M, -24, 20.5, 0, -20, 24.5, 9, [214, 214, 212]); t3cyl(M, -22, 22.5, 1.6, 9, 13, [150, 196, 230], { topCol: [120, 170, 214] }); // (the water cooler)
  t3box(M, -10, 21.5, 0, 14, 26, 9, cab, { tex: (x, n, z, c) => (n < 21.6 && (Math.abs(((x + 10) % 6) - 3) < .12 || z > 8.6) ? cmul(c, .8) : n < 21.6 && Math.abs(((x + 10) % 6) - 5) < .2 && Math.abs(z - 6.5) < .6 ? [150, 150, 150] : c) });
  t3box(M, -10.2, 21.3, 9, 14.2, 26, 9.4, [120, 116, 108]); // (the counter, its top)
  t3box(M, -4, 23, 9.4, 0, 25.8, 14.6, dark, { tex: (x, n, z, c) => (n < 23.05 && x > -3.4 && x < -.6 && z > 12.6 && z < 14 ? [70, 80, 90] : n < 23.05 && Math.abs(x + 2) < .3 && Math.abs(z - 11.6) < .3 ? [220, 60, 50] : c) }); t3box(M, -2.6, 22.4, 11.8, -1.4, 23, 12.6, dark); // (the coffee machine, its spout)
  t3box(M, 4, 22.4, 9.4, 11, 25.8, 13.6, [226, 226, 222], { tex: (x, n, z, c) => (n < 22.45 && x > 4.6 && x < 9 && z > 10 && z < 13 ? [44, 46, 52] : c) }); // (the microwave)
  t3box(M, -10, 24.4, 16.6, 14, 26, 17, [150, 120, 90]); for (let k = 0; k < 6; k++) t3cyl(M, -8 + k * 3.6, 25.2, .55, 17, 18.2, [[200, 70, 60], [236, 236, 230], [70, 120, 180], [236, 200, 90], [236, 236, 230], [90, 150, 100]][k], { topCol: [60, 50, 44] }); // (the shelf, its mugs)
  t3box(M, 16, 20, 0, 23, 26, 19, [232, 232, 228], { tex: (x, n, z, c) => (n < 20.05 && Math.abs(z - 12.4) < .15 ? cmul(c, .8) : n < 20.05 && Math.abs(x - 22) < .2 && z > 8 && z < 11 ? [150, 150, 150] : c) }); // (the fridge)
  return M }
function coolerUnder(g, O, T) { const P = (x, n, z) => cardP(O, x, n, z, COOL_S); { const a = P(27.7, 26, 20.3), b = P(42.3, 26, 8.7); g.save(); g.beginPath(); g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.clip();
    g.fillStyle = 'rgba(214,226,240,.55)'; for (let k = 0; k < 20; k++) { const x = a[0] + h2(k, 3, 5) * (b[0] - a[0]), y = a[1] + ((h2(k, 4, 5) * 80 + T * 90) % (b[1] - a[1] + 8)) - 4; g.fillRect(Math.round(x), Math.round(y), 1, 3) } g.restore() }
  { const [x, y] = P(-18, 26, 20.4); cardText(g, 'МЫ', x - cardTextW('МЫ') / 2, y, '#3a5a9a'); cardText(g, 'КОМАНДА!', x - cardTextW('КОМАНДА!') / 2, y + 9, '#c0453a') } }
// the talk; the hero's answer to «А ты?» as the player chose it: tired, or a laugh that is not one (not the first weekend at work)
const COOL_SAY = [['КАК ВЫХОДНЫЕ?', 'g', .6, 2.6], ['НА ДАЧЕ БЫЛ. ШАШЛЫКИ!', 'o', 2.8, 4.8], ['А МЫ В ГОРЫ ЕЗДИЛИ.', 'g', 5, 6.8], ['ЗДОРОВО.', 'o', 6.9, 8], ['А ТЫ?', 'g', 8.4, 10.05]],
  COOL_ANS = { work: [['...ВСЕ ВЫХОДНЫЕ НА РАБОТЕ.', 'h', 10, 12], ['ЭХ.', 'o', 12.2, 13.4]], laugh: [['ХА... ХА-ХА. ВЫХОДНЫЕ. ХА.', 'h', 10, 12.2], ['...ТЫ ЧЕГО?', 'g', 12.4, 13.6], ['ОПЯТЬ ВСЕ ВЫХОДНЫЕ НА РАБОТЕ?', 'o', 13.8, 15.2]] };
const COOL_HERO = [cardActor(heroIn('office'), [[2.4, 48, 7, 6], [6.6, 2, 18.6, 0], [6.9, 2, 18.6, 0]], { clock: SEC, enter: 1, exit: 1, fadeOut: 0, base: { handR: 'carry', holdR: 'mug' } }),
  cardActor(heroIn('office'), [[6.9, 2, 18.6, 0], [9.8, 2, 18.6, 0], [10, 2, 18.6, 6], [12.2, 2, 18.6, 6]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, fadeOut: 0, poses: [['press', { handR: 'out' }, 0]], pose: T => (T < 7.5 ? 'press' : null) }),
  cardActor(heroIn('office'), [[12.2, 2, 18.6, 6], [12.4, 2, 18.6, 4], [16, 48, 5, 2]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, base: { handR: 'carry', holdR: 'mug' } })];
const SHOT_COOLER = {
  O: COOL_O, S: COOL_S, dur: 15.5, auto: 1, live: 1, cross: 1, beats: [.03], bed: [['hum', .3, 500], ['rain_light', .1, 700]],
  acts: [{ at: 9.9, kind: 'choice', key: 'cooler', wait: 10, opts: [['…Все выходные на работе.', 'work'], ['Ха… ха-ха. Выходные. Ха.', 'laugh']] }], cues: [[7.4, 'hum']],
  bg: coolerSet,
  under(g, T) { coolerUnder(g, this.O, T) },
  units: [...COOL_HERO, { n: 23, frames: 1, at: T => (T > 6.9 && T < 12.2 ? {} : null), make: () => { const M = T3(); t3cyl(M, -2, 23.2, .55, 9.4, 10.6, [236, 232, 222], { topCol: [90, 60, 40] }); return M } }, // (the mug under the spout)
    cardActor(OF_OLEG, [[0, -19, 12, 2]], { clock: SEC, base: { handR: 'lap', holdR: 'cup' }, poses: [['sip', { handR: 'mouth', holdR: 'cup' }, 2], ['talk', { handR: 'out', holdR: 'cup' }, 2]], pose: T => (T > 3 && T < 4.6 ? 'talk' : T > 9 && T < 10.4 ? 'sip' : null) }),
    cardActor(OF_GIRL, [[0, -10, 12.5, 6], [8.2, -10, 12.5, 6], [8.3, -10, 12.5, 2], [12.3, -10, 12.5, 2], [12.4, -10, 12.5, 6]], { clock: SEC, base: { handR: 'lap', holdR: 'cup' }, poses: [['sip', { handR: 'mouth', holdR: 'cup' }, 6], ['talk', { handR: 'out', holdR: 'cup' }, 6]], pose: T => (T > 1 && T < 2.4 ? 'talk' : T > 5.2 && T < 6.6 ? 'sip' : null) })],
  over(g, T) { const P = (x, n, z) => cardP(this.O, x, n, z, COOL_S); cardShade(g, 'rgba(70,84,110,.1)');
    if (T > 7.4 && T < 10) { const [x0, y0] = P(-2, 22.7, 11.8), [, y1] = P(-2, 23.2, 10.6); g.fillStyle = '#5a3a24'; g.fillRect(Math.round(x0), Math.round(y0), 1, Math.round(y1 - y0)) } // (the coffee running)
    if (T > 8 && T < 12.2) { g.fillStyle = 'rgba(236,236,240,.35)'; for (let k = 0; k < 4; k++) { const ph = (T * .6 + k / 4) % 1, [sx, sy] = P(-2 + Math.sin(ph * 6 + k) * .3, 23.2, 10.8 + ph * 3); g.globalAlpha = 1 - ph; g.fillRect(Math.round(sx), Math.round(sy), 1, 2); g.globalAlpha = 1 } }
    for (const [t, who, a, b] of [...COOL_SAY, ...COOL_ANS[INTRO.mem.cooler || 'work']]) { const [x, n, h] = who === 'g' ? [-10, 12.5, 16.4] : who === 'o' ? [-19, 12, 18] : [2, 18.6, 17]; saidBy(g, P, t, x, n, h, T, a, b) } },
  lines: () => [] };

// ---- 5. evening, nearer the hero's desk: the boss and the red folder ----
const OF5_O = [90, 210];
const OF5_AT = [-12.6, 25]; // (where the boss stands: by the end of the hero's desk, the pile within reach)
const OF5_BOSS = [cardActor(OFFICE_BOSS, [[1.2, -40, 19.4, 2], [3.9, -14.6, 19.4, 2], [5, OF5_AT[0], OF5_AT[1], 2], [5.9, OF5_AT[0], OF5_AT[1], 2]], { clock: SEC, enter: 1, exit: 1, fadeOut: 0, base: { handR: 'carry', holdR: 'folder' },
    poses: [['put', { handR: 'out', holdR: 'folder' }, 2]], pose: T => (T > 5.2 ? 'put' : null) }),
  cardActor(OFFICE_BOSS, [[5.9, OF5_AT[0], OF5_AT[1], 2], [9.4, OF5_AT[0], OF5_AT[1], 2], [10.3, -14.6, 19.4, 6], [12.9, -40, 19.4, 6]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, poses: [['point', { handR: 'point' }, 2]], pose: T => (T > 6.3 && T < 8.4 ? 'point' : null) })];
const SHOT_FOLDER = {
  O: OF5_O, S: 4, dur: 13, auto: 1, live: 1, cross: 1, bed: [['hum', .2, 500], ['rain_light', .12, 800]], cues: [[5.9, 'thud']], beats: [5.8 / 13],
  bg: officeSet,
  under(g, T) { officeUnder(g, this.O, 4, T, .45, 17 + 42 / 60 + T / this.dur * 3 / 60) },
  units: [ofDeskL, ofDeskR, ofPapers(T => (T > 5.9 ? 3 : 2)), ofMugs(() => 3),
    ofHeroDesk(OF_HERO_SIT, T => (T > 4.6 && T < 8.6 ? 'up' : T > 8.6 && T < 9.9 ? 'folder' : T > 10 && T < 11.3 ? 'brow' : 'w' + Math.floor(T * 5) % 4)),
    cardSitter(OF_LENA, -12, 13.6, 4, TYPING(.5, .3), T => typeF(T + .3, 5)), cardSitter(OF_OLEG, 15, 13.6, 4, TYPING(.55, .25), T => typeF(T, 4)), ...OF5_BOSS],
  over(g, T) { const P = (x, n, z) => cardP(this.O, x, n, z, 4); cardShade(g, 'rgba(40,52,84,.2)'); ofGlow(g, P, -12, 12.6); ofGlow(g, P, 15, 12.6); ofGlow(g, P, 2, 29.6, 1.2);
    saidBy(g, P, 'ЭТО К УТРУ.', ...OF5_AT, 18.8, T, 6.1, 8.6) },
  lines: () => [] };

// ---- 6. the night: Лена goes home, the lights go off over the empty desks, the cleaner comes in; the hero is still at it ----
const OF6_LENA = [cardActor(OF_LENA, [[1.4, -12, 16.6, 0], [1.8, -12, 18.2, 6], [3.3, -28.6, 18.2, 6], [3.8, -28.6, 15.6, 6], [5.1, -28.6, 15.6, 6]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, fadeOut: 0, poses: [['take', { handR: 'out' }, 6]], pose: T => (T > 4 ? 'take' : null) }),
  cardActor(OF_LENA_OUT, [[5.1, -28.6, 15.6, 2], [7.4, -28.6, 15.6, 2], [7.6, -28.6, 15.6, 6], [8.1, -29.4, 12.9, 6], [8.7, -29.4, 12.9, 6], [9.2, -29.4, 7.5, 6], [10.3, -40, 7.5, 6]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, clip: ofThrough(OF_O, 3),
    base: { handR: 'carry', holdR: 'bag' }, poses: [['bye', { handL: 'up', handR: 'carry', holdR: 'bag' }, 2], ['switch', { handL: 'out', handR: 'carry', holdR: 'bag' }, 6]], pose: T => (T > 5.4 && T < 7.4 ? 'bye' : T > 8.2 && T < 8.6 ? 'switch' : null) })];
const OF6_DARK = 8.4; // (the lights put out)
const OF6_IN = 14.4, OF6_SAY = [17.9, 20.4], OF6_SIGH = [20.6, 22.6], OF6_MOP = 26; // (alone a while; the cleaner in; her word; the sigh; her mopping)
const OF6_CLEANER = cardActor(OF_CLEANER, [[OF6_IN, -40, 7.5, 2], [OF6_IN + 1.1, -29, 7.5, 2], [OF6_IN + 2.2, -27, 18.2, 0], [OF6_IN + 3.3, -17, 18.2, 2], [21.6, -17, 18.2, 1], [22, -17, 18.2, 6], [23.4, -27, 18.2, 6], [25, -25, 1.5, 3], [28.5, -19, 1.5, 2]], { clock: SEC, enter: 1, fadeIn: 0, clip: ofThrough(OF_O, 3), base: { handR: 'carry', holdR: 'mop' },
  poses: [['m0', { handR: [1.4, -2.4, 9], handL: [.6, -1.6, 11.2], holdR: 'mop' }, 3], ['m1', { handR: [-.8, -2.4, 9], handL: [-1.4, -1.6, 11.2], holdR: 'mop' }, 3]], pose: T => (T > OF6_MOP ? (Math.floor(T * 1.8) % 2 ? 'm0' : 'm1') : null) });
const SHOT_NIGHT = {
  O: OF_O, dur: 29, auto: 1, live: 1, cross: 1, bed: [['hum', .12, 400], ['rain_light', .16, 800]], cues: [[OF6_DARK, 'click'], [8.9, 'door'], [10.6, 'thud'], [OF6_IN - .2, 'door'], [OF6_IN + 1.8, 'thud'], [OF6_SIGH[0], 'exhale']], beats: [.03],
  bg: officeSet,
  under(g, T) { officeUnder(g, this.O, 3, T, 1, 19 + 55 / 60 + T / this.dur * 5 / 60) },
  units: [ofDoor([[8.9, 10.6], [OF6_IN - .2, OF6_IN + 1.8]]), ofRack(T => [T < 4.6, 0, 1]), ofDeskL, ofDeskR, ofPapers(() => 3), ofMugs(() => 3),
    ofHeroDesk(OF_HERO_SIT, T => { const st = stretchAt(T - 24, 2.6); return T > 7.4 && T < 8.5 ? 'wave' : T > 12 && T < 13.4 ? 'eyes' : T > OF6_SAY[0] + .3 && T < OF6_SIGH[0] ? 'up' : T > OF6_SIGH[0] && T < OF6_SIGH[1] ? 'sigh' : st ? 's' + st : 'w' + Math.floor(T * 5) % 4 }),
    cardSitter(OF_LENA, -12, 13.6, 4, Object.assign({ empty: null }, TYPING(.5, .3)), T => (T > 1.4 ? 'empty' : typeF(T, 5))), { n: 13.6, frames: 1, make: () => cardChairAt(15, 13.6, 4) },
    ...OF6_LENA, OF6_CLEANER, { n: 1, frames: 1, at: T => (T > OF6_MOP - .4 ? {} : null), make: () => { const M = T3(); t3cyl(M, -21.5, -1, 1.5, 0, 3, [190, 70, 60], { topCol: [120, 150, 170] }); t3line(M, [-23, -1, 3], [-20, -1, 3.8], [60, 60, 64]); return M } }], // (her bucket)
  over(g, T) { const P = (x, n, z) => cardP(this.O, x, n, z); cardShade(g, 'rgba(30,40,70,.24)');
    const dark = T > OF6_DARK ? 1 : 0, door = (T > 8.9 && T < 10.6) || (T > OF6_IN - .2 && T < OF6_IN + 1.8); // (the lights out over the room: only the hero's screen left, and the corridor's light while the door is open)
    if (dark) cardShade(g, 'rgba(6,8,20,.5)');
    if (T < 1.6) ofGlow(g, P, -12, 12.6); { const [sx, sy] = P(2, 29.6, 11); cardGlow(g, sx, sy, 20 + 10 * dark, '90,120,170', .2 + .2 * dark) }
    if (dark && door) { const [sx, sy] = P(-31, 7.5, 1); cardGlow(g, sx, sy, 26, '255,226,170', .22) }
    { const [x, n] = OF6_LENA[1].where(T); saidBy(g, P, 'ПОКА! НЕ СИДИ ДОЛГО.', x, n, 16.6, T, 5.4, 7.4) } saidBy(g, P, 'ПОКА.', 2, 30.6, 13.5, T, 7.5, 8.5);
    { const [x, n] = OF6_CLEANER.where(T); saidBy(g, P, `О, ${HERO.name.toUpperCase()}, ОПЯТЬ ДОПОЗДНА?`, x, n, 15.8, T, ...OF6_SAY) } saidBy(g, P, 'ЭХ...', 2, 30.6, 13, T, OF6_SIGH[0] + .2, OF6_SIGH[1]) },
  lines: () => [] };
const OFFICE_SHOTS = [SHOT_MORNING, SHOT_REPORT, SHOT_MEETING, SHOT_CHART, SHOT_MEETING2, SHOT_COOLER, SHOT_FOLDER, SHOT_NIGHT];

// the hero at home, sitting on the sofa: eating (the chopsticks up, then down to the box), the phone (two frames), a look at the TV, the
// stretch, the alarm being set (the phone up), asleep
const HOME_SEAT = (lean, bow) => ({ seat: 5.4, lean, bow }), HOME_PHONE = { handR: 'phone', handL: 'phone', holdR: 'phone', lit: 1 };
const HOME_POSES = [{ chair: HOME_SEAT(.3, .25), handL: 'lap', holdL: 'box', handR: 'mouth', holdR: 'sticks' }, { chair: HOME_SEAT(.35, .4), handL: 'lap', holdL: 'box', handR: 'lap', holdR: 'sticks' },
  Object.assign({ chair: HOME_SEAT(.2, .44) }, HOME_PHONE), Object.assign({ chair: HOME_SEAT(.22, .52) }, HOME_PHONE), { chair: HOME_SEAT(.1, 0), look: .8, handR: 'lap', holdR: 'phone', lit: 1 },
  { chair: HOME_SEAT(0, -.25), handR: 'up', handL: 'up' }, { chair: HOME_SEAT(.15, .2), handR: 'face', handL: 'face', holdR: 'phone', lit: 1 }, { chair: HOME_SEAT(-.2, .75), handR: 'lap', holdR: 'phone' }];
const homeFrame = (T, u) => (u < .15 ? Math.floor(T * 1.6) % 2 : (u > .3 && u < .37) || (u > .58 && u < .64) ? 4 : u > .64 && u < .7 ? 5 : u > .71 && u < .88 ? 6 : u > .9 ? 7 : 2 + Math.floor(T * .7) % 2);
// where the phone's light is (it lights the face): in the hands before the chest, held up, in the lap
const homeGlow = f => (f === 6 ? [-22.6, 15, 11] : f === 4 ? [-22.4, 15, 7.6] : f === 2 || f === 3 ? [-22.4, 15, 8.8] : null);
// ---- home: a small flat late in the evening; the hero on the sofa by the side wall with the phone, the TV going on the far wall (a series,
// for the noise), a takeaway on the table, the city and the rain in the window; the clock's evening going by, seven set, the lights out ----
const CARD_HOME = {
  O: [CARD.W / 2 - 4, CARD.H - 4], dur: 11,
  bg() { const M = T3(), wall = [146, 134, 118], side = [130, 120, 106], floor = [116, 90, 66], wood = [120, 90, 64], sofa = [84, 98, 110], dark = [30, 30, 34];
    t3face(M, [[-34, -4, 0], [34, -4, 0], [34, 30, 0], [-34, 30, 0]], floor, [0, 15, -5], { tex: (x, n, z, c) => { const s = Math.floor(n / 3), j = ((x + s * 7) % 16 + 16) % 16; return ((n % 3) + 3) % 3 < .25 || j < .25 ? cmul(c, .82) : h2(Math.floor(x), s, 13) < .3 ? cmul(c, .95) : c } });
    t3face(M, [[-34, 30, 0], [34, 30, 0], [34, 30, 30], [-34, 30, 30]], wall, [0, 40, 15], { tex: (x, n, z, c) => { if (z < .9) return [98, 80, 62];
      if (x > 8 && x < 26 && z > 8 && z < 22) return x < 8.8 || x > 25.2 || z < 8.8 || z > 21.2 || Math.abs(x - 17) < .35 ? [214, 210, 200] : [14, 18, 32];
      if (x > -27 && x < -19 && z > 15 && z < 21) return x < -26.4 || x > -19.6 || z < 15.6 || z > 20.4 ? [92, 66, 44] : z < 17 + Math.sin(x * 1.3) * .6 ? [196, 120, 50] : z < 18.6 ? [70, 100, 64] : [150, 176, 196]; // (a picture: a forest in autumn)
      return ((x % 4) + 4) % 4 < .35 ? cmul(c, .95) : c } });
    t3face(M, [[-34, -4, 0], [-34, 30, 0], [-34, 30, 30], [-34, -4, 30]], side, [-44, 15, 15], { tex: (x, n, z, c) => (z < .9 ? [92, 76, 60] : c) });
    // curtains, a shelf of books over the sofa, the rug, the sofa along the side wall, the lamp in the corner, the TV on its stand
    for (const x of [5.6, 25.6]) t3box(M, x, 28.6, 6, x + 2.8, 29.6, 24, [140, 112, 92], { tex: (X, N, Z, c) => (((X * 3) % 2 + 2) % 2 < .6 ? cmul(c, .88) : c) });
    t3box(M, -34, 9, 17, -31.6, 22, 17.6, wood); for (let k = 0; k < 8; k++) { const n0 = 9.4 + k * 1.5; t3box(M, -33.8, n0, 17.6, -32, n0 + 1.2, 19.8 + (k * 7 % 3) * .4, [[150, 60, 50], [60, 90, 120], [200, 180, 120], [70, 110, 80]][k % 4]) }
    t3face(M, [[-21, 7, .06], [-5, 7, .06], [-5, 22, .06], [-21, 22, .06]], [126, 66, 58], [-13, 14, -5], { tex: (x, n, z, c) => (x < -20 || x > -6 || n < 8 || n > 21 ? [196, 170, 120] : (Math.floor(x) + Math.floor(n)) % 4 === 0 ? cmul(c, .85) : c) });
    t3box(M, -32, 6, 0, -22, 24, 4.2, cmul(sofa, .85)); t3box(M, -29.6, 6.4, 4.2, -22.4, 23.6, 5.4, sofa, { tex: (x, n, z, c) => (Math.abs(n - 15) < .15 ? cmul(c, .8) : c) }); t3box(M, -32.4, 5.6, 4.2, -29.4, 24.4, 12, sofa);
    for (const n of [4, 24.2]) t3box(M, -32.4, n, 0, -21.6, n + 2.2, 7.6, sofa);
    t3cyl(M, -29, 27.6, 1.6, 0, .5, dark); t3cyl(M, -29, 27.6, .3, .5, 16, dark); t3cyl(M, -29, 27.6, 2.4, 15.5, 19, [230, 214, 172], { topCol: [244, 232, 200] });
    t3box(M, -18, 26.4, 0, 2, 30, 5, wood, { tex: (x, n, z, c) => (Math.abs(x + 8) < .15 || Math.abs(z - 2.5) < .15 ? cmul(c, .78) : c) }); t3box(M, -9, 28.4, 5, -7, 29, 6.2, dark);
    t3box(M, -15, 28.2, 6.2, -1, 29.2, 14.6, dark, { tex: (x, n, z, c) => (n < 28.3 && x > -14.4 && x < -1.6 && z > 6.8 && z < 14 ? [26, 34, 56] : c) });
    // the bedside table with the alarm clock, by the sofa's end; a plant
    t3box(M, -33, 0, 0, -26.4, 3.4, 6.4, wood); t3box(M, -32.6, 1.2, 6.4, -26.6, 2.8, 8.8, [36, 36, 40]);
    t3cyl(M, 29, 26, 1.8, 0, 3.6, [150, 90, 60], { topCol: [70, 50, 36] }); for (let k = 0; k < 8; k++) { const a = k * 2.3; t3ball(M, [29 + Math.cos(a) * 2, 26 + Math.sin(a) * 1.7, 4 + (k % 3) * 1.1], 1.7, 1.4, 1.2, k % 3 === 1 ? [150, 118, 62] : k % 2 ? [92, 110, 64] : [80, 98, 58]) } // (dry: nobody waters it)
    // the boxes of the takeaways before, by the sofa; a drying rack with the week's shirts
    for (let k = 0; k < 3; k++) t3box(M, -20.4 + k * .3, 22.6 - k * .2, k * .62, -15.4 + k * .3, 27 - k * .2, k * .62 + .6, [196, 160, 110], { tex: (x, n, z, c) => (z > k * .62 + .55 && Math.abs(x + 17.9 - k * .3) < .8 && Math.abs(n - 24.8) < .6 ? [190, 60, 46] : c) });
    for (const x of [8, 21]) { t3line(M, [x, 11.5, 0], [x, 14, 9], [170, 172, 176]); t3line(M, [x, 16.5, 0], [x, 14, 9], [170, 172, 176]) } t3line(M, [8, 14, 9], [21, 14, 9], [170, 172, 176]); t3line(M, [8, 13, 6], [21, 13, 6], [170, 172, 176]);
    for (const [x, c] of [[9, [236, 238, 240]], [12.6, [196, 214, 232]], [16.2, [232, 232, 226]]]) t3box(M, x, 13.9, 3.4, x + 3.2, 14.1, 9, c, { tex: (X, N, Z, cc) => (Z > 8.5 && Math.abs(X - x - 1.6) < .6 ? cmul(cc, .86) : cc) });
    return M },
  units: [
    // the hero: supper out of the box with chopsticks; then the phone in both hands, now and then a look up at the TV; a yawn and a stretch;
    // the alarm set; asleep where they sit when the lights are out
    { n: 15, frames: HOME_POSES.length, at: (T, u) => ({ f: homeFrame(T, u) }), make: f => t3shift(cardPerson(heroIn('home'), HOME_POSES[f], 2), -25, 15, 0) },
    // the coat stand by the door with what they go out in: Рома's jacket, Даша's coat and her scarf
    { n: 4, frames: 1, make: () => { const M = T3(), L = heroIn('look')(), dark = [40, 40, 44], coat = L.topKind === 'coat';
        t3cyl(M, 30, 4, 1.7, 0, .5, dark); t3cyl(M, 30, 4, .3, .5, 21, dark); for (const a of [0, 1.6, 3.2, 4.8]) t3line(M, [30, 4, 20], [30 + Math.cos(a) * 1.6, 4 + Math.sin(a) * 1.2, 21], dark);
        const z0 = coat ? 7 : 11; t3torso(M, z0, 19.6, 1.9, .7, 2.1, .6, L.top, { tex: (x, n, z, c) => (n < 1 - .4 && Math.abs(x + (coat ? .3 : 0)) < .09 ? cmul(c, .66) : coat && Math.abs(z - 13.6) < .3 ? cmul(c, .76) : c) }); // (its body; a coat's belt)
        for (const s of [-1, 1]) t3limb(M, [s * 2.1, 1, 19], [s * 2.3, 1.2, z0 + 2.6], .55, .5, cmul(L.top, .94));
        if (L.scarf) { t3limb(M, [-.6, .2, 20], [-.7, -.1, 12.4], .45, .4, L.scarf[0]); t3limb(M, [.6, .2, 20], [.8, -.2, 14], .45, .4, L.scarf[1]) }
        return t3shift(M, 30, 3, 0) } },
    { n: 10, frames: 1, make: () => { const M = T3(), w = [120, 90, 64]; t3box(M, -18, 9, 3.6, -9, 20, 4.3, w); for (const [x, n] of [[-17.4, 9.6], [-9.6, 9.6], [-17.4, 19.4], [-9.6, 19.4]]) t3box(M, x - .3, n - .3, 0, x + .3, n + .3, 3.6, cmul(w, .8));
        t3box(M, -16, 12, 4.3, -12.4, 15, 6.6, [234, 230, 222], { tex: (x, n, z, c) => (z > 6.3 ? [214, 206, 190] : Math.abs(z - 5.2) < .5 && n < 12.2 ? [196, 64, 50] : c) }); // (the box from the takeaway)
        t3line(M, [-13.4, 12.4, 6.7], [-10, 13.6, 7.6], [196, 170, 120]); t3line(M, [-13.1, 12.8, 6.7], [-9.8, 14, 7.4], [196, 170, 120]); // (chopsticks)
        t3cyl(M, -11, 17, .7, 4.3, 6.3, [176, 40, 44], { topCol: [190, 190, 196] }); t3box(M, -15.4, 17.2, 4.3, -13.6, 18, 4.7, [40, 40, 44]); return M } }], // (a can, the remote)
  under(g, T, u) { const O = this.O, P = (x, n, z) => cardP(O, x, n, z), off = u > .86;
    // the city at night in the window, the rain on the glass
    { const a = P(8.8, 30, 21.2), b = P(25.2, 30, 8.8); g.save(); g.beginPath(); g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.clip();
      for (let i = 0; i < 9; i++) { const x = a[0] + i * 7 - 3, h = 8 + h2(i, 1, 21) * 22; g.fillStyle = '#1e2436'; g.fillRect(x, b[1] - h, 6, h);
        for (let j = 0; j < h / 3 - 1; j++) for (let q = 0; q < 2; q++) if (h2(i * 9 + j, q, 23) < .32) { g.fillStyle = 'rgba(250,206,120,.85)'; g.fillRect(x + 1 + q * 3, b[1] - h + 2 + j * 3, 1, 1) } }
      g.fillStyle = 'rgba(190,200,220,.45)'; for (let k = 0; k < 24; k++) { const x = a[0] + h2(k, 3, 25) * (b[0] - a[0]), y = a[1] + ((h2(k, 4, 25) * 40 + T * 60) % (b[1] - a[1] + 4)) - 2; g.fillRect(Math.round(x), Math.round(y), 1, 2) } g.restore() }
    // the series on the TV: a picture changing every second or so
    const sc = Math.floor(T / 1.3), hue = [[90, 130, 190], [190, 140, 90], [80, 150, 110], [170, 90, 100]][sc % 4];
    if (!off) { const a = P(-14.4, 28.2, 14), b = P(-1.6, 28.2, 6.8); g.fillStyle = `rgb(${hue})`; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      g.fillStyle = `rgb(${cmul(hue, .55)})`; g.fillRect(a[0] + (b[0] - a[0]) * h2(sc, 1, 31) * .6, a[1] + (b[1] - a[1]) * .35, (b[0] - a[0]) * .3, (b[1] - a[1]) * .65); g.fillStyle = `rgb(${cmul(hue, 1.35)})`; g.fillRect(a[0], a[1], b[0] - a[0], 2) } },
  over(g, T, u) { const O = this.O, P = (x, n, z) => cardP(O, x, n, z), off = u > .86, dark = u > .95, sc = Math.floor(T / 1.3), hue = [[90, 130, 190], [190, 140, 90], [80, 150, 110], [170, 90, 100]][sc % 4];
    cardShade(g, `rgba(10,12,28,${dark ? .72 : off ? .66 : .5})`);
    if (!off) { const [lx, ly] = P(-29, 27.6, 17); cardGlow(g, lx, ly, 44, '255,190,110', .28); cardGlow(g, lx, ly + 4, 11, '255,214,150', .5);
      const [tx, ty] = P(-8, 28.2, 10.4); cardGlow(g, tx, ty, 58, hue.join(','), .14 + .05 * h2(Math.floor(T * 6), 2, 33)) }
    { const gp = homeGlow(homeFrame(T, u)); if (gp) { const [px, py] = P(...gp); cardGlow(g, px, py, 6, '170,200,255', .45); cardGlow(g, px - 3, py - 14, 11, '150,180,240', .16) } } // (the phone, its light on the face)
    // the clock: the evening going by, then seven o'clock set, blinking
    { const [cx, cy] = P(-32.6, 1.2, 8.8), h = 22 + 47 / 60 + Math.min(1, u / .8) * 1.4, t = u < .8 ? `${Math.floor(h) % 24}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}` : (Math.floor(T * 2.5) % 2 ? '7:00' : '');
      if (t) cardText(g, t, cx + 1, cy + 1, '#ff5a3c') }
    cardPhone(g, Math.min((u - .72) / .02, (.88 - u) / .02), ['БУДИЛЬНИК', '7:00'], { slide: clamp((u - .76) / .05, 0, 1) }) },
  beats: [0, .73], lines: h => ['Вечером — ужин из коробки, сериал фоном.', 'Будильник на семь. Завтра всё сначала.'] };

// ---- the street: a bus stop on the near pavement, the road, a block of flats over the way; a bus coming along from the west, stopping
// (its doors toward us), going on east ----
const STREET_O = [CARD.W / 2 - 6, CARD.H - 2];
// the puddles of a wet evening: [x, n, half-length, half-width] on the pavement and the road
const STREET_PUDDLES = [[-4, 7, 7, 2.2], [36, 2, 5, 1.6], [-50, 11, 6, 2], [8, 21, 9, 2.4], [-30, 26, 8, 2], [44, 38, 7, 2.2], [-6, 41, 10, 2.4]];
const inPuddle = (x, n) => STREET_PUDDLES.some(([px, pn, a, b]) => ((x - px) / a) ** 2 + ((n - pn) / b) ** 2 < 1 - .25 * Math.sin(x * 1.3 + n));
function cardStreet(eve, wet) { const M = T3(), pave = [128, 124, 118], road = [74, 76, 82], kerb = [158, 156, 150], fac = [172, 156, 134], glass = [58, 70, 88], lit = [238, 204, 128];
  const tiles = (x, n, z, c) => (wet && inPuddle(x, n) ? [70, 78, 96] : ((x % 6) + 6) % 6 < .35 || ((n % 6) + 6) % 6 < .35 ? cmul(c, .86) : h2(Math.floor(x), Math.floor(n), 5) < .05 ? cmul(c, .93) : c);
  t3face(M, [[-90, -14, 0], [100, -14, 0], [100, 16, 0], [-90, 16, 0]], pave, [0, 0, -5], { tex: tiles }); t3box(M, -90, 16, 0, 100, 17, 1.2, kerb);
  t3face(M, [[-90, 17, 0], [100, 17, 0], [100, 47, 0], [-90, 47, 0]], road, [0, 32, -5], { tex: (x, n, z, c) => (wet && inPuddle(x, n) ? [54, 60, 78] : Math.abs(n - 32) < .3 && ((x % 10) + 10) % 10 < 6 ? [204, 200, 186] : h2(Math.floor(x * .6), Math.floor(n * .6), 6) < .05 ? cmul(c, .86) : c) });
  t3box(M, -90, 47, 0, 100, 48, 1.2, kerb); t3face(M, [[-90, 48, 1.2], [100, 48, 1.2], [100, 58, 1.2], [-90, 58, 1.2]], pave, [0, 53, -5], { tex: tiles });
  // the block over the way: shops below and their green sign, flats above (in the evening some of them lit)
  t3face(M, [[-90, 58, 0], [100, 58, 0], [100, 58, 50], [-90, 58, 50]], fac, [0, 70, 25], { tex: (x, n, z, c) => { const X = x + 90; if (z < 1.6) return cmul(c, .7);
    if (z < 12) { const s = X % 30; if (s > 4 && s < 26 && z > 2.4 && z < 11) return s < 4.6 || s > 25.4 || z < 3 || z > 10.4 || Math.abs(s - 15) < .3 ? [70, 74, 80] : eve ? [232, 214, 160] : glass; return c }
    if (z < 15) return [64, 96, 76];
    const i = Math.floor(X / 11), j = Math.floor((z - 15) / 10), wx = X % 11, wz = (z - 15) % 10;
    if (wx > 3 && wx < 9 && wz > 3 && wz < 8.6) return wx < 3.5 || wz < 3.5 ? [222, 222, 216] : eve && h2(i, j, 9) < .42 ? (h2(i, j, 8) < .5 ? lit : [250, 226, 170]) : glass;
    return Math.abs(wz - 1.6) < .35 ? cmul(c, .9) : c } });
  t3cyl(M, 44, 52, .5, 1.2, 31, [70, 74, 80]); t3line(M, [44, 52, 31], [44, 47.5, 32], [70, 74, 80]); t3box(M, 42.8, 46, 31, 45.2, 48.4, 32.2, [60, 64, 70]); // (a lamp over there)
  return M }
// the shelter: its two back posts (behind the people), or its front: the near posts, the roof, the bench, the side with an advertisement
function cardShelter(front) { const M = T3(), post = [96, 102, 110], X = -26; // (its middle)
  if (!front) { for (const x of [X - 13, X + 11]) t3cyl(M, x, 13, .45, 0, 23, post); return M }
  for (const x of [X - 13, X + 11]) t3cyl(M, x, 4, .45, 0, 23, post);
  t3box(M, X - 15, 3, 22.8, X + 13, 14.4, 23.8, [104, 112, 122], { tex: (x, n, z, c) => (z < 23.2 ? [78, 84, 92] : c) });
  t3box(M, X - 10, 4.8, 4, X + 6, 6.8, 4.8, [156, 124, 88], { tex: plankX([156, 124, 88], 2) }); for (const x of [X - 9.5, X + 5.5]) t3box(M, x - .3, 5.4, 0, x + .3, 6.2, 4, post);
  t3box(M, X + 11, 4, 3, X + 11.5, 13, 19, [210, 206, 196], { tex: (x, n, z, c) => (x < X + 11.45 || n < 4.6 || n > 12.4 || z < 3.6 || z > 18.4 ? c : z > 13 ? [200, 70, 60] : z > 8 ? [240, 220, 160] : [60, 110, 150]) });
  return M }
const cardStopSign = () => ({ n: 15, frames: 1, make: () => { const M = T3(); t3cyl(M, 36, 15, .3, 0, 20, [110, 112, 116]); t3box(M, 34, 14.7, 16, 38, 15.1, 20, [236, 232, 214], { tex: (x, n, z, c) => (x < 34.35 || x > 37.65 || z < 16.35 || z > 19.65 ? [52, 100, 170] : c) }); return M },
  paint: (g, P) => { const [x, y] = P(36, 14.7, 19.4); cardText(g, 'А', x - 1, y + 1, '#2a4a8a') } });
// the buses: going east (their fronts to +x), their right sides (the doors) toward us; 'city' long, white with a blue band, the 12;
// 'paz' the little country bus, cream and white with a red band, one door, a card in its window: 107 to Студёный ключ. lit: in the evening
const BUS = { city: { L: 110, H: 30, body: [222, 224, 220], up: [222, 224, 220], band: [56, 94, 160], doors: [[46, 53], [-6, 2]] },
  paz: { L: 70, H: 28, body: [222, 196, 124], up: [234, 230, 216], band: [176, 62, 52], doors: [[25, 32]] } };
const BUS_N = 17.6, BUS_K = .8, busL = kind => BUS[kind].L * BUS_K, busDC = kind => (BUS[kind].doors[0][0] + BUS[kind].doors[0][1]) / 2 * BUS_K; // (the buses at .8 of their first size)
function cardBus(kind, lit, open) { const B = BUS[kind], M = T3(), L = B.L, W = 18, H = B.H, x0 = -L / 2, x1 = L / 2, z0 = 2.6, w0 = 11, w1 = 22, dark = [30, 30, 34], glass = lit ? [226, 210, 150] : [58, 70, 88], door = x => B.doors.find(([a, b]) => x > a && x < b);
  const face = (x, n, z, c, low) => {
    if (x > x1 - .2) { if (z < 4.2) return dark; if (z < 6 && (n < 4.5 || n > W - 4.5) && n > 1.5 && n < W - 1.5) return [244, 238, 206]; if (z > 9.5 && n > 1.2 && n < W - 1.2) return lit ? [120, 112, 90] : [70, 86, 106]; return c } // (the front)
    if (n > .3) return c; const d = door(x);
    if (d && open) return x < d[0] + .4 || x > d[1] - .4 || z > w1 - .8 ? dark : z < 3.4 ? [70, 70, 74] : lit ? [150, 132, 92] : [40, 40, 46]; // (open: the inside, the step)
    if (d) return Math.abs(x - (d[0] + d[1]) / 2) < .3 || x < d[0] + .4 || x > d[1] - .4 ? dark : z > (low ? 5.2 : 0) && z < w1 - .8 ? glass : cmul(B.up, .8);
    if (low) return z < z0 + 1 ? cmul(c, .76) : z > 8 && z < 9.8 ? B.band : c;
    if (z < w0 + .8 || z > w1 - .9) return c; const k = ((x - x0) % 9.5 + 9.5) % 9.5; return k < 1.4 ? cmul(c, .9) : glass };
  t3box(M, x0, 0, z0, x1, W, w0, B.body, { tex: (x, n, z, c) => face(x, n, z, c, 1) }); t3box(M, x0, 0, w0, x1, W, w1, B.up, { tex: (x, n, z, c) => face(x, n, z, c, 0) });
  t3box(M, x0 + .5, .5, w1, x1 - .5, W - .5, H, B.up, { tex: (x, n, z, c) => (z > H - .2 ? cmul(c, .92) : c) });
  for (const wx of [x1 - 14, x0 + 15]) { const arch = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; arch.push([wx + Math.cos(a) * 5.8, -.06, z0 + .4 + Math.sin(a) * 4.8]) } t3face(M, arch, [26, 26, 28], null, { both: true, zb: .2 });
    t3ball(M, [wx, .3, 4.4], 4.4, 1.3, 4.4, [34, 34, 38]); t3ball(M, [wx, -.9, 4.4], 1.8, .3, 1.8, [150, 150, 154]) } // (the wheels in their arches)
  t3line(M, [x1 - .4, .2, w1 - 1], [x1 + 1.6, -2, w1 - 1.6], dark); t3box(M, x1 + 1.2, -2.8, w1 - 5, x1 + 2, -1.8, w1 - 1.6, dark); // (the mirror)
  if (kind === 'city') t3box(M, x1 - 22, -.08, w1 - 3.4, x1 - 11, .1, w1 - .7, [24, 22, 20]); else t3box(M, x1 - 36, -.08, 14, x1 - 12, .1, 18.6, [236, 232, 220]); // (the route's board, or its card)
  t3scale(M, BUS_K); return M }
function cardBusPaint(g, P, kind) { const x1 = BUS[kind].L / 2, k = BUS_K;
  if (kind === 'city') { const [x, y] = P((x1 - 16.5) * k, -.1, 19.95 * k); cardText(g, '12', x - cardTextW('12') / 2, y - 2, '#ffa63a') }
  else { const [x, y] = P((x1 - 24) * k, -.1, 16.3 * k), t = '107 СТ. КЛЮЧ'; cardText(g, '107', x - cardTextW(t) / 2, y - 2, '#c03a30'); cardText(g, 'СТ. КЛЮЧ', x - cardTextW(t) / 2 + cardTextW('107 '), y - 2, '#2a2a30') } }
// a bus as a unit of a card: it comes in from the west over ua..ub, stands with its middle at xs (its doors open a moment after it
// stops, shut before it goes), goes on east over uc..ud
const cardBusX = (w, xs, ua, ub, uc, ud) => (w < ua || w > ud ? null : w < ub ? xs - 170 * (1 - (w - ua) / (ub - ua)) ** 2 : w > uc ? xs + 210 * ((w - uc) / (ud - uc)) ** 2 : xs);
function cardBusUnit(kind, lit, xs, ua, ub, uc, ud, clock, dc) { return { n: 32, frames: 2, make: f => cardBus(kind, lit, f), paint: (g, P) => cardBusPaint(g, P, kind),
  at: (T, u) => { const w = clock ? clock(T, u) : u, x = cardBusX(w, xs, ua, ub, uc, ud); return x == null ? null : { x, n: BUS_N, f: w > ub + .015 && w < (dc ?? uc - .02) ? 1 : 0 } } } } // (dc: when its doors shut, after the last one in; it stands a moment more, then goes)
// a car going west along the far side (its front to -x): the body, the cabin with its windows, the rear lamps toward us (lit: brighter)
function cardCar(col, lit) { const M = T3(), dark = [28, 28, 32], glass = lit ? [44, 50, 64] : [70, 84, 102];
  t3box(M, -21, 0, 2.2, 21, 14, 7.4, col, { tex: (x, n, z, c) => (x > 20.8 && z > 5 && z < 6.6 && (n < 3.4 || n > 10.6) && n > .8 && n < 13.2 ? (lit ? [255, 70, 56] : [176, 40, 40]) : z < 3.2 ? dark : Math.abs(z - 5.2) < .12 ? cmul(c, .8) : c) });
  t3box(M, -9, .9, 7.4, 12, 13.1, 12.4, col, { tex: (x, n, z, c) => (z > 12.2 ? c : n < 1 && (x > -8 && x < 11 && Math.abs(x - 2) > .5) && z > 8 ? glass : x > 11.8 && n > 1.8 && n < 12.2 && z > 8 ? glass : c) });
  for (const wx of [-13, 13]) { t3ball(M, [wx, .2, 3], 3, 1.1, 3, [30, 30, 34]); t3ball(M, [wx, -.8, 3], 1.3, .25, 1.3, [140, 142, 146]) } return M }
// one going by between moments u0 and u1 of the card (on the clock of the card, or its own)
const cardCarUnit = (col, lit, u0, u1, clock) => ({ n: 39, frames: 1, make: () => cardCar(col, lit), at: (T, u) => { const w = clock ? clock(T, u) : u; if (w < u0 || w > u1) return null; return { x: 130 - (w - u0) / (u1 - u0) * 270, n: 32.6 } } });
// pigeons on the pavement, pecking; flying up and away over the moments a..b (on the card's clock), gone after
function cardPigeons(spots, a, b, clock) { return spots.map(([x, n, s], i) => ({ n, frames: 2, fps: 1.5 + i * .4, make: f => { const M = T3(), gr = [118, 122, 132];
    t3ball(M, [x, n, 1], 1.3, .8, .85, gr); t3ball(M, [x - 1.1 * s, n, f ? .9 : 1.9], .55, .45, .5, cmul(gr, .85), { seg: 6 }); t3box(M, x + .9 * s - (s < 0 ? 1 : 0), n - .3, .8, x + .9 * s + (s > 0 ? 1 : 0), n + .3, 1.2, cmul(gr, .7)); t3line(M, [x, n, 0], [x, n, .4], [190, 90, 80]); return M },
    at: (T, u) => { const w = clock ? clock(T, u) : u; if (w > b) return null; if (w < a) return {}; const k = (w - a) / (b - a); return { x: -s * k * 30, z: k * 26, a: 1 - k } } })) }
const STOP_X = 20, CITY_XS = STOP_X - busDC('city'), PAZ_XS = STOP_X - busDC('paz'); // (where each stands: its front door where the people wait)
// the front doorway of a bus standing at xs as a rectangle on the card: one going in (or coming out) is seen only within it, past the door
const busDoor = (O, S, kind, xs) => { const [d0, d1] = BUS[kind].doors[0].map(v => v * BUS_K), a = cardP(O, xs + d0 + .4, BUS_N, 21.2 * BUS_K, S), b = cardP(O, xs + d1 - .4, BUS_N, 2.6 * BUS_K, S); return [a[0], a[1], b[0] - a[0], b[1] - a[1]] };
// one waiting at the stop who goes to the bus's door at u0..u1 and in (on the card's clock, or its own); o: as for cardActor (their poses)
function cardBoarder(look, at, face, u0, u1, kind, o = {}) { const door = busDoor(STREET_O, 2, kind, kind === 'city' ? CITY_XS : PAZ_XS), keys = o.keys || [[0, at[0], at[1], face]];
  return cardActor(look, [...keys, [u0, at[0], at[1], face], [u1, STOP_X, BUS_N - 1.2, 0], [u1 + .06, STOP_X, BUS_N + 5, 0]], Object.assign({ exit: 1, fadeOut: 0, sortN: at[1], clip: (T, u, x, n) => (n > BUS_N - .4 ? door : null) }, o)) }

// ---- in the bus: the seats along the windows, the country going by in them (the town, its edges, the forest), the people getting off
// one by one; the phone ringing, again, and again ----
const RIDE_O = [CARD.W / 2 - 4, CARD.H - 4], RIDE_ROWS = [-36, -24, -12, 0, 12, 24, 36], RIDE_WIN = [];
for (let k = 0; k < 10; k++) RIDE_WIN.push([-70 + 14 * k + 2, -70 + 14 * k + 14]);
function cardBusInside(night, xa = -70, xb = 70) { const M = T3(), wall = [184, 180, 166], low = [150, 146, 134], seat = [66, 78, 118], floor = [70, 72, 78];
  t3face(M, [[xa, -6, 0], [xb, -6, 0], [xb, 22, 0], [xa, 22, 0]], floor, [0, 9, -5], { tex: (x, n, z, c) => (((n % 1.6) + 1.6) % 1.6 < .3 ? cmul(c, .82) : c) });
  t3face(M, [[xa, 22, 0], [xb, 22, 0], [xb, 22, 36], [xa, 22, 36]], wall, [0, 30, 15], { tex: (x, n, z, c) => { if (z < 8) return z < 1 ? cmul(low, .7) : low;
    if (z < 18.6) { const k = ((x + 70) % 14 + 14) % 14; return k < 2 ? cmul(c, .92) : z < 8.8 || z > 17.8 ? [60, 60, 64] : [20, 24, 32] } return z > 26 ? cmul(c, (night ? .7 : .86) - (z - 26) * .03) : c } });
  const fabric = (x, n, z, c) => { const r = h2(Math.floor(x * 2), Math.floor(z * 2 + n * 2), 61); return r < .05 ? [118, 70, 84] : r < .14 ? cmul(c, .86) : c };
  for (const xr of RIDE_ROWS.filter(x => x > xa && x < xb)) for (const [n0, n1] of [[9.4, 14.9], [15.1, 20.8]]) { t3box(M, xr - 2.4, n0, 4, xr + 2.6, n1, 5.2, seat, { tex: fabric }); t3box(M, xr - 3.4, n0, 4, xr - 2.4, n1, 12.6, seat, { tex: fabric });
    t3box(M, xr - 1.6, n0 + 1, 0, xr + 1.6, n1 - 1, 4, [56, 58, 64]); t3line(M, [xr - 2.9, n0 + 1, 12.9], [xr - 2.9, n1 - 1, 12.9], [200, 170, 70]) }
  t3line(M, [xa, 20.5, 26], [xb, 20.5, 26], [214, 178, 62]); for (let x = -66; x < 70; x += 6) if (x > xa && x < xb) { t3line(M, [x, 20.5, 26], [x, 20.5, 23.8], [70, 70, 74]); t3box(M, x - .5, 20.3, 22.6, x + .5, 20.7, 23.8, [60, 60, 64]) } // (the straps)
  for (const xr of RIDE_ROWS.filter(x => x > xa && x < xb)) t3box(M, xr - 4, 21.2, 29, xr + 4, 21.9, 30.4, night && xr % 24 ? [120, 124, 128] : [236, 240, 236]); // (the lamps under the roof)
  return M }
const RIDE_POLES = { n: 8, frames: 1, make: () => { const M = T3(); for (const xr of RIDE_ROWS) if ((xr / 12) % 2 === 0) t3cyl(M, xr + 4.5, 8.2, .35, 0, 36, [214, 178, 62]); return M } };
// one sitting by row xr (the window's seat or the aisle's), facing the way the bus goes; frames by pose(f)
const cardRider = (look, xr, win, pose, frames = 1, o = {}) => ({ n: win ? 18 : 12.2, frames, fps: o.fps || 1, at: o.at, make: f => t3shift(cardPerson(look, Object.assign({ chair: { seat: 5.2, lean: .2, bow: 0 } }, pose(f)), 2), xr + 1.2, win ? 18 : 12.2, 0) });
// the country in the windows (the bus goes east, so it goes by to the west): stage 0 the town .. 1 the forest; night 0..1; day: a grey dry day
// (stage: the country's kind, a number, or a function of where along the road a thing is (in units of gone): each house or tree keeps
// its kind as it goes by, nothing changes into anything else in sight)
function cardOutside(g, P, T, stage, night, gone = T, k = 1, day = 0) { const rects = RIDE_WIN.map(([a, b]) => { const p = P(a, 22, 17.8), q = P(b, 22, 8.8); return [p[0], p[1], q[0], q[1]] });
  g.save(); g.beginPath(); for (const [x0, y0, x1, y1] of rects) g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
  const X0 = rects[0][0], X1 = rects[rects.length - 1][2], Y0 = rects[0][1], Y1 = rects[0][3], Hh = Y1 - Y0, far = gone * 16 * k, near = gone * 120 * k, Xm = (X0 + X1) / 2,
    stAt = typeof stage === 'function' ? stage : () => stage, st0 = stAt(gone), town = clamp(1.2 - st0 * 2, 0, 1);
  const sk = g.createLinearGradient(0, Y0, 0, Y1); sk.addColorStop(0, day ? '#8c9cb2' : cmixS('#26304a', '#0a0e1c', night)); sk.addColorStop(1, day ? '#c8cac2' : cmixS('#5a5466', '#141a2c', night)); g.fillStyle = sk; g.fillRect(X0, Y0, X1 - X0, Hh);
  if (!day && night > .6) { const mx = X0 + (X1 - X0) * .62 - gone * 1.5 * k, my = Y0 + Hh * .22; cardDisc(g, mx, my, Math.max(2, Math.round(2 * k)), '#d8dccc'); cardGlow(g, mx, my, 10 * k, '200,210,220', .25) } // (the moon, hardly moving)
  for (let c = Math.floor((X0 + far) / 9) - 1; c <= Math.floor((X1 + far) / 9) + 1; c++) { const x = Math.round(c * 9 - far), r = h2(c, 1, 71), sc = stAt((c * 9 - Xm) / (16 * k));
    if (h2(c, 5, 71) < clamp(1.2 - sc * 2, 0, 1)) { const tall = sc < .3 && r < .7, h = Math.round(Hh * (tall ? .5 + r * .45 : .2 + r * .2)); g.fillStyle = day ? '#5e6474' : '#121624'; g.fillRect(x, Y1 - h, 8, h);
      if (!tall) { g.beginPath(); g.moveTo(x - 1, Y1 - h); g.lineTo(x + 4, Y1 - h - 4); g.lineTo(x + 9, Y1 - h); g.fill() }
      for (let j = 0; j < h / 3 - 1; j++) for (let q = 0; q < 2; q++) if (h2(c * 31 + j, q, 73) < (tall ? .3 : .4)) { g.fillStyle = day ? '#8e98a8' : 'rgba(250,206,120,.9)'; g.fillRect(x + 2 + q * 3, Y1 - h + 2 + j * 3, 1, 1) } }
    else { const h = Hh * (.3 + r * .55); g.fillStyle = day ? (r > .5 ? '#2e4636' : '#3a5440') : '#0c1410'; g.beginPath(); g.moveTo(x + 4.5, Y1 - h); g.lineTo(x - 2, Y1); g.lineTo(x + 11, Y1); g.fill() } }
  for (let c = Math.floor((X0 + near) / 80) - 1; c <= Math.floor((X1 + near) / 80) + 1; c++) { const x = Math.round(c * 80 - near); g.fillStyle = day ? '#2a2e34' : '#08090c'; g.fillRect(x, Y0, 2, Hh); if (!day && town > .2) cardGlow(g, x + 1, Y0 + 3, 9, '255,190,110', .5 * town) }
  // the rain on the glass: drops running back along it while the bus goes, standing when it stands
  g.fillStyle = 'rgba(190,206,230,.5)'; for (let i = 0; i < (day ? 0 : 60); i++) { const x = X0 + ((h2(i, 1, 49) * (X1 - X0) - gone * (10 + h2(i, 2, 49) * 14) * k) % (X1 - X0) + (X1 - X0)) % (X1 - X0), y = Y0 + ((h2(i, 3, 49) * Hh + T * (3 + h2(i, 4, 49) * 5) * k) % Hh);
    g.fillRect(Math.round(x), Math.round(y), 1, 1); if (i % 3 === 0) g.fillRect(Math.round(x) + 1, Math.round(y), Math.max(1, Math.round(k)), 1) }
  g.restore() }
// the bus's way over the card: it stops at the people's stops (the moments RIDE_GONE), slowing before and gathering speed after; how far it
// has gone by the moment u (in seconds at full speed), and whether it is standing then
const RIDE_STOP = u => RIDE_GONE.reduce((a, s) => Math.max(a, bump(u, s - .05, s - .02, s + .03, s + .06)), 0);
function rideGone(u, dur) { let d = 0; const n = 120; for (let i = 0; i < n; i++) d += (1 - RIDE_STOP((i + .5) / n * u)) * u / n; return d * dur }
const cmixS = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), c = cmix(p(a), p(b), k); return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` };
const RIDE_GONE = [.12, .22, .34, .46, .58, .7], RIDE_RINGS = [[.26, .38], [.48, .6], [.72, .86]];
const RIDE_FOLK = [[0, -36, 1, -30], [3, -24, 0, -30], [5, -12, 1, -30], [1, 0, 0, 18], [4, 24, 1, 18], [2, 36, 0, 18]]; // (who, the row, by the window, the door they go out by)
const RIDE_DO = [{ bow: .65, look: .7, chair: { lean: 0 } }, { handR: 'phone', handL: 'phone', holdR: 'book', bow: .45 }, { handR: 'phone', handL: 'phone', holdR: 'phone', lit: 1, bow: .45 }, { handR: 'lap', handL: 'lap', holdR: 'bag', look: -.3 },
  { handR: 'phone', handL: 'phone', holdR: 'paper', bow: .3 }, { bow: .5, look: -.3, chair: { lean: .05 } }], RIDE_CARRY = [null, null, null, 'bag', 'papers', null]; // (what each does sitting; what they carry out)
const CARD_RIDE = {
  O: RIDE_O, dur: 11, shake: T => (RIDE_STOP(T / 11) > .3 ? [0, 0] : [0, h2(Math.floor(T * 2.6), 1, 81) < .3 ? 1 : 0]),
  bg: () => cardBusInside(false),
  units: [RIDE_POLES, cardRider(heroIn('look'), 12, true, f => (f ? { chair: { seat: 5.2, lean: .2, bow: .15 }, handR: 'face', handL: 'face', holdR: 'phone', lit: 1 } : { chair: { seat: 5.2, lean: .25, bow: .45 }, handR: 'phone', handL: 'phone', holdR: 'phone', lit: 1 }), 2,
      { at: (T, u) => ({ f: RIDE_RINGS.some(([a, b]) => u > a && u < b) ? 1 : 0 }) }),
    ...RIDE_FOLK.map(([i, xr, win], k) => cardRider(CARD_FOLK[i], xr, win, () => Object.assign({}, RIDE_DO[k], { chair: Object.assign({ seat: 5.2, lean: .2, bow: RIDE_DO[k].bow || 0 }, RIDE_DO[k].chair) }), 1, { at: (T, u) => (u > RIDE_GONE[k] - .015 ? null : {}) })),
    ...RIDE_FOLK.map(([i, xr, win, dx], k) => { const g0 = RIDE_GONE[k] - .015, x0 = xr + 3.4, t1 = g0 + .02 + Math.abs(dx - x0) / 118; return cardActor(CARD_FOLK[i], [[g0, x0, 7, dx > x0 ? 2 : 6], [g0 + .02, x0, 7, dx > x0 ? 2 : 6], [t1, dx, 7, 4], [t1 + .16, dx, -24, 4]],
      { enter: 1, exit: 1, fadeIn: 0, sortN: 2, base: RIDE_CARRY[k] ? { handR: 'carry', holdR: RIDE_CARRY[k] } : null }) })],
  under(g, T, u) { cardOutside(g, (x, n, z) => cardP(this.O, x, n, z), T, u, u * .7, rideGone(u, this.dur)) },
  over(g, T, u) { const P = (x, n, z) => cardP(this.O, x, n, z);
    for (const xr of RIDE_ROWS) { const [x, y] = P(xr, 21, 29); cardGlow(g, x, y, 22, '220,236,255', .16 * (h2(Math.floor(T * 7), xr, 5) < .04 ? .3 : 1)) } // (the lamps under the roof, one of them failing)
    cardShade(g, `rgba(20,26,48,${.12 + u * .2})`);
    const ring = RIDE_RINGS.find(([a, b]) => u > a && u < b), [hx, hy] = P(15.8, 18, ring ? 10.6 : 8.7); cardGlow(g, hx, hy, ring ? 12 : 8, '170,200,255', ring ? .5 + .2 * Math.sin(T * 12) : .4);
    { const [x, y] = P(-6.4, 18, 8.6); if (u < RIDE_GONE[2] - .015) cardGlow(g, x, y, 6, '170,200,255', .35) } // (her phone too)
    if (ring) { const [a, b] = ring, al = Math.min((u - a) / .02, (b - u) / .02), dec = u > b - .035; cardPhone(g, al, ['НАЧАЛЬНИК', dec ? 'ОТКЛОНЕН' : 'ВЫЗОВ'], { ring: 1, decline: dec, T }) } },
  beats: [0, .27], lines: h => ['С каждой остановкой в салоне становилось просторнее. Теперь можно было сесть с той стороны, где солнце.', 'Звонит начальник. Ещё раз. И ещё.'] };

// ---- the phone off: the bus empty, the night, the forest; the missed calls, the question, the screen dark; the phone left on the seat,
// the hero looking out of the window ----
const PHONE_S = 5, PHONE_HAND = [15.4, 18, 7.1], PHONE_SEAT = [12.6, 12.4, 5.25], PHONE_PUT = [.47, .53]; // (a nearer look; where the phone is held, where it is left)
const CARD_PHONE = {
  O: [22, 204], S: PHONE_S, dur: 10, shake: T => [0, h2(Math.floor(T * 2.2), 1, 83) < .3 ? 1 : 0],
  bg: () => cardBusInside(true, -16, 50),
  units: [RIDE_POLES, cardRider(heroIn('look'), 12, true, f => [{ chair: { seat: 5.2, lean: .2, bow: .2 }, handR: 'face', handL: 'face', holdR: 'phone', lit: 1 }, { chair: { seat: 5.2, lean: .2, bow: .25 }, handR: 'face', handL: 'face', holdR: 'phone' },
      { chair: { seat: 5.2, lean: .25, bow: .3 }, handL: 'side', holdL: 'phone', look: -.5 }, { chair: { seat: 5.2, lean: .1, bow: 0 }, look: 1 }, { chair: { seat: 5.2, lean: -.1, bow: .15 }, look: 1.2 }][f], 5,
      { at: (T, u) => ({ f: u < .4 ? 0 : u < PHONE_PUT[0] ? 1 : u < PHONE_PUT[1] ? 2 : u < .78 ? 3 : 4 }) }),
    { n: 12, frames: 1, make: () => { const M = T3(); t3box(M, -.8, -.45, 0, .8, .45, .26, [24, 24, 28], { tex: (x, n, z, c) => (z > .22 && Math.abs(x) < .66 && Math.abs(n) < .34 ? [14, 16, 22] : c) }); return M },
      at: (T, u) => (u < PHONE_PUT[1] ? null : { x: PHONE_SEAT[0], n: PHONE_SEAT[1], z: PHONE_SEAT[2] }) }], // (left on the seat)
  under(g, T, u) { cardOutside(g, (x, n, z) => cardP(this.O, x, n, z, PHONE_S), T, 1, 1, T, 1.6) },
  over(g, T, u) { const P = (x, n, z) => cardP(this.O, x, n, z, PHONE_S);
    for (const xr of RIDE_ROWS) if (xr % 24 === 0) { const [x, y] = P(xr, 21, 29); cardGlow(g, x, y, 40, '220,236,255', .1) } // (only every other lamp at night)
    cardShade(g, 'rgba(14,18,40,.4)');
    { const ph = (T % 4.2) / 4.2; if (ph < .35) { const [wx, wy] = P(36 - ph / .35 * 56, 22, 13); cardGlow(g, wx, wy, 60, '255,200,130', .16 * Math.sin(ph / .35 * Math.PI)) } } // (a village's lamp going by, its light over the hero)
    if (u < .4) { const [hx, hy] = P(15.9, 18, 11.6); cardGlow(g, hx, hy, 16, '170,200,255', .5); cardGlow(g, hx - 4, hy - 16, 26, '150,180,240', .16) }
    const al = Math.min((u - .06) / .03, (.52 - u) / .04);
    cardPhone(g, al, u < .26 ? ['НАЧАЛЬНИК', '12 ВЫЗОВОВ'] : ['ВЫКЛЮЧИТЬ?'], { off: u > .4, slide: u >= .26 ? clamp((u - .3) / .08, 0, 1) : null, T }) },
  beats: [.36, .66], lines: h => [`${h.name} выключает телефон и оставляет его на сиденье.`, 'Между стволами на секунду блеснула вода. Чтобы увидеть её снова, пришлось придвинуться к стеклу.'] };

// ---- the end of the line: a morning in the forest, the bus at the stop; the hero is left there, the bus goes back; over the road the
// gate of the camp, «Студёный ключ»; the hero crosses to it ----
const END_O = [CARD.W / 2 - 6, CARD.H - 2], END_XS = -20;
// the little bus's smoke from behind it, at its tail on the road (drawn under the units: whatever stands nearer is before it)
function busSmoke(g, P, bx, T) { if (bx == null) return; for (let k = 0; k < 7; k++) { const age = (T * .7 + k / 7) % 1, [sx, sy] = P(bx - busL('paz') / 2 - 2 - age * 10, 21, 2 + age * 7); g.globalAlpha = .3 * (1 - age); cardDisc(g, sx, sy, 1 + Math.round(age * 3), '#9a9aa2'); g.globalAlpha = 1 } }
const CARD_END = {
  O: END_O, S: 2, dur: 11,
  bg() { const M = T3(), grass = [104, 110, 62], road = [98, 96, 94], dirt = [138, 110, 80], leaf = (x, n, c) => { const r = h2(Math.floor(x), Math.floor(n), 91); return r < .01 ? [206, 120, 50] : r < .018 ? [222, 176, 70] : r < .024 ? [170, 70, 44] : c };
    t3face(M, [[-90, -14, 0], [100, -14, 0], [100, 18, 0], [-90, 18, 0]], grass, [0, 0, -5], { tex: (x, n, z, c) => leaf(x, n, h2(Math.floor(x), Math.floor(n), 92) < .3 ? cmul(c, .9) : c) });
    t3face(M, [[-90, 18, 0], [100, 18, 0], [100, 44, 0], [-90, 44, 0]], road, [0, 31, -5], { tex: (x, n, z, c) => leaf(x, n, n < 18.8 || n > 43.2 ? cmul(c, .82) : h2(Math.floor(x * .4), Math.floor(n * .4), 93) < .08 ? cmul(c, .9) : c) });
    t3face(M, [[-90, 44, 0], [100, 44, 0], [100, 110, 0], [-90, 110, 0]], [86, 92, 56], [0, 70, -5], { tex: (x, n, z, c) => (Math.abs(x) < 6 + Math.sin(n * .2) * .8 ? (h2(Math.floor(x), Math.floor(n), 94) < .1 ? cmul(dirt, .9) : dirt) : leaf(x, n, c)) });
    // the gate, as the camp's own: log posts, the beam, the name board under it
    for (const x of [-16, 16]) t3post(M, x, 52, 1.3, 27); t3roll(M, -21, 21, 52, 1.2, PX3.log, { z0: 24.4, endCol: PX3.end }); for (const s of [-1, 1]) t3line(M, [s * 16, 52, 18], [s * 11, 52, 24.6], PX3.logD);
    for (const x of [-11, 11]) t3line(M, [x, 51.4, 24.6], [x, 51.4, 21], [60, 60, 64]); t3box(M, -14, 50.8, 15.2, 14, 51.6, 21, PX3.sign, { tex: plankZ(PX3.sign, 2) });
    // the forest: spruces and birches either side of the track, behind the gate and along the far verge
    for (let k = 0; k < 26; k++) { const side = k % 2 ? 1 : -1, x = side * (12 + h2(k, 1, 95) * 60), n = 50 + h2(k, 2, 95) * 40; if (n < 57 && Math.abs(x) < 26) continue; if (h2(k, 3, 95) < .7) cardSpruce(M, x, n, 28 + h2(k, 4, 95) * 18, k); else cardBirch(M, x, n, 22 + h2(k, 4, 95) * 8, k) }
    return M },
  paint(g, P) { const [x, y] = P(0, 50.8, 18.1), t = 'СТУДЕНЫЙ КЛЮЧ'; cardText(g, t, x - cardTextW(t) / 2, y - 2, `rgb(${PX3.ink})`) },
  units: [cardBusUnit('paz', false, END_XS, -1, -.5, .3, .52, null, .21),
    cardActor(heroIn('look'), [[.08, END_XS + busDC('paz'), BUS_N + 5, 4], [.15, END_XS + busDC('paz'), 16.4, 4], [.5, END_XS + busDC('paz'), 16.4, 4], [.56, END_XS + busDC('paz'), 16.4, 0], [.82, 2, 46, 0]], { enter: 1, fadeIn: 0, sortN: 16.4,
      clip: (T, u, x, n) => (u < .16 && n > BUS_N - .4 ? busDoor(END_O, 2, 'paz', END_XS) : null), // (only while stepping down out of the door)
      poses: [...STRETCH_POSES(4), ...LOOK_POSES(4), ['sign', { bow: -.35 }, 0]], pose: (T, u) => (u > .16 && u < .38 ? stretchAt((u - .16) * 11, 2.4) : u > .38 && u < .58 ? lookAt(u, [[.38, 0], [.43, -1], [.46, -1], [.52, 1], [.55, 1], [.58, 0]]) : u > .85 ? 'sign' : null) }),
    { n: 2, frames: 1, make: () => { const M = T3();
        for (const [x, n, c] of [[-58, 4, [170, 70, 44]], [-52, 1, [196, 110, 50]], [-46, 6, [150, 60, 40]], [52, 3, [190, 120, 50]], [58, 7, [160, 70, 44]]]) for (let k = 0; k < 4; k++) t3ball(M, [x + Math.cos(k * 1.7) * 2, n + Math.sin(k * 1.7) * 1.5, 2 + (k % 2) * 1.5], 2.6, 2.2, 2.2, cmul(c, .9 + (k % 3) * .08));
        return M } }], // (the bushes by the road)
  under(g, T, u) { busSmoke(g, (x, n, z) => cardP(this.O, x, n, z, 2), cardBusX(u, END_XS, -1, -.5, .3, .52), T) }, // (its smoke: behind all that stands before the road)
  over(g, T, u) { const P = (x, n, z) => cardP(this.O, x, n, z, 2), bx = cardBusX(u, END_XS, -1, -.5, .3, .52);
    if (bx != null) {
      if (u > .3) { const e = (u - .3) / .22; for (let k = 0; k < 10; k++) { const [sx, sy] = P(bx - busL('paz') / 2 + 6 + h2(k, 1, 98) * 40 - e * 20 * h2(k, 2, 98), 18 + h2(k, 3, 98) * 3, 1 + Math.sin(e * Math.PI) * (4 + h2(k, 4, 98) * 6)); g.fillStyle = ['#d2782e', '#e0b040', '#a8442c'][k % 3]; g.fillRect(Math.round(sx), Math.round(sy), 2, 1) } } } // (the leaves it lifts)
    // the crows on the gate's beam, flying off as the hero comes near; a few birds going over
    for (let i = 0; i < 2; i++) { const fly = clamp((u - .72 - i * .02) / .1, 0, 1), [cx, cy] = P(-8 + i * 13 + fly * (30 + i * 10), 52, 26.2 + fly * 30); if (fly >= 1) continue; g.fillStyle = '#1c1c22';
      if (fly <= 0) { g.fillRect(Math.round(cx) - 1, Math.round(cy) - 2, 3, 2); g.fillRect(Math.round(cx) - 2, Math.round(cy) - 3, 1, 1) } else { const up = Math.floor(T * 10 + i) % 2; g.fillRect(Math.round(cx) - 3, Math.round(cy) - (up ? 2 : 0), 3, 1); g.fillRect(Math.round(cx), Math.round(cy) - 1, 1, 1); g.fillRect(Math.round(cx) + 1, Math.round(cy) - (up ? 2 : 0), 3, 1) } }
    if (u > .6 && u < .9) { const e = (u - .6) / .3; for (let i = 0; i < 5; i++) { const x = -10 + e * 290 + i * 9 - (i % 2) * 4, y = 40 - e * 26 + i * 5 + (i % 2) * 4, up = Math.floor(T * 8 + i * 1.7) % 2; g.fillStyle = 'rgba(40,40,46,.85)'; g.fillRect(Math.round(x) - 2, Math.round(y) - up, 2, 1); g.fillRect(Math.round(x), Math.round(y), 1, 1); g.fillRect(Math.round(x) + 1, Math.round(y) - up, 2, 1) } }
    { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = 150 + i * 34 + Math.sin(T * .4 + i) * 6, a = .05 + .03 * Math.sin(T * .7 + i * 2); g.fillStyle = `rgba(255,214,150,${a})`; g.beginPath(); g.moveTo(x, -4); g.lineTo(x + 10, -4); g.lineTo(x - 40, CARD.H * .62); g.lineTo(x - 54, CARD.H * .62); g.fill() } g.restore() } // (the sun's shafts)
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(CARD.W, 0, 0, CARD.H); gr.addColorStop(0, 'rgba(255,190,120,.22)'); gr.addColorStop(.6, 'rgba(255,190,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, CARD.W, CARD.H); g.restore(); // (the low sun)
    { const [, y0] = P(0, 58, 4), [, y1] = P(0, 58, 14), mg = g.createLinearGradient(0, y1, 0, y0 + 6); mg.addColorStop(0, 'rgba(226,230,236,0)'); mg.addColorStop(.5, `rgba(226,230,236,${.22 + .05 * Math.sin(T * .7)})`); mg.addColorStop(1, 'rgba(226,230,236,0)'); g.fillStyle = mg; g.fillRect(0, y1, CARD.W, y0 + 6 - y1) } // (mist along the forest)
    for (let i = 0; i < 12; i++) { const x = (h2(i, 1, 97) * 300 - T * (8 + h2(i, 2, 97) * 8)) % 280, y = (h2(i, 3, 97) * 200 + T * (12 + h2(i, 4, 97) * 10)) % 190 - 10, sw = Math.sin(T * 3 + i) * 2;
      g.fillStyle = ['#d2782e', '#e0b040', '#a8442c'][i % 3]; g.fillRect(Math.round((x + 280) % 280 + sw), Math.round(y), 2, 1 + (Math.floor(T * 4 + i) % 2)) } }, // (leaves falling)
  beats: [0, .58], lines: h => ['Конечная. Турбаза «Студёный ключ».', 'От ворот пахнуло мокрой хвоей. Где-то за домом щёлкнула велосипедная трещотка. Туда и пойдём.'] };
// =====================================================================================================================
// AFTER THE OFFICE, SHOT BY SHOT: home on Monday night, the week (the same morning three times, a little worse each time, and to bed later
// each night), Friday night («В субботу выйдешь?» — «Хорошо.»), Saturday morning at the stop: the 12, the hero's own bus to work, let go,
// and some other, the first that comes, taken; the bus out of the town, the calls, the phone held off; the end of the line. The things
// in them tell what the words do not (the bicycle in the hall under the shopping bags; the cups, the notes, the clothes on the chair
// piling up). What the player does: the light, the alarm (each morning), «Хорошо» sent, the bus, the calls, the phone held off, the breath
// =====================================================================================================================
const crgb = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
// a filled rectangle with its corners rounded (r pixels), crisp
function cardRR(g, x, y, w, h, r, col) { x = Math.round(x); y = Math.round(y); g.fillStyle = col;
  for (let i = 0; i < h; i++) { const e = i < r ? r - i - .5 : i >= h - r ? i - (h - r) + .5 : 0, d = e > 0 ? Math.ceil(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0; g.fillRect(x + d, y + i, w - 2 * d, 1) } }
// letters at k times the size, with a dark edge round them (to stand on any picture)
function cardTextEdge(g, t, x, y, col, k = 1, edge = 'rgba(16,12,10,.85)') { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) cardText(g, t, x + dx, y + dy, edge, k); cardText(g, t, x, y, col, k) }
const cardTextC = (g, t, cx, y, col, k = 1) => cardText(g, t, Math.round(cx - cardTextW(t, k) / 2), y, col, k);
// words broken into lines no wider than w
function cardWrap(t, w) { const out = []; let l = ''; for (const word of t.split(' ')) { const s = l ? l + ' ' + word : word; if (cardTextW(s) > w && l) { out.push(l); l = word } else l = s } if (l) out.push(l); return out }

// ---- a phone near: held in the hands, or lying; its screen drawn by the shot ----
const PHONE_W = 60, PHONE_H = 108;
// the phone at x, y (its top left): its body, the side button (lit while pressed), the speaker, the screen (o.screen(g, sx, sy, sw, sh) or
// dark), the light's streak on the glass, raindrops on it (o.drops: how many)
function phoneNear(g, x, y, o = {}) { x = Math.round(x); y = Math.round(y); const w = PHONE_W, h = PHONE_H, sx = x + 3, sy = y + 8, sw = w - 6, sh = h - 16;
  cardRR(g, x + 2, y + 3, w, h, 6, 'rgba(0,0,0,.35)'); cardRR(g, x, y, w, h, 6, '#1c1e24'); cardRR(g, x + 1, y + 1, w - 2, h - 2, 5, '#2a2d35');
  g.fillStyle = o.press ? '#ffd27a' : '#3a3e48'; g.fillRect(x + w, y + 24, o.press ? 2 : 1, 12); g.fillStyle = '#121418'; g.fillRect(x + w / 2 - 5, y + 3, 10, 2);
  g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip(); g.fillStyle = '#07080b'; g.fillRect(sx, sy, sw, sh); if (o.screen) o.screen(g, sx, sy, sw, sh);
  g.fillStyle = 'rgba(255,255,255,.045)'; g.beginPath(); g.moveTo(sx + sw * .5, sy); g.lineTo(sx + sw, sy); g.lineTo(sx + sw, sy + sh * .3); g.fill(); // (the light on the glass)
  for (let i = 0; i < (o.drops || 0); i++) { const dx = sx + h2(i, 1, 301) * sw, dy = sy + h2(i, 2, 301) * sh, r = h2(i, 3, 301) < .3 ? 2 : 1; g.fillStyle = 'rgba(210,226,250,.35)'; g.fillRect(Math.round(dx), Math.round(dy), r, r + 1); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(Math.round(dx), Math.round(dy), 1, 1) }
  g.restore(); return [sx, sy, sw, sh] }
// ---- the hands near: drawn pixel by pixel as the game's pictures are (an outline, the skin, its shade below and its light above), not
// out of the models (too coarse this near) ----
const skinOf = L => SKINS[L.skin || 0];
// a clock's digits on its own dark plate, as wide as they are (cx, cy its middle), glowing
function cardDigits(g, t, cx, cy, col, glow = '255,60,40') { const w = cardTextW(t) + 4, x = Math.round(cx - w / 2), y = Math.round(cy - 4);
  g.fillStyle = '#3a3a40'; g.fillRect(x - 1, y - 1, w + 2, 11); g.fillStyle = '#0e0e10'; g.fillRect(x, y, w, 9); cardText(g, t, x + 2, y + 2, col); cardGlow(g, cx, cy, w * .7, glow, .22) }
// a round-ended band from a to b (r0 wide at a, r1 at b), its outline first: a finger, a thumb, a fist, a sleeve
function handBand(g, ax, ay, bx, by, r0, r1, col, ol) { const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(len));
  if (ol) for (let i = 0; i <= n; i++) { const k = i / n; cardDisc(g, ax + (bx - ax) * k, ay + (by - ay) * k, Math.round(r0 + (r1 - r0) * k) + 1, ol) }
  for (let i = 0; i <= n; i++) { const k = i / n; cardDisc(g, ax + (bx - ax) * k, ay + (by - ay) * k, Math.round(r0 + (r1 - r0) * k), col) } }
// a finger (or a thumb) from its root a to its tip b: the band, a line of shade along its lower side and of light along its upper, the
// creases across, the nail at the tip (seen from above it)
function handFinger(g, L, ax, ay, bx, by, r, nail = true) { const sk = skinOf(L), len = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / len, uy = (by - ay) / len;
  let px = -uy, py = ux; if (px * .4 + py < 0) { px = -px; py = -py } // (the side turned down and right: in the shade)
  handBand(g, ax, ay, bx, by, r, r, crgb(sk), crgb(cmul(sk, .5)));
  for (let i = 1; i < len - 1; i++) { const cx = ax + ux * i, cy = ay + uy * i; g.fillStyle = crgb(cmul(sk, .8)); g.fillRect(Math.round(cx + px * (r - .5)), Math.round(cy + py * (r - .5)), 1, 1); g.fillStyle = crgb(cmul(sk, 1.08)); g.fillRect(Math.round(cx - px * (r - .5)), Math.round(cy - py * (r - .5)), 1, 1) }
  if (len > 10) for (const k of [.38, .68]) { const cx = ax + (bx - ax) * k, cy = ay + (by - ay) * k; g.fillStyle = crgb(cmul(sk, .78)); for (let j = -r + 1; j < r; j++) g.fillRect(Math.round(cx + px * j), Math.round(cy + py * j), 1, 1) }
  if (nail) { const cx = bx - ux * (r - .5), cy = by - uy * (r - .5); g.fillStyle = crgb(cmix(sk, [255, 238, 232], .5)); g.fillRect(Math.round(cx - px * .5 - .5), Math.round(cy - py * .5 - .5), r > 2 ? 2 : 1, r > 2 ? 2 : 1) } }
// a sleeve from off the card's foot (ax, ay) up to the wrist (bx, by): its fold, its cuff
function handSleeve(g, L, ax, ay, bx, by, r0, r1) { const c = L.top, len = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / len, uy = (by - ay) / len, px = -uy, py = ux;
  handBand(g, ax, ay, bx, by, r0, r1, crgb(c), crgb(cmul(c, .45)));
  g.fillStyle = crgb(cmul(c, .8)); for (const k of [.4, .66]) { const cx = ax + (bx - ax) * k, cy = ay + (by - ay) * k; for (let j = -3; j <= 3; j++) g.fillRect(Math.round(cx + px * j * 1.4 + ux * Math.abs(j) * .8), Math.round(cy + py * j * 1.4 + uy * Math.abs(j) * .8), 1, 1) }
  g.fillStyle = crgb(cmul(c, 1.12)); for (let i = 4; i < len - 4; i += 1) g.fillRect(Math.round(ax + ux * i - px * (r0 + (r1 - r0) * i / len - 1.5)), Math.round(ay + uy * i - py * (r0 + (r1 - r0) * i / len - 1.5)), 1, 1); // (its lit edge)
  const cuff = L.topKind === 'blazer' ? L.shirt : cmul(c, .7); handBand(g, bx - ux * 2, by - uy * 2, bx, by, r1, r1, crgb(cuff), crgb(cmul(c, .45))) }
// a rounded block of skin with its outline, its shaded side (right) and its lit side (left)
function handBlock(g, L, x, y, w, h, r) { const sk = skinOf(L); x = Math.round(x); y = Math.round(y); cardRR(g, x - 1, y - 1, w + 2, h + 2, r + 1, crgb(cmul(sk, .48))); cardRR(g, x, y, w, h, r, crgb(sk));
  g.fillStyle = crgb(cmul(sk, .82)); g.fillRect(x + w - 2, y + r, 1, Math.max(1, h - 2 * r)); g.fillStyle = crgb(cmul(sk, 1.08)); g.fillRect(x + 1, y + r, 1, Math.max(1, h - 2 * r)) }
// the hand that holds the phone (the left), behind it: the sleeve, the palm the phone lies in, the fingertips round its right side
function handsBehind(g, x, y, L) { const w = PHONE_W, h = PHONE_H; x = Math.round(x); y = Math.round(y);
  handSleeve(g, L, x - 22, CARD.H + 16, x + 2, y + h + 14, 13, 10);
  handBlock(g, L, x - 6, y + h - 22, 30, 34, 11); // (the palm)
  for (const f of [.36, .47, .58, .69]) handBlock(g, L, x + w - 6, Math.round(y + h * f), 10, 8, 3) } // (the fingers' ends)
// in front of it: the left thumb over the phone's left side; the right hand pressing (o.thumb: a point on the screen, its forefinger on
// it; o.press: its forefinger on the side button)
function handsFront(g, x, y, L, o = {}) { const h = PHONE_H, sk = skinOf(L); x = Math.round(x); y = Math.round(y);
  handBlock(g, L, x - 9, y + h - 32, 10, 12, 4); handBlock(g, L, x - 5, y + h - 36, 13, 8, 3); g.fillStyle = crgb(cmix(sk, [255, 238, 232], .45)); g.fillRect(x + 4, y + h - 34, 3, 4); // (the thumb up out of the palm, over the phone's edge; its nail)
  if (o.thumb) handTap(g, L, ...o.thumb); else if (o.press) handTap(g, L, x + PHONE_W + 1, y + 30, 1) }
// the right hand pressing at tx, ty: pointing up with its forefinger (side: pointing left, at the phone's edge), the other fingers closed
// (their lines), the thumb across, the sleeve from the card's lower right; off: still coming in (so far from its place)
function handTap(g, L, tx, ty, side = 0, off = 0) { tx = Math.round(tx + off); ty = Math.round(ty + off * .6); const sk = skinOf(L), nail = crgb(cmix(sk, [255, 238, 232], .45)), dk = crgb(cmul(sk, .78));
  if (!side) { handSleeve(g, L, CARD.W + 30, CARD.H + 30, tx + 12, ty + 34, 14, 10);
    handBlock(g, L, tx - 5, ty + 14, 24, 20, 7); g.fillStyle = dk; for (const yy of [19, 24]) g.fillRect(tx + 5, ty + yy, 11, 1); // (the closed hand, its fingers)
    handBlock(g, L, tx - 3, ty, 7, 19, 3); g.fillStyle = nail; g.fillRect(tx - 1, ty + 1, 3, 3); g.fillStyle = dk; g.fillRect(tx - 2, ty + 9, 5, 1); // (the forefinger, its nail, its crease)
    handBlock(g, L, tx - 7, ty + 23, 14, 7, 3); g.fillStyle = nail; g.fillRect(tx + 3, ty + 25, 2, 3) } // (the thumb across)
  else { handSleeve(g, L, CARD.W + 30, ty + 70, tx + 34, ty + 16, 14, 10);
    handBlock(g, L, tx + 14, ty - 6, 20, 22, 7); g.fillStyle = dk; for (const xx of [20, 25]) g.fillRect(tx + xx, ty + 4, 1, 9);
    handBlock(g, L, tx, ty - 3, 19, 7, 3); g.fillStyle = nail; g.fillRect(tx + 1, ty - 1, 3, 3) } }
// the screens: the bar at the top (the hour, the battery); a button (a pill with its word)
function scrBar(g, sx, sy, sw, time, col = '#c8d0e0') { cardText(g, time, sx + 3, sy + 2, col); g.fillStyle = col; g.fillRect(sx + sw - 10, sy + 3, 7, 3); g.fillRect(sx + sw - 3, sy + 4, 1, 1) }
function scrPill(g, cx, cy, t, bg, fg = '#ffffff', w) { w = w || cardTextW(t) + 10; cardRR(g, cx - w / 2, cy - 5, w, 11, 5, bg); cardTextC(g, t, cx, cy - 2, fg); return [cx, cy] }
// a ringing alarm: the hour big, the day, «Отложить» and «Стоп» (where Стоп is: for the mark)
function scrAlarm(time, day, ring) { return (g, sx, sy, sw, sh) => { const gr = g.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#1c2440'); gr.addColorStop(1, '#0a0c16'); g.fillStyle = gr; g.fillRect(sx, sy, sw, sh);
  scrBar(g, sx, sy, sw, time); cardTextC(g, 'БУДИЛЬНИК', sx + sw / 2, sy + 18, '#9aa6c0'); cardTextC(g, time, sx + sw / 2, sy + 28, '#f2f4f8', 2); cardTextC(g, day, sx + sw / 2, sy + 44, '#9aa6c0');
  if (ring) { const p = (INTRO.A * 1.5) % 1; g.strokeStyle = `rgba(255,160,90,${.7 * (1 - p)})`; g.beginPath(); g.arc(sx + sw / 2 + .5, sy + sh - 16 + .5, 7 + p * 9, 0, TAU); g.stroke() }
  scrPill(g, sx + sw / 2, sy + sh - 34, 'ОТЛОЖИТЬ', '#3a4258', '#c8d0e0'); scrPill(g, sx + sw / 2, sy + sh - 16, 'СТОП', '#e07040', '#fff', 30) } }
// an alarm being set: the hour, the days, the switch (on: k of the way over)
function scrAlarmSet(k) { return (g, sx, sy, sw, sh) => { g.fillStyle = '#10131c'; g.fillRect(sx, sy, sw, sh); scrBar(g, sx, sy, sw, '23:14'); cardText(g, 'БУДИЛЬНИК', sx + 3, sy + 14, '#9aa6c0');
  g.fillStyle = '#1c2230'; g.fillRect(sx + 2, sy + 22, sw - 4, 32); cardText(g, '07:00', sx + 6, sy + 26, k > .5 ? '#f2f4f8' : '#7a8296', 2);
  cardText(g, 'ПН-ПТ', sx + 6, sy + 43, k > .5 ? '#7ab0ff' : '#5a6276');
  const tx = sx + sw - 16, ty = sy + 42; cardRR(g, tx, ty, 13, 7, 3, k > .5 ? '#3cb060' : '#4a5266'); cardDisc(g, tx + 3 + 7 * k, ty + 3, 3, '#f2f4f8');
  if (k > .5) { cardText(g, 'ЗВОНОК ЧЕРЕЗ', sx + 3, sy + 60, '#9aa6c0'); cardText(g, '7 Ч 46 МИН', sx + 3, sy + 67, '#9aa6c0') }
  g.fillStyle = '#1c2230'; g.fillRect(sx + 2, sy + sh - 15, sw - 4, 13); cardText(g, '07:05', sx + 5, sy + sh - 11, '#5a6276'); cardRR(g, tx, sy + sh - 12, 13, 7, 3, '#4a5266'); cardDisc(g, tx + 3, sy + sh - 9, 3, '#9aa0ae') } }
const scrAlarmSwitch = (sx, sy, sw) => [sx + sw - 9, sy + 45];
// a chat: who it is with, their messages (lines), what is being written in the field (and the keyboard while writing)
function scrChat(who, msgs, typed, keys, time = '18:41') { return (g, sx, sy, sw, sh) => { g.fillStyle = '#0e1118'; g.fillRect(sx, sy, sw, sh); scrBar(g, sx, sy, sw, time);
  g.fillStyle = '#1a2030'; g.fillRect(sx, sy + 9, sw, 11); cardText(g, '<', sx + 2, sy + 12, '#7ab0ff'); cardDisc(g, sx + 11, sy + 14, 3, '#5a6a8a'); cardText(g, who, sx + 17, sy + 12, '#f2f4f8');
  const kb = keys ? 19 : 0, fy = sy + sh - 13 - kb, ML = msgs.map(m => cardWrap(m, sw - 12));
  let y = Math.min(sy + 24, fy - 4 - ML.reduce((a, L) => a + L.length * 7 + 7, 0)); for (const L of ML) { const bw = Math.max(...L.map(l => cardTextW(l))) + 6; cardRR(g, sx + 3, y, bw, L.length * 7 + 4, 3, '#2a3246'); L.forEach((l, i) => cardText(g, l, sx + 6, y + 2 + i * 7, '#e8ecf4')); y += L.length * 7 + 7 }
  g.fillStyle = '#0e1118'; g.fillRect(sx, sy + 9, sw, 11); g.fillStyle = '#1a2030'; g.fillRect(sx, sy + 9, sw, 11); cardText(g, '<', sx + 2, sy + 12, '#7ab0ff'); cardDisc(g, sx + 11, sy + 14, 3, '#5a6a8a'); cardText(g, who, sx + 17, sy + 12, '#f2f4f8'); scrBar(g, sx, sy, sw, time); g.fillStyle = '#1a2030'; g.fillRect(sx, fy - 2, sw, 13); cardRR(g, sx + 2, fy, sw - 14, 9, 4, '#262e40');
  if (typed != null) { cardText(g, typed, sx + 5, fy + 2, '#f2f4f8'); if (Math.floor(INTRO.A * 2.4) % 2) { g.fillStyle = '#7ab0ff'; g.fillRect(sx + 5 + (typed ? cardTextW(typed) + 1 : 0), fy + 1, 1, 7) } } else cardText(g, 'СООБЩЕНИЕ', sx + 5, fy + 2, '#5a6276');
  cardDisc(g, sx + sw - 6, fy + 4, 3, typed ? '#3c80e0' : '#3a4258');
  if (keys) { g.fillStyle = '#20242e'; g.fillRect(sx, sy + sh - kb, sw, kb); for (let r = 0; r < 2; r++) for (let c = 0; c < 9 - r; c++) { const kx = sx + 2 + r * 3 + c * 6, ky = sy + sh - kb + 2 + r * 8; g.fillStyle = keys === r * 10 + c + 1 ? '#7a8296' : '#3a404e'; g.fillRect(kx, ky, 5, 7) } } } }
// a call coming in: who, its state; the buttons (the red to send it away; where it is: for the mark)
function scrCall(who, state, ring, time = PHONE_T[1]) { return (g, sx, sy, sw, sh) => { const gr = g.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#2a2030'); gr.addColorStop(1, '#0c0a12'); g.fillStyle = gr; g.fillRect(sx, sy, sw, sh);
  scrBar(g, sx, sy, sw, time); cardDisc(g, sx + sw / 2, sy + 30, 10, '#5a5a6e'); cardTextC(g, 'Н', sx + sw / 2, sy + 28, '#d8d8e4'); cardTextC(g, who, sx + sw / 2, sy + 46, '#f2f4f8'); cardTextC(g, state, sx + sw / 2, sy + 55, '#9aa0b4');
  if (ring) { const p = (INTRO.A * 1.4) % 1; g.strokeStyle = `rgba(240,90,74,${.7 * (1 - p)})`; g.beginPath(); g.arc(sx + 14.5, sy + sh - 14.5, 6 + p * 8, 0, TAU); g.stroke(); cardDisc(g, sx + 14, sy + sh - 15, 6, '#e0483a'); cardText(g, 'Х', sx + 13, sy + sh - 17, '#fff'); cardDisc(g, sx + sw - 15, sy + sh - 15, 6, '#3cb060') } } }
const scrCallRed = (sx, sy, sw, sh) => [sx + 14, sy + sh - 15];
// ---- a door in a side wall (x = wx, from n d0 to d1): shut, or open out (the light beyond in the doorway); a part of the wall: drawn
// before anyone in the room. The doorway on the card (one beyond the wall is seen only in it) ----
function cardSideDoor(wx, d0, d1, opens, col, beyond = [196, 186, 160]) {
  return { n: 40, frames: 2, at: T => ({ f: opens.some(([a, b]) => T > a && T < b) ? 1 : 0 }), make: f => { const M = T3();
    if (!f) t3box(M, wx, d0 + .1, 0, wx + .3, d1 - .1, 21, col, { tex: (x, n, z, c) => (Math.abs(n - (d1 - 1.1)) < .35 && Math.abs(z - 10) < .35 ? [210, 196, 150] : Math.abs(n - (d0 + d1) / 2) < 3 && z > 2 && z < 19 && (Math.abs(n - (d0 + d1) / 2) > 2.7 || z < 2.3 || z > 18.7) ? cmul(c, .82) : c) });
    else t3face(M, [[wx + .05, d0 + .1, 0], [wx + .05, d1 - .1, 0], [wx + .05, d1 - .1, 21], [wx + .05, d0 + .1, 21]], beyond, [wx - 10, (d0 + d1) / 2, 10], { tex: (x, n, z, c) => (n < d0 + .9 ? cmul(col, .8) : z < 1.6 ? cmul(c, .66) : z > 20 && Math.abs(n - (d0 + d1) / 2) < 2.2 ? [250, 244, 220] : c) });
    return M } } }
const sideDoorway = (O, S, wx, d0, d1) => [[d0 + .1, 0], [d1 - .1, 0], [d1 - .1, 21], [d0 + .1, 21]].map(([n, z]) => cardP(O, wx, n, z, S));
// a doorway in the back wall (n = wn, from x a to b): one going through it is seen only within it
const backDoorway = (O, S, wn, a, b, top = 20) => [[a, 0], [b, 0], [b, top], [a, top]].map(([x, z]) => cardP(O, x, wn, z, S));

// ======================== HOME, Monday night ========================
// ---- 1. the hall: dark; the key in the lock, the door, the stairs' light; the light switched on (the player); the old bicycle by the wall
// under a bag and a scarf, its front tyre flat; the coat hung up; to the mirror: a long look at themself, a heavy sigh, «как белка в
// колесе»; on into the kitchen ----
const HALL_O = [CARD.W / 2 + 6, CARD.H + 10], HALL_DOOR = [-30, 4, 12], HALL_ON = 3.25;
function hallSet() { const M = T3(), wall = [168, 154, 132], side = [150, 138, 118], floor = [138, 106, 74], frame = [74, 104, 112];
  t3face(M, [[-30, -8, 0], [34, -8, 0], [34, 22, 0], [-30, 22, 0]], floor, [0, 7, -5], { tex: (x, n, z, c) => { const s = Math.floor((n + 8) / 2.6), j = ((x + s * 9) % 18 + 18) % 18; if (x < -23 && x > -29.6 && n > 4.6 && n < 11.4) return x < -28.8 || x > -23.8 || n < 5.4 || n > 10.6 ? [74, 60, 52] : (Math.floor(x * 2) + Math.floor(n * 2)) % 2 ? [92, 76, 64] : [100, 84, 70]; // (the mat)
    return ((n + 8) % 2.6 + 2.6) % 2.6 < .2 || j < .2 ? cmul(c, .82) : h2(Math.floor(x), s, 17) < .3 ? cmul(c, .94) : c } });
  t3face(M, [[-30, 22, 0], [34, 22, 0], [34, 22, 26], [-30, 22, 26]], wall, [0, 32, 13], { tex: (x, n, z, c) => { if (z < .9) return [96, 76, 58];
    if (x > 21 && x < 28.4 && z < 20.4) return x < 21.6 || x > 27.8 || z > 19.8 ? [214, 206, 190] : [30, 26, 24]; // (the kitchen's doorway, dark)
    if (x > 12 && x < 20 && z > 8 && z < 19.6) return x < 12.5 || x > 19.5 || z < 8.5 || z > 19.1 ? [120, 96, 64] : z > 17.6 - (x - 12) * .4 ? [150, 160, 170] : [104, 112, 124]; // (a mirror)
    return ((x % 4) + 4) % 4 < .3 ? cmul(c, 1.04) : c } });
  t3face(M, [[-30, -8, 0], [-30, 22, 0], [-30, 22, 26], [-30, -8, 26]], side, [-40, 7, 13], { tex: (x, n, z, c) => { const [, d0, d1] = HALL_DOOR;
    if (n > d0 - .7 && n < d1 + .7 && z < 21.7) return n < d0 || n > d1 || z > 21 ? [214, 206, 190] : [34, 32, 30];
    if (Math.abs(n - (d1 + 1.8)) < .45 && Math.abs(z - 10) < .6) return [236, 232, 222]; return z < .9 ? [90, 72, 56] : c } }); // (the doorway; the switch by it)
  // the hooks by the door, the shoes on their rack, the little shelf under the mirror with a bowl for the keys
  t3box(M, -27, 21.4, 16, -16, 22, 16.8, [120, 92, 64]); for (const x of [-25, -21.5, -18]) t3line(M, [x, 21.6, 16.4], [x, 20.6, 15.6], [60, 60, 64]);
  t3box(M, -28, 18.4, 0, -18, 21.8, 3.6, [120, 92, 64], { tex: (x, n, z, c) => (Math.abs(z - 1.8) < .15 ? cmul(c, .8) : c) });
  for (const [x, col] of [[-26.8, [40, 36, 34]], [-24.6, [40, 36, 34]], [-21.6, [150, 60, 50]], [-19.6, [150, 60, 50]]]) t3box(M, x, 18.8, 3.6, x + 1.8, 21.4, 4.6, col);
  t3box(M, 13, 19.4, 7, 19, 22, 7.6, [120, 92, 64]); t3cyl(M, 16, 20.6, 1.1, 7.6, 8.3, [180, 120, 80], { topCol: [120, 80, 50] });
  // the bicycle, against the wall since nobody knows when: the frame (dusty teal), the wheels (the front one flat), the saddle with a scarf
  // over it, a bag on the bars, a box against the back wheel
  const wheel = (cx, cz, r, flat) => { for (let i = 0; i < 20; i++) { const a0 = i / 20 * TAU, a1 = (i + 1) / 20 * TAU, z0 = cz + Math.sin(a0) * r, z1 = cz + Math.sin(a1) * r;
      t3line(M, [cx + Math.cos(a0) * r, 20.4, flat ? Math.max(.2, z0) : z0], [cx + Math.cos(a1) * r, 20.4, flat ? Math.max(.2, z1) : z1], [34, 34, 36]); t3line(M, [cx + Math.cos(a0) * r * .86, 20.4, cz + Math.sin(a0) * r * .86], [cx + Math.cos(a1) * r * .86, 20.4, cz + Math.sin(a1) * r * .86], [150, 150, 154]) }
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; t3line(M, [cx - Math.cos(a) * r * .84, 20.4, cz - Math.sin(a) * r * .84], [cx + Math.cos(a) * r * .84, 20.4, cz + Math.sin(a) * r * .84], [120, 120, 126]) } };
  wheel(-5, 4.6, 4.4, 0); wheel(11, 4.1, 4.4, 1);
  const tube = (a, b) => t3limb(M, a, b, .32, .3, frame), BB = [2.4, 20.4, 3.4], ST = [.8, 20.4, 10.2], HT = [8.6, 20.4, 10.6], HB = [9.2, 20.4, 8.2];
  tube(BB, ST); tube(ST, HT); tube(BB, HB); tube(HB, HT); tube(HB, [11, 20.4, 4.1]); tube(BB, [-5, 20.4, 4.6]); tube(ST, [-5, 20.4, 4.6]); t3cyl(M, 2.4, 20.4, .9, 3, 3.8, [60, 60, 64]);
  t3limb(M, [.6, 20.4, 10.2], [.4, 20.4, 11.4], .2, .2, [120, 120, 126]); t3box(M, -1.2, 19.6, 11.4, 2, 21.2, 12.2, [34, 32, 32]); t3limb(M, HT, [8.2, 20.4, 12.2], .22, .22, [120, 120, 126]); t3line(M, [8.2, 18.6, 12.2], [8.2, 21.8, 12.2], [60, 60, 64]);
  t3limb(M, [-.6, 19.5, 12.1], [-1, 19.2, 7], .5, .42, [150, 64, 60]); t3limb(M, [1.6, 19.5, 12.1], [2.2, 19.3, 8.6], .5, .42, [150, 64, 60]); // (the scarf over the saddle)
  t3ball(M, [8.4, 18.9, 10.4], 1.4, 1, 1.9, [222, 220, 210], { seg: 8 }); t3line(M, [8.2, 18.9, 12.2], [8.4, 18.9, 11.6], [222, 220, 210]); // (a shopping bag on the bars)
  t3box(M, -10.5, 17.4, 0, -5.4, 20.2, 5.6, [176, 140, 96], { tex: (x, n, z, c) => (Math.abs(z - 4.6) < .2 || Math.abs(x + 8) < .15 ? cmul(c, .8) : c) }); // (a box against the back wheel)
  return M }
// the hook's load: the coat, from the moment it is hung (a bag, if ever someone came without one)
const hallHook = { n: 21.4, frames: 1, at: T => (T > 5.1 ? {} : null), make: () => { const M = T3(), L = heroIn('look')();
  if (L.topKind === 'coat') { t3torso(M, 7, 15.8, 1.7, .6, 1.9, .55, L.top); for (const s of [-1, 1]) t3limb(M, [s * 1.9, 1, 15.2], [s * 2.1, 1.1, 9.4], .5, .46, cmul(L.top, .94)); if (L.scarf) scarfOn(M, 15.6, L.scarf[0]) }
  else { t3box(M, -2.2, .2, 9.8, 2.2, 1.6, 13.6, [70, 52, 40]); t3line(M, [-1.8, .9, 13.6], [0, .9, 15.6], [50, 40, 32]); t3line(M, [1.8, .9, 13.6], [0, .9, 15.6], [50, 40, 32]) } return t3shift(M, -21.5, 20.2, 0) } };
const HALL_HERO = [cardActor(heroIn('look'), [[1.5, -40, 8, 2], [2.6, -25, 8, 2], [3.4, -25, 8, 2], [4.3, -21.5, 16.4, 0], [5.3, -21.5, 16.4, 0]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, fadeOut: 0, clip: (T, u, x) => (x < -29.6 ? sideDoorway(HALL_O, 3, ...HALL_DOOR) : null),
    poses: [['hang', { handR: 'up', handL: 'out' }, 0], ['sw', { handL: 'out' }, 6]], pose: T => (T > 4.4 && T < 5.2 ? 'hang' : T > 2.9 && T < 3.3 ? 'sw' : null) }),
  cardActor(heroIn('office'), [[5.3, -21.5, 16.4, 0], [5.6, -21.5, 16.4, 2], [7.4, 11, 15.4, 2], [7.9, 16, 17.4, 0]], { clock: SEC, enter: 1, fadeIn: 0 })];
// the one in a mirror, near: the same person turned to us, a little lower than true so the face is in the glass beside the head (the
// real one's back hides some of it), dimmed by the glass; going (turned, walking) along with the one before it
const HALL_GLASS = [12.5, 19.5, 8.5, 19.1], hallGlass = (O, S) => { const [x0, x1, z0, z1] = HALL_GLASS, a = cardP(O, x0, 22, z1, S), b = cardP(O, x1, 22, z0, S); return [a[0], a[1], b[0] - a[0], b[1] - a[1]] };
function mirrorOf(actor, O, S, from = 0) { return Object.assign({}, actor, { where: null, at: (T, u) => { if (T < from) return null; const s = actor.at(T, u); if (!s) return null; return Object.assign(s, { z: -3.4, s: 23, a: .85 * Math.min(1, (T - from) / .4), clip: hallGlass(O, S) }) },
  post: (g, T) => { if (T < from) return; const [x, y, w, h] = hallGlass(O, S); g.fillStyle = 'rgba(150,170,196,.14)'; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) } }) }
const HALL_REFL = mirrorOf(cardActor(heroIn('office'), [[0, 17.8, 22, 4]], { clock: SEC }), HALL_O, 3, 7.5);
const SHOT_HALL = {
  O: HALL_O, dur: 8.7, auto: 1, cut: 0, hold: .05, live: 1, beats: [0], bed: [['rain_light', .06, 500]],
  acts: [{ at: HALL_ON, kind: 'tap', hint: 'СВЕТ', wait: 7, snd: 'click', spot: () => cardP(HALL_O, -30, HALL_DOOR[2] + 1.8, 10) }],
  cues: [[.5, 'click'], [.8, 'click'], [1.2, 'door'], [2.9, 'thud']],
  bg: hallSet,
  units: [cardSideDoor(...HALL_DOOR, [[1.2, 2.9]], [120, 96, 70], [200, 190, 164]), hallHook, HALL_REFL, ...HALL_HERO],
  over(g, T) { const P = (x, n, z) => cardP(HALL_O, x, n, z), on = T > HALL_ON + .01, open = T > 1.2 && T < 2.9;
    if (!on) { cardShade(g, 'rgba(6,8,16,.84)'); if (open) { const [dx, dy] = P(-29, 8, 2); cardGlow(g, dx, dy, 34, '255,220,160', .3) } else { const [ux, uy] = P(-29.7, 8, .3); g.fillStyle = 'rgba(255,214,150,.5)'; g.fillRect(Math.round(ux), Math.round(uy) - 1, 1, 2) } }
    else { cardShade(g, 'rgba(28,20,12,.16)'); cardGlow(g, CARD.W * .45, -30, 150, '255,214,150', .26) } }, // (the lamp over the hall, out of the picture)
  lines: () => [] };
// ---- 1b. at the mirror, near: their own face looking back, tired; «как белка в колесе»; a breath, the long sigh, the head going down;
// turned away from it, gone to the kitchen; the empty mirror left a moment ----
const MIR_S = 7, MIR_O = [-8, 333], MIR_SAY = [.7, 2.7], MIR_SIGH = [3, 3.6, 4.6], MIR_GO = [5, 6.3];
const MIR_POSES = (dir, base) => [['in', Object.assign({ bow: -.25 }, base), dir], ['out', Object.assign({ bow: .5 }, base), dir], ['say', Object.assign({ bow: .12 }, base), dir]];
const mirPose = T => (T > MIR_SIGH[0] && T < MIR_SIGH[1] ? 'in' : T > MIR_SIGH[1] && T < MIR_GO[0] ? 'out' : T > MIR_SAY[0] && T < MIR_SAY[1] ? 'say' : null);
const MIR_HERO = cardActor(heroIn('office'), [[0, 14.2, 17.4, 0], [MIR_GO[0], 14.2, 17.4, 0], [MIR_GO[0] + .3, 14.2, 17.4, 2], [MIR_GO[1], 28, 17.4, 2]], { clock: SEC, exit: 1, fadeOut: 0, poses: MIR_POSES(0), pose: mirPose });
const SHOT_MIRROR = {
  O: MIR_O, S: MIR_S, dur: 7.2, auto: 1, cut: 1, hold: .05, live: 1, beats: [0], bed: [['rain_light', .05, 500]], cues: [[MIR_SIGH[1], 'exhale']],
  bg: hallSet,
  units: [mirrorOf(cardActor(heroIn('office'), [[0, 17, 22, 4], [MIR_GO[0], 17, 22, 4], [MIR_GO[0] + .3, 17, 22, 2], [MIR_GO[1], 31, 22, 2]], { clock: SEC, poses: MIR_POSES(4), pose: mirPose }), MIR_O, MIR_S), MIR_HERO],
  over(g, T) { const P = (x, n, z) => cardP(MIR_O, x, n, z, MIR_S); cardShade(g, 'rgba(28,20,12,.2)');
    const vg = g.createRadialGradient(CARD.W * .55, CARD.H * .45, 40, CARD.W * .55, CARD.H * .45, 170); vg.addColorStop(0, 'rgba(10,8,6,0)'); vg.addColorStop(1, 'rgba(10,8,6,.55)'); g.fillStyle = vg; g.fillRect(0, 0, CARD.W, CARD.H); // (the dark round the edges)
    saidBy(g, P, '...КАК БЕЛКА В КОЛЕСЕ.', 11.4, 17.4, 17.2, T, MIR_SAY[0], MIR_SAY[1]) },
  lines: h => [''] };

// ---- 2. the kitchen, near: the microwave going round (its light, the box on its plate turning, the seconds counting down to the ding);
// beside it the fridge's door, its magnets and a list ----
const MIC_O = [126, 150], MIC_S = 7;
function micSet() { const M = T3(), tile = [206, 210, 206], top = [172, 156, 134];
  t3face(M, [[-40, 12, 0], [40, 12, 0], [40, 12, 40], [-40, 12, 40]], tile, [0, 22, 20], { tex: (x, n, z, c) => (((x % 2.4) + 2.4) % 2.4 < .12 || ((z % 2.4) + 2.4) % 2.4 < .12 ? [178, 182, 180] : h2(Math.floor(x / 2.4), Math.floor(z / 2.4), 41) < .08 ? cmul(c, .95) : c) });
  t3face(M, [[-40, -8, 0], [5, -8, 0], [5, 12, 0], [-40, 12, 0]], top, [0, 2, -5], { tex: (x, n, z, c) => (h2(Math.floor(x * 2), Math.floor(n * 2), 43) < .05 ? cmul(c, .92) : c) });
  t3box(M, -40, -8.6, -6, 5, -8, 0, cmul(top, .8));
  t3box(M, -17, 1, 0, 2, 10, 9.6, [226, 226, 222], { tex: (x, n, z, c) => { if (n > 1.05) return c; if (x > -15.4 && x < -4.6 && z > 1.4 && z < 8.2) return x < -15 || x > -5 || z < 1.8 || z > 7.8 ? [60, 62, 66] : [26, 28, 32];
    if (Math.abs(x + 3.6) < .35 && z > 2 && z < 7.6) return [150, 152, 156]; if (x > -2.4 && x < 1.2) { if (z > 6.6 && z < 8.2) return [20, 22, 24]; if (z < 6 && z > 1.6 && ((x + 2.4) % 1.2) < .9 && ((z - 1.6) % 1.1) < .8) return [196, 198, 202] } return c } });
  // the fridge's door, white, its handle; the magnets; a list, a takeaway's menu
  t3box(M, 6, -6, -30, 40, 12, 40, [236, 236, 232], { tex: (x, n, z, c) => (n < -5.9 && Math.abs(x - 7.6) < .45 && z > 4 && z < 26 ? [180, 182, 186] : n < -5.9 && Math.abs(z - 27) < .2 ? [200, 200, 196] : c) });
  for (const [x, z, col] of [[25, 14, [60, 120, 190]], [27.4, 20, [240, 200, 60]], [16, 21.6, [80, 160, 90]], [26, 8, [200, 60, 120]], [13.4, 13.2, [200, 70, 50]]]) t3box(M, x - .7, -6.4, z - .7, x + .7, -6, z + .7, col);
  t3box(M, 24, -6.2, 9.6, 30, -6, 13.6, [244, 240, 226], { tex: (x, n, z, c) => (((13.2 - z) % .7) < .15 && z < 13.2 && x > 24.5 && x < 29 - h2(Math.floor(z * 2), 1, 45) * 2 ? [70, 70, 160] : c) }); // (a list)
  t3box(M, 11, -6.2, 5, 18, -6, 13, [236, 224, 196], { tex: (x, n, z, c) => (z > 11.6 ? [190, 60, 46] : ((12 - z) % .9) < .18 && x > 11.6 && x < 17 - h2(Math.floor(z * 2), 2, 45) * 2.5 ? [90, 80, 70] : c) }); // (the takeaway's menu)
  t3box(M, -40, 9, 12, -22, 12, 12.6, [150, 120, 90]); for (let k = 0; k < 5; k++) t3cyl(M, -38 + k * 3.4, 10.6, .9, 12.6, 15 + (k % 2), [[200, 70, 50], [236, 220, 170], [90, 140, 80], [200, 160, 60], [120, 80, 60]][k], { topCol: [60, 50, 40] }); // (the spices' shelf)
  return M }
const MIC_END = 6;
function micUnder(g, T) { const P = (x, n, z) => cardP(MIC_O, x, n, z, MIC_S), a = P(-15, .9, 7.8), b = P(-5, .9, 1.8), x0 = Math.round(a[0]), y0 = Math.round(a[1]), w = Math.round(b[0] - a[0]), h = Math.round(b[1] - a[1]), on = T < MIC_END - .2;
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.fillStyle = on ? '#6a5424' : '#141414'; g.fillRect(x0, y0, w, h);
  if (on) { const gr = g.createRadialGradient(x0 + w / 2, y0 + h * .3, 2, x0 + w / 2, y0 + h * .3, w * .7); gr.addColorStop(0, 'rgba(255,220,120,.6)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(x0, y0, w, h) }
  const pcx = x0 + w / 2, pcy = y0 + h - 9; g.fillStyle = on ? '#c8bc9c' : '#4a4640'; g.beginPath(); g.ellipse(pcx, pcy, w * .36, 4, 0, 0, TAU); g.fill();
  const r = Math.min(T, MIC_END - .2) * 1.2, bw = 10 + Math.abs(Math.cos(r)) * 8, bx = pcx + Math.sin(r) * 6 - bw / 2; g.fillStyle = on ? '#efe8da' : '#5a564e'; g.fillRect(Math.round(bx), pcy - 11, Math.round(bw), 9); g.fillStyle = on ? '#c84a36' : '#4a3a34'; g.fillRect(Math.round(bx), pcy - 7, Math.round(bw), 2); // (the box on the plate, turning)
  g.restore(); const d = P(-2.2, 1, 8), s = Math.max(0, Math.ceil(MIC_END - .2 - T)); cardText(g, s > 0 ? `0:${String(s).padStart(2, '0')}` : '0:00', d[0] + 2, d[1] + 2, s > 0 ? '#5aff8a' : '#ff6a4a') }
const SHOT_MIC = {
  O: MIC_O, S: MIC_S, dur: MIC_END + .4, auto: 1, cut: 1, hold: .1, beats: [.05], bed: [['hum', .55, 300]], cues: [[MIC_END - .2, 'ding']],
  bg: micSet, units: [],
  under: micUnder,
  over(g, T) { const P = (x, n, z) => cardP(MIC_O, x, n, z, MIC_S); if (T < MIC_END - .2) { const [gx, gy] = P(-10, 1, 5); cardGlow(g, gx, gy, 40, '255,210,120', .2) } cardShade(g, 'rgba(30,24,40,.18)') },
  lines: () => [] };

// ---- 3. the sofa: supper out of the box, the series on, the phone; the work's chat even now: the laptop out, and work again ----
// the room the evenings are spent in, each a little more given over to the work: the laptop on the low table drawn up to the sofa, the
// folders piling on it, on the floor the screwed-up pages, the cans of energy drink, the bags and the boxes of the deliveries (e: 0 Monday
// .. 4 Friday). Its people: the hero on the sofa (supper, the phone, the series; then bent over the laptop typing, rubbing the eyes, the
// head going down)
const LIV_LAP = 7.7; // (the laptop's top, on the knees)
const LIV_POSES = [...HOME_POSES, ...[0, 1, 0, 3].map(f => ({ chair: { seat: 5.4, desk: LIV_LAP - .7, reach: 3.7, type: f, lean: .5, bow: .7 } })), { chair: { seat: 5.4, desk: LIV_LAP - .7, reach: 3.7, type: 0, lean: .4, bow: .45 }, handR: 'eyes', handL: 'eyes' },
  { chair: { seat: 5.4, desk: LIV_LAP - .7, reach: 3.7, type: 0, lean: .7, bow: 1.05 } }, { chair: { seat: 5.4, lean: .1, bow: -.05 }, look: .7, handR: 'lap', handL: 'lap' }]; // (8..11 typing, 12 the eyes, 13 nodding off over it, 14 the series)
const LIV_TYPE = 8, LIV_EYES = 12, LIV_NOD = 13, LIV_TV = 14;
// the hero in two halves, below the table's top and above it (the table drawn between: the hands on the keys, over it), in the clothes
// of home or (wear: 'office') still those of the day
// (three parts: below the table's top, between it and the laptop's on the knees, above that: the table and the laptop drawn between them)
const LIV_TOP = 4.3, LIV_PART = { lo: [-9, LIV_TOP, 15], mid: [LIV_TOP, LIV_LAP, 9.6], hi: [LIV_LAP, 99, 9.45] };
const t3band = (M, z0, z1) => { const k = z => z >= z0 && z < z1; M.faces = M.faces.filter(f => k(f.c[2])); M.lines = M.lines.filter(l => k((l.a[2] + l.b[2]) / 2)); M.dots = M.dots.filter(d => k(d[0][2])); return M };
const livHero = (part, wear = 'home') => { const [z0, z1, n] = LIV_PART[part]; return { n, frames: LIV_POSES.length, at: T => ({ f: INTRO.C.frame(T) }), make: f => t3band(t3shift(cardPerson(heroIn(wear), LIV_POSES[f], 2), -25, 15, 0), z0, z1) } };
// the work table brought up to the sofa, the laptop on it (its lid's back to us), what lies about by evening e
const livTable = { n: 10, frames: 1, make: () => { const M = T3(), w = [120, 90, 64]; t3box(M, -21.4, 9, 3.6, -11, 21, 4.3, w); for (const [x, n] of [[-20.8, 9.6], [-11.6, 9.6], [-20.8, 20.4], [-11.6, 20.4]]) t3box(M, x - .3, n - .3, 0, x + .3, n + .3, 3.6, cmul(w, .8)); return M } };
// the laptop on the table, open to the hero: its base (the keys on it, the touchpad), its lid leaning back from the hinge (seen from behind:
// dark, its edge lit, its mark); the screen's light is drawn on the hero's face, not over it
const livLaptopPart = lid0 => ({ n: 9.5, frames: 1, at: T => (T >= INTRO.C.laptop ? {} : null), make: () => { const M = T3(), base = [150, 154, 162], lid = [56, 60, 70], z0 = LIV_LAP - .26, z1 = LIV_LAP; if (!lid0) {
  t3box(M, -23.4, 13, z0, -20.4, 17, z1, base, { tex: (x, n, z, c) => { if (z < z1 - .02) return cmul(c, .8); if (x > -22.5 && x < -20.7 && n > 13.3 && n < 16.7) return ((x + 23) * 3.6) % 1 < .7 && ((n - 13.2) * 3.6) % 1 < .7 ? [62, 64, 72] : [120, 124, 132]; // (the keys)
    if (x < -22.7 && Math.abs(n - 15) < .9) return [134, 138, 146]; return c } }); return M } // (the touchpad)
  t3face(M, [[-20.5, 13, z1], [-20.5, 17, z1], [-19.8, 17, z1 + 2.8], [-19.8, 13, z1 + 2.8]], lid, [-23, 15, z1], { both: true, tex: (x, n, z, c) => (n < 13.2 || n > 16.8 || z > z1 + 2.65 ? [120, 126, 138] : Math.hypot(n - 15, z - z1 - 1.4) < .45 ? [176, 184, 198] : c) });
  t3box(M, -20.6, 13, z1 - .1, -20.3, 17, z1 + .12, [40, 42, 48]); return M } }); // (the hinge: the laptop on the knees, the keys under the hands, the screen under the eyes)
const livLaptop = livLaptopPart(false), livLid = Object.assign(livLaptopPart(true), { n: 9.4 }); // (drawn: the hero's lower half, the table, the base, the hero's upper half, the lid)
// what lies about by evening e, each thing put down where there is room for it: not into the sofa, the table, the rack, nor into each other
// (each a footprint on the floor or on the table, tried at its places in turn till one is free)
const LIV_BLOCK = [[-33, 3.6, -21.4, 26.6], [-21.8, 8.6, -10.6, 21.4], [-33.6, -.4, -26, 3.8], [-31.8, 24.8, -26.2, 30], [-18.4, 25.8, 2.4, 30.4], [26.4, 23.4, 31.8, 28.8], [6.6, 10.6, 22.4, 17.4], [-21, 22, -14.8, 27.6], [24, 0, 36, 12]];
function livPlace(placed, cands, w, d) { for (const [x, n] of cands) { const b = [x - w / 2, n - d / 2, x + w / 2, n + d / 2], hit = q => !(b[2] <= q[0] || b[0] >= q[2] || b[3] <= q[1] || b[1] >= q[3]);
    if (b[0] < -33.4 || b[2] > 33 || b[1] < -3.5 || b[3] > 29.5 || LIV_BLOCK.some(hit) || placed.some(hit)) continue; placed.push(b); return [x, n] } return null }
function livClutterMake(e, part) { const M = T3(), T = part === 'table', F = !T, r = (i, s) => h2(i, s, 211), placed = [], cands = (k, s) => Array.from({ length: 40 }, (_, j) => [-21 + r(k * 40 + j, s) * 46, -2 + r(k * 40 + j, s + 1) * 29]);
  // the folders on the table in three stacks beside the laptop, each one lying on the one under it
  const stacks = [[-14.6, 11.2], [-14, 15], [-13.3, 18.6]], cols = [[150, 46, 50], [60, 90, 150], [70, 120, 80], [210, 180, 70]], hs = [0, 0, 0];
  if (T) for (let i = 0; i < [1, 2, 4, 6, 8][e]; i++) { const k = i % 3, [x, n] = stacks[k], z = 4.3 + hs[k], j = (r(i, 1) - .5) * .5; hs[k] += .42;
    t3box(M, x - 1.25 + j, n - 1.5, z, x + 1.25 + j, n + 1.5, z + .4, cols[i % 4], { tex: (X, N, Z, c) => (Z > z + .36 && Math.abs(N - n) < 1.3 && Math.abs(X - x - j) < 1 ? cmix(c, [236, 232, 220], .5) : Math.abs(Z - z - .2) < .06 ? [236, 232, 220] : c) }) }
  // on the floor: the screwed-up pages, the cans (standing, fallen), the deliveries' bags and pizza's boxes
  for (let i = 0; i < [0, 2, 4, 6, 8][e]; i++) { const p = livPlace(placed, cands(i, 20), 4.4, 4.4); if (!p) continue; const [x, n] = p, box = i % 2;
    if (!F) continue; if (!box) { t3box(M, x - 1.6, n - 1.2, 0, x + 1.6, n + 1.2, 3.4, [176, 136, 90], { tex: (X, N, Z, c) => (Z > 3.2 ? cmul(c, .8) : Math.abs(Z - 2.2) < .4 && N < n - 1.1 ? [200, 60, 50] : c) }); t3line(M, [x - .8, n, 3.4], [x - .3, n, 4.2], [140, 104, 70]); t3line(M, [x + .8, n, 3.4], [x + .3, n, 4.2], [140, 104, 70]) }
    else { const hb = 1 + (i % 3 === 2 ? .5 : 0); t3box(M, x - 2, n - 2, 0, x + 2, n + 2, .5, [200, 170, 120], { tex: (X, N, Z, c) => (Z > .45 && Math.abs(X - x) < .8 && Math.abs(N - n) < .8 ? [196, 64, 50] : c) }); if (hb > 1) t3box(M, x - 1.9, n - 1.9, .5, x + 1.9, n + 1.9, 1, [214, 190, 140]) } }
  for (let i = 0; i < [0, 2, 4, 7, 10][e]; i++) { const p = livPlace(placed, cands(i, 40), 1.6, 1.6); if (!p) continue; const [x, n] = p, col = i % 2 ? [60, 200, 90] : [50, 110, 210]; if (T) continue;
    if (i % 3) t3limb(M, [x - .9, n, .6], [x + .9, n + .2, .6], .6, .6, col); else t3cyl(M, x, n, .65, 0, 2.2, col, { topCol: [190, 194, 200] }) }
  for (let i = 0; i < [0, 4, 9, 15, 22][e]; i++) { const p = livPlace(placed, cands(i, 60), 1.8, 1.8); if (!p || T) continue; t3ball(M, [p[0], p[1], .8], .9, .9, .8, i % 4 ? [236, 234, 226] : [214, 222, 236], { seg: 6 }) }
  if (T && e >= 2) for (let i = 0; i < e - 1; i++) { const x = -12.2, n = 9.8 + i * 1.6; if (i < 3) t3cyl(M, x, n, .55, 4.3, 6, i % 2 ? [60, 200, 90] : [50, 110, 210], { topCol: [190, 194, 200] }) } // (cans on the table's edge)
  return M }
const LIV_CLUTTER = 5;
const livClutter = { n: 9, frames: LIV_CLUTTER, at: () => ({ f: INTRO.C.eve }), make: e => livClutterMake(e, 'table') }, livLitter = { n: 30, frames: LIV_CLUTTER, at: () => ({ f: INTRO.C.eve }), make: e => livClutterMake(e, 'floor') };
const LIV_TIMES = ['22:47', '23:40', '00:21', '00:58', '23:38'];
// the living room's light: the dark, the lamp, the series' changing light, the phone's or the laptop's light on the face; the clock
function livOver(g, T, C) { const O = CARD_HOME.O, P = (x, n, z) => cardP(O, x, n, z), sc = Math.floor(INTRO.A / 1.3), hue = [[90, 130, 190], [190, 140, 90], [80, 150, 110], [170, 90, 100]][sc % 4], f = C.frame(T);
  cardShade(g, `rgba(10,12,28,${.5 + C.eve * .03})`); { const [lx, ly] = P(-29, 27.6, 17); cardGlow(g, lx, ly, 44, '255,190,110', .28 - C.eve * .04); cardGlow(g, lx, ly + 4, 11, '255,214,150', .5); const [tx, ty] = P(-8, 28.2, 10.4); cardGlow(g, tx, ty, 58, hue.join(','), .14 + .05 * h2(Math.floor(INTRO.A * 6), 2, 33)) }
  if (f >= LIV_TYPE && f < LIV_TV) { const [fx, fy] = P(-23.4, 15, 12.6), [kx, ky] = P(-22, 15, 8); cardGlow(g, fx, fy, 9, '170,200,255', .3); cardGlow(g, kx, ky, 7, '170,200,255', .14) } // (the screen's light on the face, on the keys)
  else { const gp = homeGlow(f); if (gp) { const [px, py] = P(...gp); cardGlow(g, px, py, 6, '170,200,255', .45); cardGlow(g, px - 3, py - 14, 11, '150,180,240', .16) } }
  const [cx, cy] = P(-29.6, 1.2, 7.6); cardDigits(g, C.eve ? LIV_TIMES[C.eve] : `22:${47 + Math.floor(T / 10 * 6)}`, cx, cy, '#ff5a3c') }
const SOFA_PING = 5.6, SOFA_OPEN = 7.4;
const SHOT_SOFA = Object.assign({}, CARD_HOME, { eve: 0, laptop: SOFA_OPEN,
  dur: 10.6, auto: 1, cut: 1, hold: .2, reuse: null, beats: [.05], bed: [['rain_light', .1, 600], ['hum', .12, 300]], cues: [[SOFA_PING, 'ping'], [SOFA_OPEN, 'click']],
  frame: T => (T < 3.2 ? Math.floor(T * 1.6) % 2 : T < SOFA_PING + .2 ? 2 + Math.floor(T * .7) % 2 : T < 6.8 ? 6 : T < SOFA_OPEN ? 4 : LIV_TYPE + Math.floor(T * 6) % 4),
  units: [livHero('lo'), CARD_HOME.units[1], livLitter, livTable, livHero('mid'), livLaptop, livHero('hi'), livLid, { n: 9.3, frames: 1, make: () => { const M = T3(); t3box(M, -15, 13, 4.3, -11.6, 16, 6.6, [234, 230, 222], { tex: (x, n, z, c) => (z > 6.3 ? [214, 206, 190] : Math.abs(z - 5.2) < .5 && n < 13.2 ? [196, 64, 50] : c) }); t3line(M, [-12.4, 13.4, 6.7], [-9, 14.6, 7.6], [196, 170, 120]); t3cyl(M, -13, 18.4, .7, 4.3, 6.3, [176, 40, 44], { topCol: [190, 190, 196] }); return M } }, livClutter],
  under(g, T) { CARD_HOME.under.call(CARD_HOME, g, INTRO.A, .2) },
  over(g, T) { livOver(g, T, this); cardPhone(g, Math.min((T - SOFA_PING) / .2, (6.8 - T) / .2), ['НАЧАЛЬНИК', 'ПАПКУ К УТРУ!'], {}) },
  lines: () => [] });
// ---- an evening of the week (e 1..4): bent over the laptop, the series on, more lying about every evening ----
function evening(e, o = {}) { return Object.assign({}, CARD_HOME, { eve: e, laptop: 0, dur: [0, 3.2, 3, 2.8, 3.4][e], auto: 1, cut: 1, hold: .05, reuse: 'evening' + (o.wear || ''), beats: [1], bed: [['hum', .14, 300]],
  frame: T => (e === 2 && T > 1.4 && T < 2.4 ? LIV_EYES : e === 3 && T > 1.6 ? LIV_NOD : e === 4 && T > 2.2 ? LIV_TV : LIV_TYPE + Math.floor(T * 6) % 4),
  units: [livHero('lo', o.wear), CARD_HOME.units[1], livLitter, livTable, livHero('mid', o.wear), livLaptop, livHero('hi', o.wear), livLid, livClutter],
  under(g, T) { CARD_HOME.under.call(CARD_HOME, g, INTRO.A, .2) },
  over(g, T) { isndEvery('k', .14, 'key'); livOver(g, T, this) },
  lines: h => [''] }, o) }

// ======================== THE NIGHTS: to bed, later every night ========================
// ---- someone lying on their side (the head to the west, the face to us): a person's model laid down, (x, n, z) → (−z, n, x); its
// faces' textures asked with the point turned back ----
function t3lay(M) { const seen = new Set(), R = p => { if (!seen.has(p)) { seen.add(p); const x = p[0], z = p[2]; p[0] = -z; p[2] = x } };
  for (const f of M.faces) { if (f.tex) { const tx = f.tex; f.tex = (x, n, z, ...a) => tx(z, n, -x, ...a) } f.pts.forEach(R); f.nr = [-f.nr[2], f.nr[1], f.nr[0]]; f.c = [-f.c[2], f.c[1], f.c[0]] }
  for (const L of M.lines) { R(L.a); R(L.b) } for (const d of M.dots) R(d[0]); return M }
// ---- the bedroom: the bed along the far wall, its head to the west by the bedside table (the clock, the lamp), the window with the town at
// night, a chair taking the week's clothes. Each night (C.night: 0 Monday .. 4 Friday) the clock later; on Wednesday asleep in the day's
// clothes on top of the duvet; the phone's light on the face till it is put down, then the dark ----
const BEDR_O = [CARD.W / 2 + 4, CARD.H - 2], BEDR_TIMES = ['23:14', '00:37', '01:12', '01:58', '23:52'], BED_Z = 5.4;
const nightOf = () => (INTRO.C && INTRO.C.night) || 0;
function bedroomSet() { const M = T3(), wall = [112, 116, 138], side = [98, 102, 122], floor = [106, 80, 60], wood = [116, 84, 58];
  t3face(M, [[-34, -4, 0], [34, -4, 0], [34, 30, 0], [-34, 30, 0]], floor, [0, 13, -5], { tex: (x, n, z, c) => { if (x > -20 && x < 6 && n > 1 && n < 11) return x < -19.2 || x > 5.2 || n < 1.8 || n > 10.2 ? [120, 70, 60] : (Math.floor(x) + Math.floor(n)) % 3 ? [150, 90, 74] : [136, 82, 68]; // (the rug)
    const s = Math.floor(n / 3), j = ((x + s * 7) % 16 + 16) % 16; return ((n % 3) + 3) % 3 < .22 || j < .22 ? cmul(c, .82) : h2(Math.floor(x), s, 19) < .3 ? cmul(c, .95) : c } });
  t3face(M, [[-34, 30, 0], [34, 30, 0], [34, 30, 28], [-34, 30, 28]], wall, [0, 40, 14], { tex: (x, n, z, c) => { if (z < .9) return [80, 70, 64];
    if (x > 6 && x < 22 && z > 9 && z < 22) return x < 6.7 || x > 21.3 || z < 9.7 || z > 21.3 || Math.abs(x - 14) < .3 ? [196, 196, 200] : [14, 18, 32]; // (the window: the town drawn in it, under)
    if (x > -20 && x < -11 && z > 15 && z < 21) return x < -19.5 || x > -11.5 || z < 15.5 || z > 20.5 ? [70, 60, 50] : [150 + (z > 18 ? 30 : 0), 130, 110]; // (a print over the bed)
    return ((x % 5) + 5) % 5 < .3 ? cmul(c, 1.05) : c } });
  t3face(M, [[-34, -4, 0], [-34, 30, 0], [-34, 30, 28], [-34, -4, 28]], side, [-44, 13, 14], { tex: (x, n, z, c) => (z < .9 ? [74, 64, 58] : c) });
  for (const x of [4.4, 22.2]) t3box(M, x, 28.8, 7, x + 2.4, 29.8, 24, [90, 70, 90], { tex: (X, N, Z, c) => (((X * 3) % 2 + 2) % 2 < .6 ? cmul(c, .86) : c) }); // (the curtains)
  // the bed: its frame, its head, the mattress, the pillow
  t3box(M, -26, 13, 0, -1, 27, 3, wood, { tex: (x, n, z, c) => (Math.abs(z - 1.5) < .15 ? cmul(c, .8) : c) }); t3box(M, -27.4, 12.6, 0, -26, 27.4, 13, wood, { tex: (x, n, z, c) => (z > 3.5 && z < 12 && Math.abs(n - 20) < 6 && Math.abs(n - 20) > 5.6 ? cmul(c, .8) : c) });
  t3box(M, -26, 13.4, 3, -1.4, 26.6, BED_Z, [214, 212, 206]); t3ball(M, [-22.6, 20, BED_Z + .8], 3, 4.8, 1.3, [232, 232, 228], { seg: 10 });
  // the bedside table, its clock (the hour drawn on it), the lamp
  t3box(M, -34, 21, 0, -27.8, 27.4, 6.6, wood, { tex: (x, n, z, c) => (Math.abs(z - 3.4) < .15 || (n < 21.1 && Math.abs(x + 30.9) < .5 && Math.abs(z - 5) < .2) ? cmul(c, .78) : c) });
  t3box(M, -33.6, 22.6, 6.6, -28, 24.4, 8.8, [24, 24, 28]); t3cyl(M, -29.8, 25.8, .9, 6.6, 7, [40, 40, 44]); t3cyl(M, -29.8, 25.8, .22, 7, 10.8, [40, 40, 44]); t3cyl(M, -29.8, 25.8, 1.9, 10.8, 13.2, [196, 180, 150], { topCol: [214, 200, 170] });
  // the chair by the window (its load of clothes is a unit, the week's), the wardrobe
  t3box(M, 9, 19, 4.6, 14, 24, 5.2, wood); for (const [x, n] of [[9.3, 19.3], [13.4, 19.3], [9.3, 23.4], [13.4, 23.4]]) t3box(M, x, n, 0, x + .4, n + .4, 4.6, cmul(wood, .8)); t3box(M, 9, 23.6, 5.2, 14, 24, 11, wood);
  t3box(M, 24, 20, 0, 34, 29.6, 25, [128, 96, 70], { tex: (x, n, z, c) => (n < 20.1 && (Math.abs(x - 29) < .15 || z > 24.4) ? cmul(c, .78) : n < 20.1 && Math.abs(z - 12) < .5 && (Math.abs(x - 28.2) < .3 || Math.abs(x - 29.8) < .3) ? [200, 190, 150] : c) });
  return M }
// the one in bed (frames: in the home clothes holding the phone up, asleep; in the day's clothes, the same), and the duvet in the same
// picture (over them, or on Thursday kicked down to the foot) so the arms and the phone over it are seen over it
function bedMake(f) { const dressed = f >= 2, L = (dressed ? heroIn('office') : heroIn('home'))(), phone = f % 2 === 0;
  const P = personModel(L, Object.assign({ fine: 1 }, phone ? { handR: 'phone', handL: 'phone', holdR: 'phone', lit: 1, bow: .3 } : { bow: .2 })); t3lay(P); t3shift(P, -24 + (L.h || 17.6), 19.4, BED_Z + 2.4);
  const D = T3(), duv = [150, 160, 196], fold = (x, n, z, c) => cmul(c, .88 + .16 * Math.sin(x * .5 + n * .2) * Math.sin(n * .45 + z));
  if (!dressed) { t3ball(D, [-9.4, 19.2, BED_Z + 1.4], 8.8, 6.8, 3.6, duv, { seg: 12, tex: fold }); t3box(D, -16, 12.8, BED_Z, -1.4, 27.2, BED_Z + .9, duv, { tex: fold }); t3limb(D, [-16.6, 13.2, BED_Z + 1.2], [-16.6, 26.8, BED_Z + 1.2], .9, .9, [214, 218, 230]) } // (the duvet over them, its turned-down edge)
  else t3ball(D, [-4, 20, BED_Z + .8], 3.4, 6.6, 1.6, duv, { seg: 10, tex: fold }); // (kicked down to the foot)
  return t3join(P, D) }
const bedUnit = { n: 20, frames: 4, at: () => ({ f: (INTRO.C.dressed ? 2 : 0) + (INTRO.T < INTRO.C.down ? 0 : 1) }), make: bedMake };
const bedClothes = { n: 21, frames: 4, at: () => ({ f: Math.min(3, nightOf()) }), make: f => { const M = T3(); const cols = [[52, 62, 92], [214, 222, 232], [60, 60, 70], [140, 70, 80]];
  for (let k = 0; k < f; k++) t3box(M, 9.2 + (k % 2) * .4, 19.4, 5.2 + k * .5, 13.8 - (k % 2) * .5, 23.6, 5.7 + k * .5, cols[k], { tex: (x, n, z, c) => (Math.abs(n - 21.5) < .2 ? cmul(c, .8) : c) });
  if (f > 0) t3limb(M, [9.4, 20.6, 5.6], [9, 20.4, 2.4], .5, .45, cols[0]); if (f > 2) t3limb(M, [13.6, 22, 6.6], [14.2, 21.6, 3], .45, .4, cols[2]); return M } };
function bedNight(night, o = {}) { const P = (x, n, z) => cardP(BEDR_O, x, n, z), down = o.down ?? 1.9;
  return Object.assign({ night, dressed: night === 3, down, O: BEDR_O, dur: 3.2, auto: 1, cut: 1, hold: .05, reuse: 'bedroom', beats: [1], bed: [['rain_light', .05, 400]],
    bg: bedroomSet, units: [bedUnit, bedClothes],
    under(g, T) { const a = P(6.7, 30, 21.3), b = P(21.3, 30, 9.7); g.save(); g.beginPath(); g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.clip();
      for (let i = 0; i < 8; i++) { const x = a[0] + i * 6 - 2, h = 6 + h2(i, 1, 23) * 18; g.fillStyle = '#1c2234'; g.fillRect(Math.round(x), Math.round(b[1] - h), 5, Math.round(h));
        for (let j = 0; j < h / 3 - 1; j++) if (h2(i * 9 + j, night, 29) < .3 - night * .04) { g.fillStyle = 'rgba(250,206,120,.85)'; g.fillRect(Math.round(x + 1 + (j % 2) * 2), Math.round(b[1] - h + 2 + j * 3), 1, 1) } } g.restore() },
    over(g, T) { const lit = T < down; cardShade(g, lit ? 'rgba(8,10,26,.55)' : 'rgba(4,6,16,.72)');
      if (lit) { const [px, py] = P(-15.6, 16.6, BED_Z + 3); cardGlow(g, px, py, 7, '170,200,255', .55); cardGlow(g, px - 6, py - 2, 18, '150,180,240', .24) }
      const [cx, cy] = P(-30.8, 22.6, 7.7); cardDigits(g, BEDR_TIMES[night], cx, cy, '#ff4a32') },
    lines: h => [''] }, o) }
// ---- Monday: the alarm set for seven in bed, near (the player switches it on); the screen out, the dark ----
const BED_ON = 1.6;
function duvetSet() { const M = T3(); t3face(M, [[-60, -20, 0], [60, -20, 0], [60, 60, 0], [-60, 60, 0]], [100, 112, 146], [0, 20, -5], { tex: (x, n, z, c) => { const f = vn(x * .05 + n * .02, n * .05, 63), s = ((x + n * .4) % 18 + 18) % 18;
  return s < .35 ? cmul(c, .84) : cmul(c, .84 + f * .26) } }); return M }
const SHOT_BED = {
  O: [128, 150], S: 4, dur: 7.4, auto: 1, cut: 1, fadeOut: 1.4, beats: [0], bed: [['rain_light', .12, 500]],
  acts: [{ at: BED_ON, kind: 'tap', hint: 'ВКЛ', wait: 7, snd: 'click', spot: () => scrAlarmSwitch(98 + 3, 30 + 8, PHONE_W - 6) }],
  bg: duvetSet, units: [],
  over(g, T) { cardShade(g, 'rgba(8,10,24,.6)'); const x = 98, y = 30 + Math.max(0, T - 4.4) * 30, L = heroIn('home')(), k = clamp((T - BED_ON) / .2, 0, 1), lit = T < 4.2;
    handsBehind(g, x, y, L); phoneNear(g, x, y, { screen: lit ? scrAlarmSet(k) : null }); handsFront(g, x, y, L, { thumb: T > BED_ON - .6 && T < BED_ON + .5 ? scrAlarmSwitch(x + 3, y + 8, PHONE_W - 6) : null });
    if (lit) cardGlow(g, x + PHONE_W / 2, y + 40, 70, '150,180,255', .18); cardShade(g, `rgba(4,6,14,${clamp((T - 4.2) / 1.2, 0, .55)})`) },
  lines: h => ['Будильник на семь. Завтра всё сначала.'] };
const HOME_SHOTS = [SHOT_HALL, SHOT_MIRROR, SHOT_MIC, SHOT_SOFA, bedNight(0, { dur: 2.4, down: 9 }), SHOT_BED];

// ======================== THE WEEK: the same morning three times, a little worse each time ========================
// each day: the alarm on the bedside table (the player stops it: on Wednesday a second one at 7:05, on Thursday the work's chat before
// the eyes are open), the stop at twenty to eight (other people each day; Tuesday grey, Wednesday rain, Thursday fog), the desk (the report's
// file named again, the cups and the notes piling up, the hour later each evening), and the bed, later each night. Cut hard, shorter each day
const wd = () => (INTRO.C && INTRO.C.day) || 0, WK = (T, u) => u;
const WEEK_DAYS = [['14', 'ВТ', 'Вторник.'], ['15', 'СР', 'Среда.'], ['16', 'ЧТ', 'Четверг.'], ['18', 'СБ', 'Суббота.']];
// ---- the alarm on the bedside table ----
function standSet() { const M = T3(), wood = [128, 92, 62]; t3face(M, [[-60, -20, 0], [60, -20, 0], [60, 60, 0], [-60, 60, 0]], wood, [0, 20, -5], { tex: (x, n, z, c) => { const r = vn(x * .08, n * .9, 53); return ((n % 3.4) + 3.4) % 3.4 < .18 ? cmul(c, .8) : cmul(c, .9 + r * .18) } });
  t3cyl(M, -16, 14, 2.2, 0, 7, [190, 206, 218], { topCol: [214, 228, 236], tex: (x, n, z, c) => (Math.abs(x + 17.2) < .3 && z > 1 && z < 6 ? [236, 244, 250] : z < 4.6 ? cmul(c, .9) : c) }); // (a glass of water, its light)
  t3cyl(M, 26, 26, 4, 0, 1.2, [60, 56, 54]); t3cyl(M, 26, 26, .6, 1.2, 14, [60, 56, 54]); // (the lamp's foot)
  t3box(M, -31, -6, 0, -19, 4, 1.8, [70, 90, 130], { tex: (x, n, z, c) => (z < 1.7 ? (Math.floor(z * 4) % 2 ? [236, 230, 214] : [214, 208, 192]) : x > -20.4 ? cmul(c, .82) : c) }); // (a book, never read: its cover, its pages)
  return M }
const ALARM_AT = .6, ALARM_TWO = [1.5, 1.9], ALARM_CHAT = 1.3;
// the hand reaching in to press at x, y: in from the right over .2 s from t0, there till t0 + d, out again
function handPress(g, L, x, y, T, t0, d = .7) { const k = T < t0 ? 0 : T < t0 + .2 ? (T - t0) / .2 : T < t0 + d - .25 ? 1 : T < t0 + d ? (t0 + d - T) / .25 : 0; if (k <= 0) return; handTap(g, L, x, y, 0, (1 - k) * 80) }
function weekAlarm(day) { const [dn, dw, name] = WEEK_DAYS[day], X = 98, Y = 34, stop = () => [X + 3 + (PHONE_W - 6) / 2, Y + 8 + PHONE_H - 16 - 16];
  const ringing = T => T <= ALARM_AT + .01 || (day === 1 && T > ALARM_TWO[0] && T <= ALARM_TWO[1] + .01);
  return { day, O: [128, 150], S: 4, dur: [2.4, 3.2, 3.6, 3][day], auto: 1, cut: 1, hold: .1, reuse: 'stand', beats: [0], bed: day === 1 ? [['rain_light', .14, 600]] : [],
    acts: [{ at: ALARM_AT, kind: 'tap', hint: 'СТОП', wait: 6, snd: 'click', spot: stop }, ...(day === 1 ? [{ at: ALARM_TWO[1], kind: 'tap', hint: 'СТОП', wait: 5, snd: 'click', spot: stop }] : [])],
    bg: standSet, units: [],
    over(g, T) { const r = ringing(T), sh = r && Math.floor(INTRO.A * 28) % 2 ? 1 : 0, L = heroIn('home')(); if (r) { isndEvery('beep', .55, 'beep'); isndEvery('vibe', 1.1, 'vibe') }
      cardShade(g, ['rgba(40,52,80,.42)', 'rgba(20,28,50,.55)', 'rgba(150,156,166,.3)', 'rgba(60,66,84,.36)'][day]);
      if (day === 1) { g.fillStyle = 'rgba(10,14,30,.16)'; for (let i = 0; i < 9; i++) { const x = (h2(i, 1, 57) * 300 + INTRO.A * 6) % 280 - 12, y = (h2(i, 2, 57) * 200 + INTRO.A * 22 * (1 + h2(i, 3, 57))) % 200 - 12; g.fillRect(Math.round(x), Math.round(y), 2, 9) } } // (the rain's shadows running down)
      const time = day === 1 && T > ALARM_TWO[0] ? '07:05' : '07:00', lit = r || T < ALARM_AT + .9 || (day === 1 && T < ALARM_TWO[1] + .9) || (day === 2 && T > ALARM_CHAT);
      phoneNear(g, X + sh, Y, { screen: !lit ? null : day === 2 && T > ALARM_CHAT ? scrLock('07:01', dw + ' ' + dn + ' ОКТ', T - ALARM_CHAT) : r ? scrAlarm(time, dw + ' ' + dn + ' ОКТ', 1) : scrLock(time, dw + ' ' + dn + ' ОКТ') });
      if (lit) cardGlow(g, X + PHONE_W / 2, Y + 50, 60, '150,180,255', r ? .22 : .12);
      handPress(g, L, ...stop(), T, ALARM_AT, .8); if (day === 1) handPress(g, L, ...stop(), T, ALARM_TWO[1], .8) },
    lines: h => [name] } }
// the screen locked: the hour, the day; a message come in (k: how long it has been there: it slides down)
function scrLock(time, day, k) { return (g, sx, sy, sw, sh) => { const gr = g.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#26304e'); gr.addColorStop(1, '#141826'); g.fillStyle = gr; g.fillRect(sx, sy, sw, sh);
  cardTextC(g, time, sx + sw / 2, sy + 16, '#e8ecf4', 2); cardTextC(g, day, sx + sw / 2, sy + 30, '#9aa6c0');
  if (k != null) { const y = sy + 40 - 8 * (1 - Math.min(1, k / .25)); cardRR(g, sx + 2, y, sw - 4, 26, 3, '#e8ecf4'); cardText(g, 'НАЧАЛЬНИК', sx + 5, y + 3, '#30343c'); cardText(g, 'ЖДУ ОТЧЕТ', sx + 5, y + 10, '#50586a'); cardText(g, 'К ДЕСЯТИ.', sx + 5, y + 17, '#50586a') } } }
// ---- the stop at twenty to eight: the 12 as every day, but other people with it each day ----
const FOLK_X = [
  { id: 'folk-7', sex: 'f', h: 16.2, build: .9, skin: 0, hair: [190, 150, 90], cut: 'long', top: [214, 186, 60], topKind: 'jacket', legs: [50, 56, 80], boots: [60, 44, 36] },
  { id: 'folk-8', sex: 'm', h: 17.2, build: 1.1, skin: 1, hair: [176, 176, 176], cut: 'short', top: [96, 84, 70], topKind: 'jacket', legs: [70, 66, 56], boots: [40, 36, 32], age: 'old' },
  { id: 'folk-9', sex: 'm', h: 18.4, build: .95, skin: 3, hair: [30, 26, 24], cut: 'short', top: [60, 90, 70], topKind: 'hoodie', legs: [40, 40, 46], boots: [220, 220, 214] },
  { id: 'folk-10', sex: 'f', h: 16.8, build: 1.05, skin: 2, hair: [90, 50, 36], cut: 'tail', top: [150, 60, 70], topKind: 'coat', legs: [40, 40, 48], boots: [30, 28, 28] },
  { id: 'folk-11', sex: 'f', h: 15.8, build: 1.15, skin: 0, hair: [130, 120, 114], cut: 'short', top: [110, 120, 150], topKind: 'coat', legs: [60, 60, 70], boots: [50, 46, 44], age: 'old', hat: 'beanie', hatCol: [150, 60, 70] }];
// who waits each day: [look, where, boards from..to, faces, an umbrella's colour, a pose and when]
const WEEK_FOLK = [
  [[CARD_FOLK[0], [9, 10.5], .33, .41, 7, null, ['watch', { handL: 'watch', bow: .35 }, 7], [.08, .22]], [CARD_FOLK[2], [28, 11], .41, .49, 6, null, ['phone', { handR: 'phone', handL: 'phone', holdR: 'phone', lit: 1, bow: .4 }, 6], [0, .36]]],
  [[CARD_FOLK[3], [6, 10], .32, .39, 7, [36, 36, 40]], [FOLK_X[0], [27, 11], .39, .46, 6, null, ['hug', { handR: 'hug', handL: 'hug', bow: .3 }, 6], [0, .36]], [FOLK_X[3], [33, 8.6], .46, .52, 6, [170, 50, 60]]],
  [[CARD_FOLK[5], [8, 10], .32, .39, 7, null, ['paper', { handR: 'phone', handL: 'phone', holdR: 'paper', bow: .35 }, 7], [0, .34]], [CARD_FOLK[4], [28, 11], .39, .46, 6, null, ['cup', { handR: 'mouth', holdR: 'cup' }, 6], [.1, .2]], [FOLK_X[2], [33, 8.6], .46, .52, 6, null, ['phone', { handR: 'phone', handL: 'phone', holdR: 'phone', lit: 1, bow: .4 }, 6], [0, .36]]]];
const WEEK_STOP_UNITS = [{ n: 13, frames: 1, make: () => cardShelter(false) }, { n: 3, frames: 1, make: () => cardShelter(true) }, cardStopSign(), cardBusUnit('city', false, CITY_XS, .06, .3, .76, .97, WK, .69),
  cardCarUnit([150, 44, 44], false, .02, .16, WK), cardCarUnit([200, 202, 198], false, .72, .86, WK), ...cardPigeons([[-31, 10.5, 1], [-26.5, 12, -1], [-22.5, 10, 1]], 9, 9, WK).map(U => Object.assign({}, U, { at: (T, u) => (wd() === 0 ? U.at(T, u) : null) })),
  // on the bench: on Tuesday she feeds the pigeons, on Thursday an old man reads his paper
  { n: 2, frames: 2, at: () => (wd() === 0 ? { f: Math.floor(INTRO.A * 1.4) % 2 } : null), make: f => t3shift(cardPerson(CARD_FOLK[1], Object.assign({ chair: { seat: 4.8, lean: .3, bow: .15 } }, f ? { handR: 'out' } : {}), 0), -30, 6.8, 0) },
  { n: 2, frames: 1, at: () => (wd() === 2 ? {} : null), make: () => t3shift(cardPerson(FOLK_X[1], { chair: { seat: 4.8, lean: .3, bow: .3 }, handR: 'phone', handL: 'phone', holdR: 'paper' }, 0), -27, 6.8, 0) },
  ...WEEK_FOLK.flatMap((day, d) => day.map(([L, a, u0, u1, f, umb, ps, pw]) => cardBoarder(L, a, f, u0, u1, 'city', { clock: WK, when: () => wd() === d, extra: umb ? cardUmbrella(umb) : null,
    poses: ps ? [ps] : [], pose: (T, u) => (ps && u > pw[0] && u < pw[1] ? ps[0] : null) }))),
  cardBoarder(heroIn('look'), [18, 8], 6, .53, .61, 'city', { clock: WK, poses: [['phone', { handR: 'phone', handL: 'phone', holdR: 'phone', lit: 1, bow: .4 }, 6], ['hug', { handR: 'hug', handL: 'hug', bow: .3 }, 6], ['yawn', { handR: 'mouth', bow: -.1 }, 6]],
    pose: (T, u) => { const c = wd(); return u > .52 ? null : c === 0 ? 'phone' : c === 1 ? 'hug' : u > .12 && u < .24 ? 'yawn' : null } })];
function weekStop(day) { const [dn, dw] = WEEK_DAYS[day];
  const dur = [6.4, 5.8, 5.2][day]; return { day, O: STREET_O, S: 2, dur, auto: 1, cut: 1, hold: .05, reuse: 'stop', beats: [1], cues: [[.31 * dur, 'hiss'], [.69 * dur, 'hiss']], bed: day === 1 ? [['rain_heavy', .18, 2200]] : [['wind_low', .12, 900]],
    bg: () => cardStreet(false), units: WEEK_STOP_UNITS,
    under(g, T, u) { if (day === 0 && Math.floor(INTRO.A * 1.4) % 2) { const P = (x, n, z) => cardP(this.O, x, n, z, 2); g.fillStyle = '#d8c8a0'; for (let k = 0; k < 6; k++) { const ph = (INTRO.A * 1.4) % 1, [cx, cy] = P(-30 + (h2(k, Math.floor(INTRO.A * 1.4), 50) - .5) * 8, 9 + ph * 3 + h2(k, 2, 50) * 2, 6 * (1 - ph)); g.fillRect(Math.round(cx), Math.round(cy), 1, 1) } } }, // (the crumbs she throws, out in front of her: behind her from here)
    over(g, T, u) {
      if (day === 0) cardShade(g, 'rgba(150,170,200,.14)'); else if (day === 1) { cardShade(g, 'rgba(50,60,90,.24)'); cardRain(g, INTRO.A, .8) } else cardShade(g, 'rgba(204,208,214,.34)');
      cardCalendar(g, dn, dw, '7:40') },
    lines: h => [''] } }
// ---- the desk: the report again, under another name; the hands at it; the cups and the notes piling up ----
const DESK_NAMES = ['ОТЧЕТ ФИНАЛ', 'ФИНАЛЬНЫЙ ФИНАЛ', 'ФИНАЛОЧКА'], DESK_TIMES = ['14:12', '16:40', '19:03'];
const DESK_NOTES = [[6.5, 13, [240, 220, 110]], [-5.5, 12.4, [140, 200, 150]], [9.6, 8.6, [150, 190, 236]], [-12.6, 9.4, [236, 150, 170]], [3, 12.8, [240, 220, 110]], [-9, 12.6, [240, 200, 120]], [12, 11.6, [236, 150, 170]]]; // (x, z on the partition)
const DESK_MUGS = [[-8.8, 19.6], [-10.6, 21.2], [-12.4, 19]];
function weekDesk(day) { const last = day === 2;
  return { day, O: REP_O, S: REP_S, dur: [2.8, 2.5, 3.8][day], auto: 1, cut: 1, hold: last ? .6 : .05, reuse: 'desk', beats: [last ? .05 : 1], bed: [['hum', .25, 600]],
    bg: reportSet,
    units: [{ n: 15, frames: 6, at: T => ({ f: Math.floor(T * 9) % 4 }), make: reportHands },
      { n: 19, frames: 4, at: () => ({ f: wd() + 1 }), make: f => { const M = T3(); for (let k = 0; k < f; k++) { const [x, n] = DESK_MUGS[k]; t3cyl(M, x, n, .95, 7.4, 9.2, [[236, 232, 222], [200, 80, 70], [90, 120, 170]][k], { topCol: [70, 50, 34] }) } return M } }],
    over(g, T) { const P = (x, n, z) => cardP(REP_O, x, n, z, REP_S), [x0, y0, w, h] = repGlass(P); isndEvery('k', .11, 'key'); repCal(g, P, day + 1);
      for (const [x, z, col] of DESK_NOTES.slice(0, [2, 4, 7][day])) { const a = P(x, 28.8, z + 1), b = P(x + 2, 28.8, z - .8); g.fillStyle = crgb(col); g.fillRect(Math.round(a[0]), Math.round(a[1]), Math.round(b[0] - a[0]), Math.round(b[1] - a[1])); g.fillStyle = crgb(cmul(col, .6)); for (let i = 0; i < 3; i++) g.fillRect(Math.round(a[0]) + 3, Math.round(a[1]) + 4 + i * 5, Math.round(b[0] - a[0]) - 8 + (i % 2) * 2, 1) }
      g.fillStyle = '#eef2f6'; g.fillRect(x0, y0, w, h); g.fillStyle = '#466ea8'; g.fillRect(x0, y0, w, 7); cardText(g, DESK_NAMES[day], x0 + 3, y0 + 1, '#ffffff');
      const n = Math.floor(30 + T * 70); for (let i = 0; i < 6; i++) { const len = Math.max(0, Math.min(w - 10 - (i * 13 % 23), n - i * (w - 10))); if (len > 0) { g.fillStyle = '#a4acba'; g.fillRect(x0 + 3, y0 + 11 + i * 7, len, 2) } }
      cardText(g, DESK_TIMES[day], x0 + w - cardTextW('00:00') - 2, y0 + h - 6, '#8a90a0');
      { const [sx, sy] = P(0, 24, 9); cardGlow(g, sx, sy, 60, '200,220,255', .1) } cardShade(g, ['rgba(60,76,110,.1)', 'rgba(50,60,96,.18)', 'rgba(30,36,70,.3)'][day]) },
    lines: h => [last ? 'Работа — дом. Работа — дом.' : ''] } }
const WEEK_SHOTS = [0, 1, 2].flatMap(d => [weekAlarm(d), weekStop(d), weekDesk(d), evening(d + 1, d === 2 ? { wear: 'office' } : {}), bedNight(d + 1, { dur: [2.8, 2.6, 2.4][d] })]); // (Thursday: asleep over the laptop still in the day's clothes, and so to bed)

// ======================== FRIDAY: the alarms slept through; forty minutes late; «Суббота и воскресенье — в офисе»; the evening, the night ========================
// ---- 1. the bedside table in daylight: three alarms gone by unheard, 08:04; the boss: «Ты где?»; up (the player) ----
const LATE_PING = 1.3, LATE_UP = 2.2;
// the screen locked at 08:04: the alarms missed (struck through), the boss's message sliding in k seconds ago
function scrLate(k) { return (g, sx, sy, sw, sh) => { const gr = g.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#26304e'); gr.addColorStop(1, '#141826'); g.fillStyle = gr; g.fillRect(sx, sy, sw, sh);
  cardTextC(g, '08:04', sx + sw / 2, sy + 12, '#ffb0a0', 2); cardTextC(g, 'ПТ 17 ОКТ', sx + sw / 2, sy + 26, '#9aa6c0');
  ['7:00', '7:05', '7:10'].forEach((t, i) => { const y = sy + 36 + i * 9, w = cardTextW(t); cardRR(g, sx + 4, y - 1, sw - 8, 8, 2, '#2c3450'); g.fillStyle = '#8a94ac'; g.fillRect(sx + 7, y + 1, 3, 3); g.fillRect(sx + 8, y, 1, 1); // (a bell)
    cardText(g, t, sx + sw - 7 - w, y + 1, '#8a94ac'); g.fillStyle = '#d05a4a'; g.fillRect(sx + sw - 8 - w, y + 3, w + 2, 1) });
  if (k > 0) { const y = sy + 64 - 8 * (1 - Math.min(1, k / .25)); cardRR(g, sx + 2, y, sw - 4, 20, 3, '#e8ecf4'); cardText(g, 'НАЧАЛЬНИК', sx + 5, y + 3, '#30343c'); cardText(g, 'ТЫ ГДЕ?', sx + 5, y + 11, '#b03a30') } } }
const SHOT_FRIALARM = { day: 4, O: [128, 150], S: 4, dur: 3.6, auto: 1, cut: 1, hold: .1, reuse: 'stand', beats: [0, .35], bed: [], cues: [[LATE_PING, 'ping']],
  acts: [{ at: LATE_UP, kind: 'tap', hint: 'ВСТАТЬ', wait: 7, snd: 'click', spot: () => [98 + 3 + (PHONE_W - 6) / 2, 34 + 8 + 64 + 10] }],
  bg: standSet, units: [],
  over(g, T) { const X = 98, Y = 34, L = heroIn('home')(), k = T - LATE_PING, sh = k > 0 && k < .5 && Math.floor(INTRO.A * 28) % 2 ? 1 : 0; if (k > 0 && k < .6) isndEvery('vibe', 1.1, 'vibe');
    cardShade(g, 'rgba(200,204,212,.18)'); // (broad grey daylight already: it is late)
    phoneNear(g, X + sh, Y, { screen: scrLate(k) }); cardGlow(g, X + PHONE_W / 2, Y + 50, 60, '150,180,255', .12);
    handPress(g, L, X + 3 + (PHONE_W - 6) / 2, Y + 8 + 64 + 10, T, LATE_UP, 1.2) },
  lines: h => ['Пятница.', `${h.id === 'dasha' ? 'Проспала' : 'Проспал'}.`] };
// ---- 2. the office at twenty to ten: the door, the coat on the stand in a hurry; the boss waiting at the hero's desk, arms folded ----
const LATE_HERO = cardActor(heroIn('look'), [[.5, -40, 7.5, 2], [1.3, -29, 7.5, 2], [1.9, -28.6, 15.6, 6], [2.9, -28.6, 15.6, 6]], { clock: SEC, enter: 1, exit: 1, fadeIn: 0, fadeOut: 0, clip: ofThrough(OF_O, 3),
  poses: [['hang', { handR: 'out' }, 6]], pose: T => (T > 2 && T < 2.8 ? 'hang' : null) });
const LATE_HERO2 = cardActor(heroIn('office'), [[2.9, -28.6, 15.6, 6], [3.1, -28.6, 15.6, 4], [3.4, -28.6, 18.2, 2], [4.6, -14, 18.2, 0], [5.8, -14, 31, 2], [6.9, -4.6, 31, 2]], { clock: SEC, enter: 1, fadeIn: 0,
  poses: [['down', { bow: .35 }, 2]], pose: T => (T > 7.4 && T < 12.4 ? 'down' : null) });
const LATE_BOSS = cardActor(OFFICE_BOSS, [[0, 6.6, 31, 6]], { clock: SEC, poses: [['arms', { handR: 'hug', handL: 'hug' }, 6], ['watch', { handL: 'watch', bow: .3 }, 6], ['you', { handR: 'point' }, 6]],
  pose: T => (T > 7.2 && T < 8.6 ? 'watch' : T > 9 && T < 12.2 ? 'you' : 'arms') });
const LATE_SAY = [['ДЕВЯТЬ СОРОК.', 7.2, 8.7], ['ОТРАБОТАЕШЬ В СУББОТУ.', 9, 10.6], ['И В ВОСКРЕСЕНЬЕ.', 10.8, 12.3]], LATE_OK = 12.5;
const SHOT_LATE = {
  O: OF_O, dur: 15, auto: 1, live: 1, cut: 1, beats: [.02], bed: [['hum', .22, 500]], cues: [[.6, 'door'], [2.2, 'thud']],
  acts: [{ at: LATE_OK, kind: 'tap', hint: 'ХОРОШО', wait: 9, spot: () => cardP(OF_O, -4.6, 31, 21) }],
  bg: officeSet,
  under(g, T) { officeUnder(g, this.O, 3, T, 0, 9 + 40 / 60 + T / this.dur * 2 / 60, ['17', 'ПТ'], 0) },
  units: [ofDoor([[.3, 2.1]]), ofRack(T => [1, 1, T > 2.7]), ofDeskL, ofDeskR, ofPapers(() => 2), ofMugs(() => 0), ofHeroDesk(OF_HERO_SIT, () => 'empty'),
    cardSitter(OF_LENA, -12, 13.6, 4, Object.assign({ look: atDesk(0, .3, 0, { look: -1 }), boss: atDesk(0, .3, 0, { look: .6 }) }, TYPING(.5, .2)), T => (T > .6 && T < 2.4 ? 'look' : T > 7.2 && T < 13.6 ? 'boss' : typeF(T + .3))),
    cardSitter(OF_OLEG, 15, 13.6, 4, Object.assign({ boss: atDesk(0, .3, 0, { look: -.6 }) }, TYPING(.55, .15)), T => (T > 9 && T < 12.6 ? 'boss' : typeF(T, 5))),
    LATE_BOSS, LATE_HERO, LATE_HERO2],
  over(g, T) { const P = (x, n, z) => cardP(this.O, x, n, z); cardShade(g, 'rgba(60,76,110,.1)'); ofGlow(g, P, -12, 12.6); ofGlow(g, P, 15, 12.6);
    for (const [t, a, b] of LATE_SAY) saidBy(g, P, t, 6.6, 31, 18.8, T, a, b); saidBy(g, P, '...ХОРОШО.', -4.6, 31, 18, T, LATE_OK + .1, LATE_OK + 1.4); saidBy(g, P, 'ВОТ И ЛАДНО.', 6.6, 31, 18.8, T, LATE_OK + 1.6, LATE_OK + 2.5) },
  lines: () => [] };
// ---- 3. the evening, the night: home late again, the series on; to bed near one ----
const SHOT_FRIEVE = evening(4, { beats: [0], lines: () => [] });
const SHOT_FRINIGHT = bedNight(4, { dur: 2.4, down: 9 });
const FRI_SHOTS = [SHOT_FRIALARM, SHOT_LATE, SHOT_FRIEVE, SHOT_FRINIGHT];

// ======================== SATURDAY: the alarm, the stop, the 12 let go, some other bus ========================
// a stop as a shot of its own: the buses that come (kind, in over ua..ub, stand, out over uc..ud), the cars, the people; the morning's light
function stopShot(o) { const buses = o.buses || [], cars = o.cars || [];
  return Object.assign({ O: STREET_O, S: 2, auto: 1, live: 0, bed: [['wind_low', .14, 900]],
    bg: () => cardStreet(false),
    units: [{ n: 13, frames: 1, make: () => cardShelter(false) }, { n: 3, frames: 1, make: () => cardShelter(true) }, cardStopSign(),
      ...buses.map(([k, ua, ub, uc, ud, dc]) => cardBusUnit(k, false, k === 'city' ? CITY_XS : PAZ_XS, ua, ub, uc, ud, null, dc)), ...cars.map(([col, u0, u1]) => cardCarUnit(col, false, u0, u1)), ...(o.people || [])],
    under(g, T, u) { for (const [kind, ua, ub, uc, ud] of buses) if (kind === 'paz') busSmoke(g, (x, n, z) => cardP(this.O, x, n, z, 2), cardBusX(u, PAZ_XS, ua, ub, uc, ud), INTRO.A) }, // (behind the shelter)
    over(g, T, u) { const P = (x, n, z) => cardP(this.O, x, n, z, 2);
      cardShade(g, 'rgba(176,182,196,.18)'); if (o.post) o.post.call(this, g, T, u, P); cardCalendar(g, '18', 'СБ', '7:40') } }, o) }
const SAT_POSES = [['hug', { handR: 'hug', handL: 'hug', bow: .2 }, 6], ['away', { handR: 'hug', handL: 'hug', bow: .35, look: -.5 }, 5], ['look', { bow: -.05 }, 0]];
const pron = h => (h.id === 'dasha' ? ['Её', 'неё'] : ['Его', 'него']);
// ---- 1. the 12 comes, its doors open before the hero; nobody moves; it goes without them ----
const SHOT_SATSTOP = stopShot({ dur: 8, cut: 1, beats: [0, .56], cues: [[1.6, 'hiss'], [3.7, 'hiss']], buses: [['city', .04, .17, .53, .66, .46]], cars: [[[120, 130, 150], .7, .84]],
  people: [cardBoarder(FOLK_X[4], [9, 10.5], 6, .26, .36, 'city', { clock: WK, base: { handR: 'carry', holdR: 'bag' } }),
    cardActor(heroIn('look'), [[0, 18, 8, 6]], { clock: WK, sortN: 8, poses: SAT_POSES, pose: (T, u) => (u > .22 && u < .5 ? 'away' : 'hug') })],
  lines: () => [] });
// ---- 2. another, the little one, the first that comes: its door open; the hero goes to it (the player) and in; it goes ----
const BOARD_AT = 2.6, BOARD = [2.8, 3.8];
const SHOT_SATPAZ = stopShot({ dur: 8.4, cut: 1, beats: [0, (BOARD[0] + .2) / 8.4], cues: [[2.1, 'hiss'], [BOARD[1] + .5, 'hiss']], buses: [['paz', .02, .22, .6, .84, (BOARD[1] + .5) / 8.4]],
  acts: [{ at: BOARD_AT, kind: 'tap', hint: 'СЕСТЬ', wait: 9, spot: () => cardP(STREET_O, STOP_X, 19, 10, 2) }],
  people: [cardBoarder(heroIn('look'), [18, 8], 0, BOARD[0], BOARD[1], 'paz', { clock: SEC, keys: [[0, 18, 8, 6], [1.4, 18, 8, 6], [1.7, 18, 8, 0]], poses: SAT_POSES, pose: T => (T < 1.4 ? 'hug' : T < BOARD_AT ? 'look' : null) })],
  lines: h => ['Подходит какой-то другой.', `${h.name} садится.`] });
const SAT_SHOTS = [weekAlarm(3), SHOT_SATSTOP, SHOT_SATPAZ];

// ======================== THE BUS: slowly out of the town, stop by stop; the calls sent away, the phone held off, the forest ========================
// the bus's board of its stops (amber letters on black, hung over the aisle, in the same place in every shot): the next stop, at the end «Конечная»
// (between two of the poles, x 4.5 and 28.5, clear of both)
const RIDE_STOPS = ['ЗАВОДСКАЯ', 'РЫНОК', 'ПОЛИКЛИНИКА', 'ГАРАЖИ', 'ПОС. ЛЕСНОЙ', 'ДАЧИ', 'ЛЕСХОЗ', 'СТУДЕНЫЙ КЛЮЧ'], RB_X = 7, RB_W = 19;
const rideBoardUnit = () => ({ n: 9, frames: 1, make: () => { const M = T3(), dark = [34, 34, 38], x0 = RB_X; for (const x of [x0 + 1, x0 + RB_W - 1]) t3line(M, [x, 9, 31], [x, 9, 36], [90, 90, 96]); t3box(M, x0, 8.6, 28, x0 + RB_W, 9.4, 31, dark, { tex: (x, n, z, c) => (n < 8.7 && x > x0 + .4 && x < x0 + RB_W - .4 && z > 28.4 && z < 30.6 ? [10, 8, 6] : c) }); return M } });
function rideBoard(g, P, text, blink) { const a = P(RB_X + .4, 8.6, 30.6), b = P(RB_X + RB_W - .4, 8.6, 28.4), x0 = Math.round(a[0]), y0 = Math.round(a[1]), w = Math.round(b[0] - a[0]), h = Math.round(b[1] - a[1]); if (blink && Math.floor(INTRO.A * 2) % 2) return;
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); const tw = cardTextW(text), sx = tw < w - 4 ? x0 + (w - tw) / 2 : x0 + w - ((INTRO.A * 22) % (tw + w)); cardText(g, text, sx, y0 + Math.round((h - 5) / 2), '#ffb030');
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = y0; y < y0 + h; y += 2) g.fillRect(x0, y, w, 1); g.restore(); cardGlow(g, x0 + w / 2, y0 + h / 2, w * .6, '255,170,60', .08) }
// how fast the bus goes (0..1) at the moment u of a shot whose stops are at the moments `stops`: easing to each, standing, easing off
const rideSpeed = (u, stops, w = .07) => 1 - stops.reduce((a, s) => Math.max(a, bump(u, s - 2 * w, s - w * .5, s + w * .5, s + 2 * w)), 0);
function rideGoneAt(u, dur, stops) { let d = 0; const n = 160; for (let i = 0; i < n; i++) d += rideSpeed((i + .5) / n * u, stops) * u / n; return d * dur }
// ---- the bus inside, near the whole of it: who is in it (RIDE_FOLK's [k, the moment they get off, or null: stays, or -1: gone]), its
// stops (the board's names before each), the town or the country in its windows (stage from .. to) ----
function rideInterior(o) { const stops = o.stops, gone = (u, dur) => rideGoneAt(u, dur, stops), end = rideGoneAt(1, o.dur, stops), stageAt = w => o.stage[0] + (o.stage[1] - o.stage[0]) * clamp(w / end, 0, 1);
  const sitting = o.folk.filter(([, g]) => g !== -1).map(([k, g]) => { const [i, xr, win] = RIDE_FOLK[k]; return cardRider(CARD_FOLK[i], xr, win, () => Object.assign({}, RIDE_DO[k], { chair: Object.assign({ seat: 5.2, lean: .2, bow: RIDE_DO[k].bow || 0 }, RIDE_DO[k].chair) }), 1, { at: (T, u) => (g != null && u > g - .015 ? null : {}) }) });
  const leaving = o.folk.filter(([, g]) => g != null && g >= 0).map(([k, g]) => { const [i, xr, , dx] = RIDE_FOLK[k], g0 = g - .015, x0 = xr + 3.4, t1 = g0 + .03 + Math.abs(dx - x0) / 70;
    return cardActor(CARD_FOLK[i], [[g0, x0, 7, dx > x0 ? 2 : 6], [g0 + .03, x0, 7, dx > x0 ? 2 : 6], [t1, dx, 7, 4], [t1 + .2, dx, -24, 4]], { enter: 1, exit: 1, fadeIn: 0, sortN: 2, base: RIDE_CARRY[k] ? { handR: 'carry', holdR: RIDE_CARRY[k] } : null }) });
  return Object.assign({}, CARD_RIDE, { auto: 1, cut: 1, bed: [['engine', .5, 150]], cues: stops.map(s => [s * o.dur, 'hiss']),
    shake: T => (rideSpeed(T / o.dur, stops) < .3 ? [0, 0] : [0, h2(Math.floor(T * 2.6), 1, 81) < .25 ? 1 : 0]),
    units: [RIDE_POLES, rideBoardUnit(), cardRider(heroIn('look'), 12, true, () => ({ chair: { seat: 5.2, lean: .25, bow: .3 }, handR: 'lap', handL: 'lap', look: .6 })), ...sitting, ...leaving],
    under(g, T, u) { cardOutside(g, (x, n, z) => cardP(this.O, x, n, z), T, stageAt, 0, gone(u, this.dur), .36, 1) },
    over(g, T, u) { const P = (x, n, z) => cardP(this.O, x, n, z); cardShade(g, 'rgba(40,46,60,.08)'); const i = stops.filter(s => u > s + .02).length; rideBoard(g, P, 'СЛЕДУЮЩАЯ: ' + o.names[i]) } }, o) }
// ---- the window, near: the country going by (the far line, the middle, the roadside), stopping at a stop (its name on its post) ----
const WIN_X = 22, WIN_Y = 14, WIN_W = 212, WIN_H = 108, WIN_HZ = WIN_Y + 63;
// what the road goes through at a distance w: 0 the town, 1 its edges, 2 the fields, 3 the villages, 4 the forest (in between: a mixture)
const winStage = w => (w < 600 ? 0 : w < 1000 ? (w - 600) / 400 : w < 1800 ? 1 : w < 2200 ? 1 + (w - 1800) / 400 : w < 2500 ? 2 : w < 2800 ? 2 + (w - 2500) / 300 : w < 3100 ? 3 : w < 3400 ? 3 + (w - 3100) / 300 : 4);
const winType = (w, i, s) => { const st = winStage(w), b = Math.floor(st); return Math.min(4, b + (h2(i, 77, s) < st - b ? 1 : 0)) };
function winOutside(g, W, v, stop) { const X0 = WIN_X, Y0 = WIN_Y, X1 = WIN_X + WIN_W, Y1 = WIN_Y + WIN_H, H = WIN_HZ, rr = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) };
  const st = winStage(W), sky = g.createLinearGradient(0, Y0, 0, H); sky.addColorStop(0, '#94a6bc'); sky.addColorStop(1, cmixS('#cfd2cc', '#d8dccc', clamp(st - 1, 0, 1))); g.fillStyle = sky; g.fillRect(X0, Y0, WIN_W, H - Y0);
  for (let i = 0; i < 4; i++) { const x = X0 + ((h2(i, 1, 91) * 400 - W * .02) % 400 + 400) % 400 - 60; rr(x, Y0 + 6 + i * 7, 50 + h2(i, 2, 91) * 40, 4, 'rgba(236,238,240,.45)') } // (the clouds, hardly moving)
  // the far line (an eighth as fast, seen further ahead to the right)
  for (let c = Math.floor((W * .06) / 7) - 1; c < Math.floor((W * .06 + WIN_W) / 7) + 2; c++) { const x = X0 + c * 7 - W * .06, t = winType((c * 7 - WIN_W / 2) / .06 + 300, c, 1), r = h2(c, 3, 93); // (its kind fixed by its place: seen further ahead)
    if (t === 0) { const h = 16 + r * 32; rr(x, H - h, 7, h, '#8a94a4'); for (let y = H - h + 3; y < H - 2; y += 4) rr(x + 2, y, 1, 1, '#a6b0be'); if (r > .85) rr(x + 3, H - h - 6, 1, 6, '#7a8494') }
    else if (t === 1) { const h = 9 + r * 14; rr(x, H - h, 7, h, '#8e96a2'); if (c % 9 === 0) { rr(x + 2, H - h - 26, 3, 26, '#b07a6a'); for (let k = 0; k < 4; k++) rr(x + 2, H - h - 26 + k * 7, 3, 2, '#d8d6d2'); for (let k = 0; k < 4; k++) { const a = (INTRO.A * .15 + k / 4) % 1; g.fillStyle = `rgba(226,228,230,${.5 * (1 - a)})`; g.beginPath(); g.arc(x + 4 + a * 18, H - h - 30 - a * 10, 2 + a * 4, 0, TAU); g.fill() } } }
    else if (t === 4) { const h = 10 + r * 9; g.fillStyle = r > .5 ? '#5a7262' : '#647c6a'; g.beginPath(); g.moveTo(x + 3.5, H - h); g.lineTo(x - 2, H); g.lineTo(x + 9, H); g.fill() }
    else { const h = 3 + 3 * Math.sin(c * .35) + 2 * Math.sin(c * .13 + 1); rr(x, H - h, 7, h, '#8e9c86'); if (t === 3 && r > .8) { rr(x + 1, H - h - 4, 5, 4, '#9a8a7a'); rr(x + 1, H - h - 6, 5, 2, '#a07060') } } }
  // the ground from the far line to the road
  // (in strips, each of the kind of the ground where it is along the road: the pavement giving way to the verge, to the fields)
  const along = (x, p) => W + (x - X0 - WIN_W / 2) / p;
  for (let x = X0; x < X1; x += 3) { const s = winStage(along(x + 1.5, .6)), a = clamp((s - .5) * 2, 0, 1), b = clamp((s - 1.5) * 2, 0, 1), d = clamp(s - 3, 0, 1);
    for (let y = H; y < Y1; y += 3) { const k = (y - H) / (Y1 - H), town = k > .82 ? [140, 140, 138] : [154, 154, 152], edge = cmix([138, 138, 118], [122, 122, 102], k), field = cmix(cmix([154, 154, 104], [124, 122, 82], k), cmix([122, 122, 84], [94, 94, 64], k), d);
      rr(x, y, 3, 3, crgb(cmix(cmix(town, edge, a), field, b))) } }
  for (let i = 0; i < 40; i++) { const p = .3 + h2(i, 6, 95) * .6, x = X0 + ((h2(i, 5, 95) * 600 - W * p) % 600 + 600) % 600 - 40, s = winStage(along(x, p)), y = H + 3 + h2(i, 7, 95) * (Y1 - H - 6); if (s > .6) rr(x, y, 3 + v * 3, 1, s > 3.5 ? '#c8822e' : '#6a6a48') } // (the furrows, the leaves going by)
  for (let x = X0 - (W % 24); x < X1; x += 24) if (winStage(along(x, 1)) < .5) rr(x, Y1 - 9, 1, 9, '#7a7a78'); // (the pavement's slabs)
  // the middle (a third as fast)
  for (let c = Math.floor((W * .3) / 26) - 1; c < Math.floor((W * .3 + WIN_W) / 26) + 2; c++) { const x = X0 + c * 26 - W * .3, t = winType((c * 26 - WIN_W / 2) / .3 + 100, c, 2), r = h2(c, 8, 97), r2 = h2(c, 9, 97), b = H + 4;
    if (t === 0) { const h = 34 + r * 30, col = ['#c8b49a', '#a8aab0', '#c49a94', '#b4b8a4'][Math.floor(r2 * 4)]; rr(x, b - h, 24, h, col); rr(x + 23, b - h, 1, h, cmixS(col, '#303030', .25));
      for (let y = b - h + 4; y < b - 10; y += 6) for (let k = 0; k < 4; k++) rr(x + 2 + k * 6, y, 3, 3, h2(c * 31 + y, k, 99) < .15 ? '#d8d0b0' : '#5c6878'); rr(x, b - 8, 24, 3, ['#c03a30', '#3a6ab0', '#3a9a5a'][c % 3]); rr(x + 3, b - 7, 18, 1, '#e8e6e0');
      if (r2 > .4) { const cc = ['#a83a32', '#d8d8d4', '#3a4a6a', '#5a6a4a'][c % 4]; rr(x + 2, b + 6, 18, 5, cc); rr(x + 5, b + 3, 11, 4, cc); rr(x + 6, b + 4, 4, 2, '#5a6878'); rr(x + 11, b + 4, 4, 2, '#5a6878'); rr(x + 4, b + 10, 3, 2, '#222'); rr(x + 15, b + 10, 3, 2, '#222') } // (a car by the kerb)
      if (h2(c, 13, 97) < .4) { const px = x + 20, pc = ['#5a4a6a', '#8a3a3a', '#3a5a7a'][c % 3]; rr(px, b - 1, 2, 4, '#2e2e36'); rr(px - 1, b - 6, 4, 5, pc); rr(px, b - 8, 2, 2, '#d8a888') } } // (someone on the pavement)
    else if (t === 1) { if (r < .5) { rr(x, b - 13, 25, 13, '#9a9c9e'); for (let k = 0; k < 3; k++) { rr(x + 2 + k * 8, b - 10, 6, 10, k % 2 ? '#8a5a40' : '#6a7a8a'); rr(x + 2 + k * 8, b - 10, 6, 1, '#5a4a3e') } rr(x, b - 14, 25, 1, '#6a6a6c') }
      else if (r < .8) { rr(x, b - 9, 26, 9, '#b4b2aa'); for (let k = 0; k < 26; k += 6.5) rr(x + k, b - 9, 1, 9, '#8a8880') } else { rr(x - 4, b - 24, 32, 24, '#8a98a6'); rr(x - 4, b - 26, 32, 2, '#6a7686') } }
    else if (t === 2) { if (r < .25) { g.fillStyle = '#c8a660'; g.beginPath(); g.ellipse(x + 13, b - 2, 7, 6, 0, Math.PI, TAU); g.fill(); rr(x + 6, b - 2, 14, 2, '#a88a4a') } else if (r < .4) { rr(x + 12, b - 14, 2, 14, '#5a4632'); cardDisc(g, x + 13, b - 18, 7, '#c88a3a'); cardDisc(g, x + 11, b - 20, 4, '#e0a84a') } }
    else if (t === 3) { if (r < .65) { const wc = ['#8a6248', '#7a8a6a', '#a07a58'][Math.floor(r2 * 3)], rf = r2 > .5 ? '#a84a3a' : '#4a7a5a'; rr(x + 2, b - 14, 20, 14, wc); for (let y = b - 12; y < b; y += 3) rr(x + 2, y, 20, 1, cmixS(wc, '#000000', .2)); g.fillStyle = rf; g.beginPath(); g.moveTo(x, b - 14); g.lineTo(x + 12, b - 23); g.lineTo(x + 24, b - 14); g.fill(); rr(x + 8, b - 11, 6, 5, '#cfe0e8'); rr(x + 10, b - 11, 1, 5, '#8a6248') }
      for (let k = 0; k < 26; k += 3) rr(x + k, b - 5, 1, 5, '#a8987c'); rr(x, b - 4, 26, 1, '#a8987c') }
    else { if (r < .55) { g.fillStyle = r < .3 ? '#3e5a46' : '#4a6a50'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + 13, b - 44 + k * 10); g.lineTo(x + 3 - k * 2, b - 26 + k * 10); g.lineTo(x + 23 + k * 2, b - 26 + k * 10); g.fill() } rr(x + 12, b - 6, 2, 6, '#4a3a2a') }
      else { rr(x + 12, b - 36, 2, 36, '#e8e6de'); for (let y = b - 34; y < b; y += 5) rr(x + 12, y, 2, 1, '#3a3a36'); for (const [dx, dy, rad] of [[0, -38, 7], [-5, -32, 5], [5, -30, 6]]) cardDisc(g, x + 13 + dx, b + dy, rad, h2(c, dx + 9, 98) < .5 ? '#e0b040' : '#d08a30') } } }
  // the roadside (as fast as the bus): lamps in the town, poles and their wires in the country, trunks close in the forest; the stop
  const poles = []; for (let c = Math.floor(W / 96) - 1; c < Math.floor((W + WIN_W) / 96) + 2; c++) { const x = X0 + c * 96 - W, t = winType(c * 96 - WIN_W / 2, c, 3), r = h2(c, 11, 101); poles.push([x, t]);
    for (let gh = 0; gh <= (v > .5 ? 1 : 0); gh++) { const ox = gh * v * 2, a = gh ? .2 : 1; g.globalAlpha = a;
      if (t === 0) { rr(x + ox, Y0 + 18, 3, Y1 - Y0 - 18, '#3a3e46'); rr(x + ox - 8, Y0 + 18, 11, 2, '#3a3e46'); rr(x + ox - 10, Y0 + 19, 5, 3, '#d8d4c4') }
      else if (t === 4) { rr(x + ox - 4, Y0, 9, WIN_H, '#3a3428'); rr(x + ox - 4, Y0, 2, WIN_H, '#4e463a'); if (r > .5) { rr(x + ox + 30, Y0, 6, WIN_H, '#e4e2da'); for (let y = Y0 + 4; y < Y1; y += 9) rr(x + ox + 30, y, 6, 2, '#2e2e2a') } }
      else { rr(x + ox, Y0 + 8, 3, Y1 - Y0 - 8, '#5a4632'); rr(x + ox - 7, Y0 + 12, 17, 2, '#5a4632') } g.globalAlpha = 1 } }
  g.strokeStyle = 'rgba(40,40,44,.7)'; g.lineWidth = 1; for (let i = 0; i + 1 < poles.length; i++) { const [xa, ta] = poles[i], [xb, tb] = poles[i + 1]; if (ta === 0 || ta === 4 || tb === 0 || tb === 4) continue;
    for (const dy of [12, 16]) { g.beginPath(); g.moveTo(xa + 1, Y0 + dy); g.quadraticCurveTo((xa + xb) / 2, Y0 + dy + 9, xb + 1, Y0 + dy); g.stroke() } } // (the wires sagging pole to pole)
  if (stop) { const x = X0 + stop[0] - W; if (x > X0 - 120 && x < X1 + 40) { rr(x - 40, Y1 - 52, 80, 4, '#4a4e56'); rr(x - 40, Y1 - 48, 80, 1, '#2e3238'); rr(x - 38, Y1 - 47, 76, 26, 'rgba(180,206,222,.16)'); rr(x - 38, Y1 - 22, 76, 1, '#5a5e66'); for (const px of [-38, -1, 36]) rr(x + px, Y1 - 48, 2, 48, '#5a5e66'); rr(x - 24, Y1 - 18, 48, 3, '#8a6a4a'); for (const px of [-20, 20]) rr(x + px, Y1 - 15, 2, 15, '#5a5e66');
    const sw = cardTextW(stop[1]) + 6; rr(x + 44, Y1 - 60, 2, 60, '#6a6e76'); rr(x + 45 - sw / 2, Y1 - 70, sw, 11, '#f0ece0'); rr(x + 45 - sw / 2, Y1 - 70, sw, 2, '#3a6ab0'); cardText(g, stop[1], x + 48 - sw / 2, Y1 - 67, '#2a4a8a') } } } // (the stop: its shelter, its sign)
// the window's frame and the bus's side round it, the seat's back below with its handle, the hero's face faint in the glass
function winFrame(g, L) { g.fillStyle = '#c6c0b0'; g.fillRect(0, 0, CARD.W, WIN_Y); g.fillRect(0, 0, WIN_X, CARD.H); g.fillRect(WIN_X + WIN_W, 0, CARD.W, CARD.H); g.fillRect(0, WIN_Y + WIN_H, CARD.W, CARD.H);
  g.fillStyle = '#b0aa9a'; for (let x = 6; x < CARD.W; x += 40) g.fillRect(x, WIN_Y + WIN_H + 4, 1, 1); g.strokeStyle = '#2a2a2e'; g.lineWidth = 3; g.strokeRect(WIN_X - 1.5, WIN_Y - 1.5, WIN_W + 3, WIN_H + 3); g.lineWidth = 1;
  g.fillStyle = '#2a2a2e'; g.fillRect(WIN_X, WIN_Y + 24, WIN_W, 3); g.fillStyle = '#8a8e96'; g.fillRect(WIN_X + WIN_W / 2 - 8, WIN_Y + 22, 16, 2); // (the vent's sill, its catch)
  g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.moveTo(WIN_X + 30, WIN_Y + 27); g.lineTo(WIN_X + 70, WIN_Y + 27); g.lineTo(WIN_X + 20, WIN_Y + WIN_H); g.lineTo(WIN_X - 20, WIN_Y + WIN_H); g.fill(); // (the light on the glass)
  g.save(); g.globalAlpha = .08; cardDisc(g, WIN_X + 46, WIN_Y + 62, 11, crgb(L.hair)); g.fillStyle = crgb(L.top); g.beginPath(); g.ellipse(WIN_X + 46, WIN_Y + WIN_H + 10, 34, 30, 0, Math.PI, TAU); g.fill(); g.restore(); // (the hero faint in the glass)
  const seat = [66, 78, 118]; for (let y = 132; y < CARD.H; y++) for (let x = 0; x < CARD.W; x += 2) { g.fillStyle = h2(x, y, 103) < .06 ? '#76465a' : h2(x >> 1, y >> 1, 104) < .2 ? crgb(cmul(seat, .86)) : crgb(seat); g.fillRect(x, y, 2, 1) }
  g.fillStyle = '#20242e'; g.fillRect(0, 131, CARD.W, 1); g.fillStyle = '#c8ccd2'; g.fillRect(60, 126, 136, 4); g.fillStyle = '#eef0f4'; g.fillRect(60, 126, 136, 1); g.fillStyle = '#8a8e96'; g.fillRect(60, 129, 136, 1); for (const x of [62, 192]) { g.fillStyle = '#9a9ea6'; g.fillRect(x, 126, 2, 8) } }
// a shot at the window: the distance gone at its moments (going at vmax, easing to its stop and off again), the stop's place
function windowShot(o) { const n = 300, Wt = [o.W0]; let v = 0; const sp = u => rideSpeed(u, o.stops ? [o.stops[0] / o.dur] : [], .09);
  for (let i = 1; i <= n; i++) Wt.push(Wt[i - 1] + o.vmax * sp((i - .5) / n) * o.dur / n);
  const Wat = T => { const k = clamp(T / o.dur, 0, 1) * n, i = Math.floor(k); return Wt[i] + (Wt[Math.min(n, i + 1)] - Wt[i]) * (k - i) }, stopAt = o.stops ? [Wat(o.stops[0]) + WIN_W * .42, o.stops[1]] : null;
  return Object.assign({ O: [128, 150], S: 4, auto: 1, cut: 1, hold: .05, beats: [0], bed: [['engine', .45, 140]], cues: o.stops ? [[o.stops[0] - .4, 'hiss'], [o.stops[0] + .9, 'hiss']] : [],
    bg: () => T3(), units: [],
    over(g, T) { const sh = sp(T / o.dur) > .3 && h2(Math.floor(INTRO.A * 2.6), 1, 81) < .25 ? 1 : 0; g.save(); g.translate(0, sh); g.beginPath(); g.rect(WIN_X, WIN_Y, WIN_W, WIN_H); g.clip(); winOutside(g, Wat(T), sp(T / o.dur), stopAt); g.restore();
      g.save(); g.translate(0, sh); winFrame(g, heroIn('look')()); g.restore(); cardShade(g, 'rgba(40,46,60,.06)') } }, o) }
// ---- 1. the town: the bus full, emptying stop by stop ----
const SHOT_RIDE = rideInterior({ dur: 14, cross: 1, cut: 0, stops: [.3, .74], stage: [0, .15], names: RIDE_STOPS.slice(0, 3), beats: [0],
  folk: [[0, .3], [1, .3], [2, .74], [3, null], [4, null], [5, null]], lines: () => [] });
// ---- 2. at the window: the town's edge going by; the stop by the clinic ----
const SHOT_WIN1 = windowShot({ dur: 11, W0: 640, vmax: 30, stops: [5.6, 'ПОЛИКЛИНИКА'], lines: h => [''] });
// ---- 3. the bus half empty; the garages, the fields beginning ----
const SHOT_RIDE2 = rideInterior({ dur: 11, stops: [.5], stage: [.45, .7], names: RIDE_STOPS.slice(3, 5), folk: [[0, -1], [1, -1], [2, -1], [3, .5], [4, .5], [5, null]],
  beats: [.1], lines: () => [] });
// ---- 4. at the window: the fields, a village and its stop ----
const SHOT_WIN2 = windowShot({ dur: 12, W0: 2640, vmax: 32, stops: [6.8, 'ПОС. ЛЕСНОЙ'], lines: h => [''] });

// ---- 5. the phone near, on the knees: the boss (nine o'clock gone, and no one at work), again and again; the player sends him away ----
// the phone at a quarter past eleven, far out of the town: the boss's twenty-one missed calls, his messages piling up (the threats), then
// him calling again, and again: the player sends him away. The game goes on from the last time on the phone (PHONE_LAST_H)
const PHONE_T = ['11:14', '11:15', '11:16'], PHONE_LAST_H = 11 + 16 / 60;
const CALL_MSGS = [[.3, ['21 ПРОПУЩ.'], 1], [.9, ['ТЫ ГДЕ?!']], [1.5, ['ВОЗЬМИ', 'ТРУБКУ!']], [2.1, ['НЕ ВЫЙДЕШЬ -', 'УВОЛЮ.']], [2.6, ['Я НЕ ШУЧУ.']]];
const CALLS = [[3.1, 3.3], [5.1, 5.3]]; // (each ringing from, and asked from)
function seatSet() { const M = T3(), seat = [66, 78, 118]; t3face(M, [[-60, -20, 0], [60, -20, 0], [60, 60, 0], [-60, 60, 0]], seat, [0, 20, -5], { tex: (x, n, z, c) => { const r = h2(Math.floor(x * 1.2), Math.floor(n * 1.2), 61); return r < .05 ? [118, 70, 84] : r < .14 ? cmul(c, .86) : c } }); return M }
const callState = T => { for (let i = CALLS.length - 1; i >= 0; i--) if (T >= CALLS[i][0]) return [i, T <= CALLS[i][1] + .01]; return [-1, false] };
// the locked screen with the messages come by now, the newest on top (sliding in), the older pushed down and out
function scrThreats(T) { return (g, sx, sy, sw, sh) => { const gr = g.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#26304e'); gr.addColorStop(1, '#141826'); g.fillStyle = gr; g.fillRect(sx, sy, sw, sh);
  cardTextC(g, PHONE_T[0], sx + sw / 2, sy + 8, '#e8ecf4', 2); cardTextC(g, 'СБ 18 ОКТ', sx + sw / 2, sy + 22, '#9aa6c0');
  g.save(); g.beginPath(); g.rect(sx, sy + 30, sw, sh - 30); g.clip(); let y = sy + 31;
  for (const [t0, lines, missed] of CALL_MSGS.filter(m => T >= m[0]).reverse()) { const k = Math.min(1, (T - t0) / .2), h = 9 + lines.length * 7; if (k < 1) y -= Math.round((1 - k) * h);
    cardRR(g, sx + 2, y, sw - 4, h - 1, 3, missed ? '#f4e4e2' : '#e8ecf4'); cardText(g, 'НАЧАЛЬНИК', sx + 5, y + 2, '#6a7080'); lines.forEach((l, i) => cardText(g, l, sx + 5, y + 9 + i * 7, missed ? '#c03a30' : '#30343c')); y += h + 1 }
  g.restore() } }
const SHOT_CALLS = {
  O: [128, 150], S: 4, dur: 7.2, auto: 1, cut: 1, hold: .2, beats: [0, 3.1 / 7.2, 5.1 / 7.2], seps: [' ', ' '], bed: [['engine', .45, 140]], cues: CALL_MSGS.map(([t]) => [t, 'ping']),
  acts: CALLS.map(([, at], i) => ({ at, kind: 'tap', hint: 'СБРОСИТЬ', wait: [7, 5][i], snd: 'off', spot: () => scrCallRed(98 + 3, 30 + 8, PHONE_W - 6, PHONE_H - 16) })),
  bg: seatSet, units: [],
  over(g, T) { const L = heroIn('look')(), [i, ring] = callState(T), x = 98, y = 30 + (ring || CALL_MSGS.some(([t]) => T > t && T < t + .25) ? (Math.floor(INTRO.A * 24) % 2) : 0); cardShade(g, 'rgba(30,36,56,.3)'); if (ring) { isndEvery('ring', 1.1, 'ring'); isndEvery('vibe', .9, 'vibe') }
    handsBehind(g, x, y, L); phoneNear(g, x, y, { screen: i < 0 ? scrThreats(T) : ring ? scrCall('НАЧАЛЬНИК', 'ВЫЗОВ', 1) : scrCall('НАЧАЛЬНИК', T - CALLS[i][1] < .9 ? 'ОТКЛОНЕН' : (22 + i) + ' ПРОПУЩ.', 0) });
    handsFront(g, x, y, L, { thumb: !ring && i >= 0 && T - CALLS[i][1] < .5 ? scrCallRed(x + 3, y + 8, PHONE_W - 6, PHONE_H - 16) : null }); cardGlow(g, x + PHONE_W / 2, y + 40, 60, ring ? '255,160,150' : '150,180,255', .12) },
  lines: h => ['Двадцать один пропущенный.', 'И он всё звонит.', 'Снова.'] };
// ---- 6. held off: the finger on the side button, held (the player): «Выключить?» filling as it is held; dark ----
const OFF_AT = 1;
function scrPower(k) { return (g, sx, sy, sw, sh) => { g.fillStyle = '#05060a'; g.fillRect(sx, sy, sw, sh); cardRR(g, sx + 4, sy + 26, sw - 8, 40, 5, '#1c2030');
  cardDisc(g, sx + sw / 2, sy + 40, 7, '#2a3046'); g.strokeStyle = '#e8ecf4'; g.beginPath(); g.arc(sx + sw / 2 + .5, sy + 40.5, 4, -1.1, 4.25); g.stroke(); g.fillStyle = '#e8ecf4'; g.fillRect(sx + sw / 2, sy + 34, 1, 5);
  cardTextC(g, 'ВЫКЛЮЧИТЬ?', sx + sw / 2, sy + 53, '#e8ecf4'); g.fillStyle = '#2a3046'; g.fillRect(sx + 8, sy + 61, sw - 16, 2); g.fillStyle = '#f0b060'; g.fillRect(sx + 8, sy + 61, Math.round((sw - 16) * k), 2) } }
const SHOT_OFF = {
  O: [128, 150], S: 4, dur: 3.8, auto: 1, cut: 1, hold: .4, beats: [OFF_AT / 3.8 + .02], bed: [['engine', .45, 140]],
  acts: [{ at: OFF_AT, kind: 'hold', hint: 'ДЕРЖИ', need: 1.8, wait: 15, snd: 'off', spot: () => [98 + PHONE_W + 4, 30 + 30] }],
  bg: seatSet, units: [],
  over(g, T) { const L = heroIn('look')(), x = 98, y = 30 + Math.max(0, T - 2.2) * 26, A = INTRO.act, k = A ? INTRO.hold / (A.d.need || 1.8) : T >= OFF_AT ? 1 : 0, dark = T > OFF_AT + .01; cardShade(g, 'rgba(30,36,56,.32)');
    if (A && INTRO.held && !INTRO.cued.inh) { INTRO.cued.inh = 1; isnd('hum') } if (A && !INTRO.held) INTRO.cued.inh = 0;
    handsBehind(g, x, y, L); phoneNear(g, x, y, { press: T > OFF_AT - .4 && !dark, screen: dark ? null : A && INTRO.hold > .05 ? scrPower(k) : scrCall('НАЧАЛЬНИК', '23 ПРОПУЩ.', 0, PHONE_T[2]) }); handsFront(g, x, y, L, { press: T > OFF_AT - .4 && !dark });
    if (!dark) cardGlow(g, x + PHONE_W / 2, y + 40, 60, '150,180,255', .12) },
  lines: h => [`${h.name} выключает телефон.`] };
// ---- 7. the bus, the forest in its windows: the phone left on the seat; a look out ----
const PUT = [1.4, 2];
const seatRider = cardRider(heroIn('look'), 12, true, f => [{ chair: { seat: 5.2, lean: .2, bow: .25 }, handR: 'face', handL: 'face', holdR: 'phone' },
  { chair: { seat: 5.2, lean: .25, bow: .3 }, handL: 'side', holdL: 'phone', look: -.5 }, { chair: { seat: 5.2, lean: .1, bow: 0 }, look: 1 }, { chair: { seat: 5.2, lean: -.1, bow: .15 }, look: 1.2 }][f], 4);
const seatPhone = Object.assign({}, CARD_PHONE.units[2], { at: T => (INTRO.C.phoneAt != null && T < INTRO.C.phoneAt ? null : { x: PHONE_SEAT[0], n: PHONE_SEAT[1], z: PHONE_SEAT[2] }) });
const SHOT_SEAT = Object.assign({}, CARD_PHONE, { dur: 5.4, auto: 1, cut: 1, fadeOut: 0, beats: [0], bed: [['engine', .35, 120]], reuse: 'seat', phoneAt: PUT[1],
  units: [RIDE_POLES, rideBoardUnit(), Object.assign({}, seatRider, { at: T => ({ f: INTRO.C.wake ? (T < INTRO.C.wake ? 3 : 2) : T < PUT[0] ? 0 : T < PUT[1] ? 1 : 2 }) }), seatPhone],
  under(g, T) { cardOutside(g, (x, n, z) => cardP(this.O, x, n, z, PHONE_S), INTRO.A, 1, .1, this.wake ? 3 : INTRO.A, .3, 1) },
  over(g, T) { const P = (x, n, z) => cardP(this.O, x, n, z, PHONE_S); cardShade(g, 'rgba(36,44,60,.16)');
    if (this.wake) rideBoard(g, P, 'КОНЕЧНАЯ. СТУДЕНЫЙ КЛЮЧ', T < 3); else rideBoard(g, P, 'СЛЕДУЮЩАЯ: ЛЕСХОЗ') },
  lines: () => [] });
// ---- 8. at the window: the forest now, close by, slow; the eyes closing (into the dark) ----
const SHOT_WIN3 = windowShot({ dur: 11, W0: 3480, vmax: 24, fadeOut: 2.6, beats: [.12], bed: [['engine', .38, 120]], lines: () => [] });
const RIDE_SHOTS = [SHOT_RIDE, SHOT_WIN1, SHOT_RIDE2, SHOT_WIN2, SHOT_CALLS, SHOT_OFF, SHOT_SEAT, SHOT_WIN3];

// ======================== THE END OF THE LINE ========================
// ---- 1. the bus standing: its board «Конечная», the chime; the hero waking against the glass; the doors ----
const SHOT_WAKE = Object.assign({}, SHOT_SEAT, { dur: 4.4, cut: 0, fadeOut: 0, wake: 1.9, phoneAt: null, beats: [0], clear: 1, bed: [['engine', .12, 90], ['birds', .12, 3000]], cues: [[.5, 'ping'], [1.3, 'ping'], [3.4, 'hiss']], lines: h => [''] });
// ---- 2. the morning in the forest: the bus at the stop, the hero let out, stretching, looking about; the bus going back; to the gate ----
const SHOT_ARRIVE = Object.assign({}, CARD_END, { auto: 1, cut: 1, beats: [.05], bed: [['birds', .32, 9000], ['wind_trees', .14, 4000]], cues: [[.2, 'hiss'], [3.3, 'hiss']], lines: h => ['Турбаза «Студёный ключ».'] });
// ---- 3. the gate, near, the hero by its post; a breath (held: the player) — and the light; the title ----
const GATE_O = [77, 318], GATE_S = 3.4, BREATH_AT = 1.6, TITLE_AT = 2.2;
const SHOT_GATE = {
  O: GATE_O, S: GATE_S, dur: 8.2, auto: 1, cross: 1, hold: 1.2, beats: [(TITLE_AT + .5) / 8.2], bed: [['birds', .36, 9000], ['wind_trees', .16, 4000]],
  acts: [{ at: BREATH_AT, kind: 'hold', hint: 'ВДОХНУТЬ', need: 2.2, wait: 14, snd: 'exhale', spot: () => [128, 140] }],
  bg: CARD_END.bg, paint: CARD_END.paint,
  units: [cardActor(heroIn('look'), [[0, -22, 47, 4]], { clock: SEC, poses: [...STRETCH_POSES(4), ['in', { bow: -.3 }, 4]], pose: T => (INTRO.act && INTRO.held ? 'in' : stretchAt(T - BREATH_AT - .1, 2.6)) })],
  over(g, T) { const A = INTRO.act, k = A ? INTRO.hold / (A.d.need || 2.2) : T >= BREATH_AT ? 1 : 0;
    if (A && INTRO.held && !INTRO.cued.inh) { INTRO.cued.inh = 1; isnd('inhale') } if (A && !INTRO.held) INTRO.cued.inh = 0;
    CARD_END.over.call({ O: GATE_O }, g, INTRO.A, .95);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,200,130,${.16 * k})`; g.fillRect(0, 0, CARD.W, CARD.H); g.restore(); // (the light as the breath is taken)
    cardShade(g, `rgba(20,16,30,${.18 * (1 - k)})`);
    if (T > TITLE_AT) { const a = clamp((T - TITLE_AT) / 1.2, 0, 1); g.globalAlpha = a; cardTextEdge(g, 'ОСЕННЯЯ ТРОПА', Math.round(CARD.W / 2 - cardTextW('ОСЕННЯЯ ТРОПА', 2) / 2), 18, '#ffe2a8', 2, 'rgba(40,26,14,.7)'); g.globalAlpha = 1 } },
  lines: () => [] };
const END_SHOTS = [SHOT_WAKE, SHOT_ARRIVE, SHOT_GATE];
const INTRO_CARDS = [...OFFICE_SHOTS, ...HOME_SHOTS, ...WEEK_SHOTS, ...FRI_SHOTS, ...SAT_SHOTS, ...RIDE_SHOTS, ...END_SHOTS];

// ---- showing them ----
// A card is made in steps (its still picture, then each frame of each unit), so the next card is made a little each frame while the
// present one is looked at. A unit: { n (how far back it stands: the farther drawn first), frames, make(f), fps, at(T, u): where it is
// now ({ x, n } model units from where it was made, f its frame, a how clearly seen, clip: a rect [x, y, w, h] or a polygon [[x, y], ..] it is
// seen only within, s: how far back it is now, in a C.live card) or null while not there, paint(g, P, f): letters }. C.auto: the card goes on
// by itself C.hold seconds after its time and its words are done; C.cross: it comes up out of the card before (not out of the dark); C.cut:
// straight after it, a cut; C.clear: the words before it taken away though it has none; C.reuse: a name: cards of one name share one making (their set and their people), each telling it otherwise.
// What the player does in a shot (C.acts): { at: the moment on the shot's clock it is asked for; kind: 'tap' (once), 'hold' (held down
// for need seconds: let go too soon and it slips back), 'mash' (each press counts while at..to: the shot reads INTRO.mash, and with boost each press
// brings its clock on so many seconds), 'choice' (one
// of opts: [the words, the value]); hint: the word by its mark, spot(C): where the mark is on the card (or none); wait: how long it waits
// before it happens by itself; key: the name it is remembered by (INTRO.mem); up: its word over the mark, not under it }. While a tap, a hold or a choice is waited for the shot's
// own clock stands (its people hold still, a ringing goes on ringing); INTRO.A, the clock of the rain, the lamps, the steam, runs on.
const INTRO = { on: false, k: 0, T: 0, A: 0, ch: 0, line: 0, made: null, next: null, mem: {}, act: null, acted: {}, hold: 0, held: false, mash: 0, built: {}, cued: {} };
const cardPx = (d, S) => (x, n, z) => [d.ax + (x + n * T3S) * S, d.ay - (n + z * T3K) * S];
// a card's still picture cut down to what its frame shows (a few units' margin): the flat faces along the axes (floors, walls) cut to the
// view, the things wholly outside it left out; the big sets of the near shots made at a fraction of the cost
function cardCrop(M, O, S, m = 3) { const W = CARD.W, H = CARD.H, X0 = -O[0] / S - m, X1 = (W - O[0]) / S + m, Y0 = (O[1] - H) / S - m, Y1 = O[1] / S + m, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const seen = p => { const sx = p[0] + p[1] * T3S, sy = p[1] + p[2] * T3K; return [sx, sy] }, out = ps => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of ps) { const [x, y] = seen(p); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y) } return b < X0 || a > X1 || d < Y0 || c > Y1 };
  M.faces = M.faces.filter(f => { if (out(f.pts)) return false; if (f.pts.length !== 4) return true; const same = i => f.pts.every(p => Math.abs(p[i] - f.pts[0][i]) < 1e-6);
    if (same(2)) { const z = f.pts[0][2], n0 = Y0 - z, n1 = Y1 - z; f.pts = f.pts.map(p => { const n = cl(p[1], n0, n1); return [cl(p[0], X0 - n1 * T3S, X1 - n0 * T3S), n, z] }) }
    else if (same(1)) { const n = f.pts[0][1]; f.pts = f.pts.map(p => [cl(p[0], X0 - n * T3S, X1 - n * T3S), n, cl(p[2], Y0 - n, Y1 - n)]) }
    else if (same(0)) { const x = f.pts[0][0], n0 = (X0 - x) / T3S, n1 = (X1 - x) / T3S; f.pts = f.pts.map(p => [x, cl(p[1], n0, n1), cl(p[2], Y0 - n1, Y1 - n0)]) }
    else return true; const a = f.pts; return Math.abs((a[1][0] - a[0][0]) + (a[1][1] - a[0][1]) + (a[1][2] - a[0][2])) + Math.abs((a[2][0] - a[1][0]) + (a[2][1] - a[1][1]) + (a[2][2] - a[1][2])) > 1e-6 });
  M.lines = M.lines.filter(L => !out([L.a, L.b])); M.dots = M.dots.filter(([p]) => !out([p])); return M }
function introBuild(C) { if (C.reuse && INTRO.built[C.reuse]) { const B = INTRO.built[C.reuse]; return { C, bg: B.bg, units: B.units, steps: [] } }
  const S = C.S || CARD.S, R = { C, bg: null, units: [], steps: [] };
  R.steps.push(() => { R.bg = cardDraw(cardCrop(C.bg(), C.O, S), false, S); if (C.paint) C.paint(R.bg.cv.getContext('2d'), cardPx(R.bg, S)) });
  for (const U of C.units) { const V = Object.assign({}, U, { frames: [] }); R.units.push(V);
    for (let f = 0; f < U.frames; f++) R.steps.push(() => { const d = cardDraw(U.make(f), false, S); if (U.paint) U.paint(d.cv.getContext('2d'), cardPx(d, S), f); V.frames.push(d) }) }
  R.steps.push(() => { R.units.sort((a, b) => b.n - a.n); if (C.reuse) INTRO.built[C.reuse] = R }); return R }
function introWork(R, ms) { const t0 = performance.now(); while (R.steps.length && (ms < 0 || performance.now() - t0 < ms)) R.steps.shift()(); return !R.steps.length }
function introStart(done) { $('introNextPage').onclick = introNext; const D = $('intro'); INTRO.on = true; INTRO.k = 0; INTRO.done = done; INTRO.mem = {}; INTRO.built = {}; D.hidden = false; INTRO.wasPaused = paused; paused = true; introSndLabel();
  const cv = $('introCv'); cv.width = CARD.W; cv.height = CARD.H; introCard(0); requestAnimationFrame(introTick) }
function introCard(k) { $('introNextPage').hidden = true; INTRO.k = k; INTRO.T = 0; INTRO.A = 0; INTRO.ch = 0; INTRO.line = 0; INTRO.act = null; INTRO.acted = {}; INTRO.hold = 0; INTRO.held = false; INTRO.mash = 0; INTRO.surge = 0; INTRO.cued = {};
  const C = INTRO_CARDS[k]; if (introWords(C).full || C.clear) { $('introTxt').textContent = ''; INTRO.txt = '' } INTRO.made = null; introAsk(null);
  INTRO.cross = C.cross ? 1 : C.cut ? 2 : 0; if (C.cross) { const cv = INTRO.prev || (INTRO.prev = document.createElement('canvas')); cv.width = CARD.W; cv.height = CARD.H; cv.getContext('2d').drawImage($('introCv'), 0, 0) }
  $('introChapter').textContent = OFFICE_SHOTS.includes(C) ? 'Понедельник · Офис'
    : HOME_SHOTS.includes(C) ? 'Понедельник · Дома'
    : WEEK_SHOTS.includes(C) ? 'Рабочая неделя'
    : FRI_SHOTS.includes(C) ? 'Пятница' : SAT_SHOTS.includes(C) ? 'Суббота · Остановка'
    : RIDE_SHOTS.includes(C) ? 'Маршрут 107' : 'Студёный ключ';
  const R = INTRO.next && INTRO.next.C === C ? INTRO.next : introBuild(C); INTRO.next = null; isndScene(C);
  // (finished a moment later, so the plate is up first; then the card after it begun)
  setTimeout(() => { if (!INTRO.on || INTRO.k !== k) return; introWork(R, -1); INTRO.made = R; INTRO.T = 0; INTRO.A = 0; const N = INTRO_CARDS[k + 1]; INTRO.next = N ? introBuild(N) : null }, C.cut ? 0 : 30) }
function introEnd() { INTRO.on = false; INTRO.next = null; INTRO.act = null; introAsk(null); isndScene(null); $('intro').hidden = true; DAY.h = PHONE_LAST_H; computeLight(); // (the day goes on from the last time the phone showed)
  paused = INTRO.wasPaused && false; if (INTRO.done) INTRO.done() }
// a card's words: its lines joined (by C.seps, or a new line), and where each line ends in them
// INCLUDE prologue/story.js
function introWords(C) { const L = (PROLOGUE_TEXT.get(C) || C.lines)(HERO), sp = C.seps || []; let full = '', ends = []; L.forEach((l, i) => { full += (i ? sp[i - 1] ?? '\n' : '') + l; ends.push(full.length) }); return { full, ends } }
function introNext() { if (!INTRO.on) return; const C = INTRO_CARDS[INTRO.k], { full } = introWords(C);
  if (INTRO.ch < full.length) { INTRO.ch = full.length; return }
  if ((C.acts || []).some((act, i) => act.kind === 'mash' ? INTRO.T < act.to : !INTRO.acted[i])) return;
  if (INTRO.k + 1 < INTRO_CARDS.length) introCard(INTRO.k + 1); else introEnd() }
// ---- what the player does ----
const introMashing = C => (C.acts || []).find(a => a.kind === 'mash' && INTRO.T >= a.at && INTRO.T < a.to);
// done: the act waited for (with the value chosen, or its own), remembered, and the shot's clock let go
function introDo(v) { const A = INTRO.act; if (!A) return; INTRO.acted[A.i] = 1; const d = A.d, val = v ?? (d.opts ? d.opts[0][1] : 1); if (d.key) INTRO.mem[d.key] = val;
  if (d.snd) isnd(d.snd); INTRO.act = null; INTRO.hold = 0; INTRO.held = false; INTRO.asked = null; introAsk(null) }
// a press (a click, a touch, a key): the act waited for, or one more press of a mash, or else on with the words and the cards
function introPress(e) { if (!INTRO.on || !INTRO.made) return; const C = INTRO_CARDS[INTRO.k], A = INTRO.act;
  if (A) { if (A.d.kind === 'tap') introDo(); else if (A.d.kind === 'hold') INTRO.held = true; return }
  const m = introMashing(C); if (m) { INTRO.mash++; INTRO.surge += m.boost || 0; return } introNext() }
function introRelease() { INTRO.held = false }
function introKey(e) { if (e.code === 'Escape') { introEnd(); return } const C = INTRO_CARDS[INTRO.k], A = INTRO.act;
  if (A && A.d.kind === 'choice') { const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (i >= 0 && A.d.opts[i]) introDo(A.d.opts[i][1]); return }
  const m = INTRO.made && !A && introMashing(C); if (m && !e.repeat && (e.key.length === 1 || ['Space', 'Enter', 'Backspace'].includes(e.code))) { e.preventDefault(); INTRO.mash++; INTRO.surge += m.boost || 0; return }
  if (['Space', 'Enter', 'ArrowRight', 'KeyE'].includes(e.code)) { e.preventDefault(); if (!e.repeat) introPress(e) } }
function introKeyUp(e) { if (['Space', 'Enter', 'ArrowRight', 'KeyE'].includes(e.code)) introRelease() }
// what is asked, under the words: the choice's buttons, or how to do it
function introAsk(d) { const E = $('introAsk'); if (!E) return; E.innerHTML = ''; if (!d) { E.hidden = true; return } E.hidden = false;
  if (d.kind === 'choice') d.opts.forEach(([t, v], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = (i + 1) + '. ' + t; b.onpointerdown = e => e.stopPropagation(); b.onclick = e => { e.stopPropagation(); introDo(v) }; E.append(b) });
  else { const s = document.createElement('span'); s.textContent = d.kind === 'hold' ? 'Удерживайте: кнопка мыши, палец или пробел' : d.kind === 'mash' ? 'Жмите чаще: клики, касания или любые клавиши' : 'Нажмите: клик, касание или пробел'; E.append(s) } }
// the mark on the card where to press: a ring going out, the word under it; for a hold the ring filling as it is held
function introMark(g, d, C) { const p = d.spot && d.spot(C); if (!p) return; const [x, y] = p.map(Math.round), ph = (INTRO.A * 1.3) % 1, word = d.hint || (d.kind === 'hold' ? 'ДЕРЖИ' : d.kind === 'mash' ? 'ПЕЧАТАЙ' : 'НАЖМИ');
  g.save(); g.lineWidth = 1; g.strokeStyle = `rgba(255,232,180,${.85 * (1 - ph)})`; g.beginPath(); g.arc(x + .5, y + .5, 4 + ph * 7, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,232,180,.9)'; g.beginPath(); g.arc(x + .5, y + .5, 3, 0, TAU); g.stroke();
  if (d.kind === 'hold') { g.strokeStyle = '#ffd27a'; g.lineWidth = 2; g.beginPath(); g.arc(x + .5, y + .5, 6, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(INTRO.hold / (d.need || 1.5), 0, 1)); g.stroke() }
  const w = cardTextW(word) + 4, bx = clamp(x - Math.round(w / 2), 1, CARD.W - w - 1), by = d.up || y + 10 > CARD.H - 9 ? y - 18 : y + 10; g.fillStyle = 'rgba(20,14,10,.78)'; g.fillRect(bx, by, w, 8); cardText(g, word, bx + 2, by + 1, '#ffe2a8'); g.restore() }
let INTRO_LAST = 0;
function introTick(now) { if (!INTRO.on) return; const dt = Math.min(.05, (now - (INTRO_LAST || now)) / 1000); INTRO_LAST = now; requestAnimationFrame(introTick);
  const C = INTRO_CARDS[INTRO.k], M = INTRO.made, g = $('introCv').getContext('2d'); if (!M) return; INTRO.C = C;
  // the act asked for now: the first not done whose moment has come (the shot's clock stands till it is done, or till it does itself)
  const acts = C.acts || []; if (!INTRO.act) { const i = acts.findIndex((a, j) => !INTRO.acted[j] && a.kind !== 'mash' && INTRO.T >= a.at); if (i >= 0) { INTRO.act = { i, d: acts[i], t0: INTRO.A }; INTRO.T = acts[i].at; introAsk(acts[i]) } }
  const A = INTRO.act; if (A) { const late = A.d.kind !== 'choice' && INTRO.A - A.t0 > (A.d.wait ?? 9); if (A.d.kind === 'hold') { INTRO.hold = clamp(INTRO.hold + (INTRO.held || late ? dt : -dt * 1.6), 0, A.d.need || 1.5); if (INTRO.hold >= (A.d.need || 1.5)) introDo() } else if (late) introDo() }
  else { const s = Math.min(INTRO.surge, dt * 3); INTRO.T += dt + s; INTRO.surge -= s } INTRO.A += dt; // (pressed on: the shot's clock runs ahead, up to four times as fast)
  const T = INTRO.T, u = clamp(T / C.dur, 0, 1), S = C.S || CARD.S, O = C.O, [sx, sy] = C.shake ? C.shake(T) : [0, 0];
  for (const [t, name, id] of C.cues || []) { const key = id || name + t; if (T >= t && !INTRO.cued[key]) { INTRO.cued[key] = 1; isnd(name) } } // (the shot's sounds at their moments)
  g.fillStyle = '#15110e'; g.fillRect(0, 0, CARD.W, CARD.H); g.drawImage(M.bg.cv, Math.round(O[0] - M.bg.ax + sx), Math.round(O[1] - M.bg.ay + sy)); if (C.under) C.under(g, T, u);
  const seen = []; for (const U of M.units) { const st = U.at ? U.at(T, u) : {}; if (st && !(st.a <= 0)) seen.push([U, st, C.live ? st.s ?? U.n : U.n]) } if (C.live) seen.sort((a, b) => b[2] - a[2]); // (the farther drawn first)
  for (const [U, st] of seen) { const f = U.frames[(st.f ?? Math.floor(T * (U.fps || 6) + U.n)) % U.frames.length], dx = ((st.x || 0) + (st.n || 0) * T3S) * S, dy = -((st.n || 0) + (st.z || 0) * T3K) * S;
    if (st.clip) { g.save(); g.beginPath(); if (Array.isArray(st.clip[0])) st.clip.forEach(([x, y], i) => (i ? g.lineTo(x + sx, y + sy) : g.moveTo(x + sx, y + sy))); else g.rect(...st.clip); g.clip() }
    if (st.a != null) g.globalAlpha = Math.min(1, st.a); g.drawImage(f.cv, Math.round(O[0] - f.ax + dx + sx), Math.round(O[1] - f.ay + dy + sy)); g.globalAlpha = 1; if (st.clip) g.restore();
    if (U.post) U.post(g, T, u) }
  C.over(g, T, u);
  if (A && A.d.kind !== 'choice') introMark(g, A.d, C); else { const m = introMashing(C); if (m) { introMark(g, m, C); if (!INTRO.asked) { INTRO.asked = m; introAsk(m) } } else if (INTRO.asked) { INTRO.asked = null; if (!A) introAsk(null) } }
  if (INTRO.cross === 1 && INTRO.A < .8) { g.globalAlpha = 1 - INTRO.A / .8; g.drawImage(INTRO.prev, 0, 0); g.globalAlpha = 1 } // (melting out of the shot before)
  else if (!INTRO.cross && INTRO.A < .5) cardShade(g, `rgba(12,10,8,${1 - INTRO.A / .5})`); // (a card comes up out of the dark; after a cut, at once)
  if (C.fadeOut && T > C.dur - C.fadeOut) cardShade(g, `rgba(12,10,8,${clamp((T - C.dur + C.fadeOut) / C.fadeOut, 0, 1)})`); // (going down into the dark)
  if (INTRO.next && INTRO.next.steps.length) introWork(INTRO.next, 5);
  // the words, a letter at a time, each line from its moment in the card; when all is told a mark that a tap goes on
  const { full, ends } = introWords(C), bt = C.beats || []; let lim = 0; ends.forEach((e, i) => { if (u >= (bt[i] || 0)) lim = e }); if (INTRO.ch < lim) INTRO.ch = Math.min(lim, INTRO.ch + dt * 26);
  const txt = full.slice(0, Math.floor(INTRO.ch)); if (full && txt !== INTRO.txt) { INTRO.txt = txt; $('introTxt').textContent = txt } // (a card without words leaves the last ones standing)
  if (!A && INTRO.ch >= full.length && T > C.dur + (C.hold ?? .6)) {
    if (READING_STOPS.has(C)) $('introNextPage').hidden = false;
    else if (C.auto) introNext()
  } }

// ---- the story's sound (when the sound is on): a bed under each shot (the rain on the windows, the room's hum, the bus's engine, the
// forest), and its happenings (keys, the alarm, the phone, a door, the microwave) made on the spot. Straight out, past the game's own
// mixing (which is silent while the game stands) ----
const ISND = { out: null, beds: {}, buf: {}, noise: {} };
const isndOn = () => SND.on && SND.ready && SND.ctx;
function isndOut() { const A = SND.ctx; if (!ISND.out) { ISND.out = A.createGain(); ISND.out.gain.value = .9; const c = A.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 3; ISND.out.connect(c); c.connect(A.destination) } return ISND.out }
// a bed: a recording of the game's (or one fetched when first wanted: the rain on a car's roof) or a made noise, through a low-pass
function isndBedBuf(name) { const A = SND.ctx; if (name === 'hum' || name === 'engine') return ISND.noise[name] || (ISND.noise[name] = makeNoise(A, name === 'hum' ? 'pink' : 'brown', 5.3));
  if (SND.buf[name]) return SND.buf[name]; if (ISND.buf[name]) return ISND.buf[name].b;
  ISND.buf[name] = { b: null }; fetch('snd/' + name + '.mp3').then(r => r.arrayBuffer()).then(ab => decodeA(A, ab)).then(b => { ISND.buf[name].b = makeLoop(A, b, Math.min(40, b.duration - 3.2)); if (INTRO.on) isndScene(INTRO_CARDS[INTRO.k]) }).catch(() => { }); return null }
function isndScene(C) { if (!isndOn()) return; const A = SND.ctx, want = {}; if (!C) setTimeout(() => { if (INTRO.on) return; for (const B of Object.values(ISND.beds)) try { B.s.stop() } catch (e) { } ISND.beds = {} }, 2500); for (const [name, v, lp] of (C && C.bed) || []) want[name] = [v, lp];
  for (const name of new Set([...Object.keys(ISND.beds), ...Object.keys(want)])) { let B = ISND.beds[name]; const [v, lp] = want[name] || [0, 0];
    if (!B && v > 0) { const buf = isndBedBuf(name); if (!buf) continue; const s = A.createBufferSource(); s.buffer = buf; s.loop = true; const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp || 16000; const gn = A.createGain(); gn.gain.value = 0;
      s.connect(f); f.connect(gn); gn.connect(isndOut()); s.start(0, Math.random() * buf.duration); B = ISND.beds[name] = { s, f, g: gn } }
    if (!B) continue; B.g.gain.setTargetAtTime(v * (name === 'engine' ? 2.2 : name === 'hum' ? .5 : 1), A.currentTime, .5); if (lp) B.f.frequency.setTargetAtTime(lp, A.currentTime, .3) } }
// the happenings: a short sound made of a tone or a noise, its pitch and its fall
function isndTone(f, d, type = 'sine', vol = .2, f1, t0 = 0) { const A = SND.ctx, t = A.currentTime + t0, o = A.createOscillator(), gn = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d);
  gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(vol, t + .005); gn.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(gn); gn.connect(isndOut()); o.start(t); o.stop(t + d + .05) }
function isndNoise(d, type, f, vol = .2, q = 1, t0 = 0, rise = 0) { const A = SND.ctx, t = A.currentTime + t0, s = A.createBufferSource(); s.buffer = ISND.noise.white || (ISND.noise.white = makeNoise(A, 'pink', 2)); const fl = A.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const gn = A.createGain(); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(vol, t + (rise || .004)); gn.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(fl); fl.connect(gn); gn.connect(isndOut()); s.start(t, Math.random()); s.stop(t + d + .05) }
const ISND_FX = {
  key: () => isndNoise(.04, 'bandpass', 2400 + Math.random() * 1600, .22, 2.5),
  click: () => { isndNoise(.03, 'highpass', 2500, .3); isndTone(120, .06, 'sine', .15) },
  beep: () => { for (let i = 0; i < 4; i++) isndTone(1760, .07, 'square', .05, 0, i * .12) },
  vibe: () => isndTone(62, .45, 'sawtooth', .07),
  ping: () => { isndTone(1320, .18, 'sine', .12); isndTone(1760, .3, 'sine', .1, 0, .09) },
  ring: () => [659, 784, 988, 784].forEach((f, i) => isndTone(f, .16, 'triangle', .1, 0, i * .17)),
  ding: () => { isndTone(1568, 1.6, 'sine', .14); isndTone(2093, 1.1, 'sine', .07) },
  hum: () => isndTone(110, 1.2, 'sawtooth', .02),
  door: () => { isndNoise(.35, 'lowpass', 220, .5, .8); isndNoise(.12, 'bandpass', 900, .12, 3, .04) },
  hiss: () => isndNoise(.9, 'highpass', 1800, .22, .7, 0, .05),
  thud: () => isndNoise(.25, 'lowpass', 160, .45),
  swish: () => isndNoise(.5, 'bandpass', 700, .12, .8, 0, .2),
  inhale: () => isndNoise(1.6, 'bandpass', 900, .1, .6, 0, 1.2),
  exhale: () => isndNoise(2.2, 'lowpass', 700, .12, .7, 0, .15),
  off: () => { isndTone(880, .12, 'sine', .1, 440); isndTone(440, .3, 'sine', .06, 220, .1) } };
function isnd(name) { if (!isndOn() || !ISND_FX[name]) return; try { ISND_FX[name]() } catch (e) { } }
// one sound each time a count goes up (the keys as letters are typed), or each period of the shot's ambient clock (a ringing)
function isndEvery(id, period, name) { const k = Math.floor(INTRO.A / period); if (INTRO.cued[id] !== k) { INTRO.cued[id] = k; isnd(name) } }
// the sound's button over the story (the game's own, its state shown)
function introSndLabel() { const b = $('introSnd'); if (b) b.textContent = 'Звук: ' + (SND.ctx && !SND.ready && SND.on ? 'загрузка…' : SND.on ? 'вкл' : 'выкл') }
function introSndToggle(e) { e.stopPropagation(); bSnd.onclick(); const upd = () => { introSndLabel(); if (SND.ctx && !SND.ready && SND.on) setTimeout(upd, 300); else if (INTRO.on) isndScene(INTRO_CARDS[INTRO.k]) }; upd(); if (!SND.on && ISND.out) for (const B of Object.values(ISND.beds)) B.g.gain.setTargetAtTime(0, SND.ctx.currentTime, .1) }
