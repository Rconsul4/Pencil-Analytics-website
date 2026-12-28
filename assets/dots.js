/* The dots that shape the site. One set of dots builds a hollow object, then moves on to build the next one.
   An object is a function that places dots on its shell in a space of about 100 by 100 by 100, so its inside stays visible.
   Its dots belong to parts (T.part), and it returns where the label of each part stands. A part lifts when a user points at it.
   Around the object lie a floor of dots, loose bubbles and small signs that match its subject.
   Drawn with WebGL, or on a plain canvas where WebGL is missing. No library. */
const Dots = (() => {
const NAVY = 0, BLUE = 1, PALE = 2, RED = 3, AMBER = 4, TAU = Math.PI * 2;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const LIGHT = ['#17365d', '#4f7fb5', '#8fb0d3', '#d2262c', '#ee9420'].map(rgb), DARK = ['#ffffff', '#a9cbec', '#7da9d6', '#ff5a60', '#fea52f'].map(rgb);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const calm = matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- tools that lay dots, s apart ---------- */
const FAINT = .56;
function pen(s) {
  const out = [], T = {
    s, out, part: 0,
    dot: (x, y, z, c, r = 1) => out.push([x, y, z, c, r, 0, T.part]),
    line(a, b, c, r = 1, gap = s) { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / gap)); for (let i = 0; i <= n; i++) T.dot(mix(a[0], b[0], i / n), mix(a[1], b[1], i / n), mix(a[2], b[2], i / n), c, r); },
    path(ps, c, r = 1, close) { const q = close ? [...ps, ps[0]] : ps; for (let i = 1; i < q.length; i++) T.line(q[i - 1], q[i], c, r); },
    /* a circle; turn puts it upright: 'y' lies flat, 'z' faces the viewer, 'x' faces the side */
    ring(x, y, z, R, c, r = 1, turn = 'y', gap = s) { const n = Math.max(1, Math.round(TAU * R / gap)); for (let i = 0; i < n; i++) { const a = i / n * TAU, u = Math.cos(a) * R, v = Math.sin(a) * R; turn === 'y' ? T.dot(x + u, y, z + v, c, r) : turn === 'z' ? T.dot(x + u, y + v, z, c, r) : T.dot(x, y + u, z + v, c, r); } },
    disc(x, y, z, R, c, r = 1, turn = 'y', gap = s) { for (let q = R; q > 0; q -= gap) T.ring(x, y, z, q, c, r, turn, gap); },
    /* a turned shape, like glass: rings along its outline [radius, height] */
    turned(x, y, z, ps, c, r = 1, gap = s) { let left = 0; for (let i = 1; i < ps.length; i++) { const [a, b] = ps[i - 1], [d, e] = ps[i], L = Math.hypot(d - a, e - b); for (; left <= L; left += gap) { const t = L ? left / L : 0, R = mix(a, d, t), h = mix(b, e, t); if (R > .4) T.ring(x, y + h, z, R, typeof c === 'function' ? c(h) : c, typeof r === 'function' ? r(h) : r, 'y', gap); } left -= L; } },
    /* a box: strong edges, faint sides */
    box(x, y, z, w, h, d, c, side = FAINT) {
      const X = [x - w / 2, x + w / 2], Y = [y - h / 2, y + h / 2], Z = [z - d / 2, z + d / 2];
      for (const a of X) for (const b of Y) T.line([a, b, Z[0]], [a, b, Z[1]], c); for (const a of X) for (const b of Z) T.line([a, Y[0], b], [a, Y[1], b], c); for (const a of Y) for (const b of Z) T.line([X[0], a, b], [X[1], a, b], c);
      if (!side) return; const g = s * 1.75, steps = L => { const n = Math.max(2, Math.round(L / g)); return Array.from({ length: n - 1 }, (_, i) => (i + 1) / n); };
      for (const u of steps(w)) for (const v of steps(h)) for (const b of Z) T.dot(mix(...X, u), mix(...Y, v), b, c, side);
      for (const u of steps(d)) for (const v of steps(h)) for (const a of X) T.dot(a, mix(...Y, v), mix(...Z, u), c, side);
      for (const u of steps(w)) for (const v of steps(d)) for (const b of Y) T.dot(mix(...X, u), b, mix(...Z, v), c, side);
    },
    prism(x, y, z, R, h, c, side = FAINT, turn = 0) {
      const p = Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * TAU / 6 + turn) * R, z + Math.sin(i * TAU / 6 + turn) * R]);
      p.forEach(([a, b], i) => { const [d, e] = p[(i + 1) % 6]; T.line([a, y, b], [d, y, e], c); T.line([a, y + h, b], [d, y + h, e], c); T.line([a, y, b], [a, y + h, b], c);
        if (side) { const g = s * 1.75, n = Math.max(2, Math.round(R / g)), m = Math.max(2, Math.round(h / g)); for (let k = 1; k < n; k++) for (let l = 1; l < m; l++) T.dot(mix(a, d, k / n), y + h * l / m, mix(b, e, k / n), c, side); } });
    },
  };
  return T;
}
const inside = (ps, x, y) => { let on = false; for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) { const [a, b] = ps[i], [c, d] = ps[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) on = !on; } return on; };

/* even dots on a ball. open leaves a window towards the reader, so the inside shows */
const LOOK = [.4, .22, .89];
function ball(T, x, y, z, R, c, r = .6, open = 2, gap = T.s) {
  const n = Math.max(6, Math.round(4 * Math.PI * R * R / (gap * gap))); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), a = i * 2.39996, d = [Math.cos(a) * q, v, Math.sin(a) * q]; if (d[0] * LOOK[0] + d[1] * LOOK[1] + d[2] * LOOK[2] < open) T.dot(x + d[0] * R, y + d[1] * R, z + d[2] * R, c, r); }
  if (open > 1) return; /* the rim of the window */
  const u = [LOOK[2], 0, -LOOK[0]], L = Math.hypot(...u), e = u.map(q => q / L), f = [LOOK[1] * e[2] - LOOK[2] * e[1], LOOK[2] * e[0] - LOOK[0] * e[2], LOOK[0] * e[1] - LOOK[1] * e[0]], w = Math.sqrt(1 - open * open), m = Math.round(TAU * w * R / T.s);
  for (let i = 0; i < m; i++) { const a = i / m * TAU, p = [0, 1, 2].map(k => LOOK[k] * open + (e[k] * Math.cos(a) + f[k] * Math.sin(a)) * w); for (const k of [1, .94]) T.dot(x + p[0] * R * k, y + p[1] * R * k, z + p[2] * R * k, c, 1); }
}
/* dots that travel: each belongs to a small bubble (tag) and the bubble follows a line of points */
const along = (ps, u) => { const q = Math.max(0, Math.min(.9999, u)) * (ps.length - 1), i = Math.floor(q), f = q - i; return [0, 1, 2].map(k => mix(ps[i][k], ps[i + 1][k], f)); };
function travel(T, bubbles) {
  bubbles.forEach((b, n) => { T.part = b.part; const from = T.out.length; ball(T, 0, 0, 0, b.R, b.c, b.r ?? .95, 2, T.s * .85); if (b.tail) { T.line([0, -b.R, 0], [0, -15, 0], NAVY, 1); for (const q of [-1, 1]) T.line([0, -8, 0], [q * 5, -8, 0], NAVY, .9); } for (let i = from; i < T.out.length; i++) { T.out[i][5] = n + 1; const at = along(b.way, b.at); T.out[i].push(...T.out[i].slice(0, 3)); for (let k = 0; k < 3; k++) T.out[i][k] += at[k]; } }); T.part = 0;
  return (q, t) => { if (!q[5]) return [q[0], q[1], q[2]]; const b = bubbles[q[5] - 1], u = (b.at + t * .001 / b.time) % 1, at = along(b.way, u), k = Math.min(1, u * 9, (1 - u) * 9); return [at[0] + q[7] * k, at[1] + q[8] * k, at[2] + q[9] * k]; };
}

/* ---------- the objects. Each returns the places of its labels, in the order of its parts: [x, y, z] ---------- */
const OBJECTS = {
  /* three price tags on their posts: where your price stands between the others */
  positions(T) {
    [[-35, -12, BLUE], [0, 14, RED], [35, 30, BLUE]].forEach(([x, y, c], i) => {
      T.part = i + 1; const o = [[-13, -17], [13, -17], [13, 8], [6, 17], [-6, 17], [-13, 8]].map(([a, b]) => [x + a, y + b]);
      for (const z of [-5, 5]) { T.path(o.map(q => [...q, z]), c, 1, true); T.ring(x, y + 11, z, 2.6, c, 1, 'z', T.s * .8); } o.forEach(q => T.line([...q, -5], [...q, 5], c));
      if (i === 1) for (let b = -14; b < 5; b += T.s * 1.3) for (let a = -11; a <= 11; a += T.s * 1.3) T.dot(x + a, y + b, 0, AMBER, .8);
      T.line([x, -46, 0], [x, y - 17, 0], NAVY, .9); T.ring(x, -46, 0, 11, NAVY, .8); T.ring(x, -46, 0, 7, NAVY, .6);
    });
    T.part = 0; T.line([-50, -46, 0], [50, -46, 0], NAVY, .8); return [[-35, 13, 0], [0, 39, 0], [35, 55, 0]];
  },
  /* a pin on the map of the market */
  pin(T) {
    const g = T.s * 1.9; for (let x = -50; x <= 50; x += g) for (let z = -50; z <= 50; z += g) if (Math.hypot(x, z) < 52) T.dot(x, -44 + Math.sin(x * .07) * Math.cos(z * .06) * 3, z, BLUE, .62);
    T.part = 2; for (const R of [9, 17, 26]) T.ring(0, -43, 0, R, RED, .8);
    T.part = 1; const out = [[.6, -42]]; for (let a = -.62; a <= Math.PI / 2; a += .08) out.push([Math.cos(a) * 22, 18 + Math.sin(a) * 22]); T.turned(0, 0, 0, out, RED, .85); for (let q = 0; q < Math.PI; q += T.s / 9) T.ring(0, 19 + Math.cos(q) * 9, 0, Math.sin(q) * 9 || .5, AMBER, .9);
    T.part = 3; [[-34, 18, 15], [32, 22, 11], [26, -30, 18], [-28, -26, 9]].forEach(([x, z, h]) => T.turned(x, -44, z, [[4, 0], [4, h], [.6, h]], NAVY, .7));
    return [[0, 48, 0], [-14, -56, 20], [36, -14, 22]];
  },
  calculator(T) {
    T.box(0, 0, 0, 62, 94, 12, NAVY, .42); T.part = 1; T.box(0, 29, 7, 48, 18, 4, AMBER, .9);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { T.part = c === 3 ? 3 : 2; T.box(-19.5 + c * 13, 8 - r * 13.5, 8, 9, 9, 5, c === 3 ? RED : BLUE, r === 3 && c === 3 ? 1 : .6); }
    return [[0, 29, 12], [-34, -14, 12], [40, -34, 12]];
  },
  /* an engine: three wheels that turn each other */
  gears(T) {
    const W = [[-19, -13, 27, 16, RED, 1], [23, 15, 20, 12, NAVY, -16 / 12], [21, -31, 13, 8, AMBER, -16 / 8]];
    W.forEach(([x, y, R, n, c], g) => {
      T.part = g + 1; const o = []; for (let i = 0; i < n; i++) for (const [t, r] of [[0, R - 2.6], [.22, R + 2.6], [.5, R + 2.6], [.72, R - 2.6]]) { const a = (i + t) / n * TAU; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      const from = T.out.length; for (const z of [-7, 7]) { T.path(o.map(q => [...q, z]), c, 1, true); T.ring(x, y, z, R * .3, c, 1, 'z'); T.ring(x, y, z, R * .72, c, .6, 'z'); } o.forEach((q, i) => i % 4 && i % 4 < 3 && T.line([...q, -7], [...q, 7], c, .8, T.s * 1.3));
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; for (const z of [-7, 7]) T.line([x + Math.cos(a) * R * .3, y + Math.sin(a) * R * .3, z], [x + Math.cos(a) * R * .72, y + Math.sin(a) * R * .72, z], c, .8); }
      for (let i = from; i < T.out.length; i++) T.out[i][5] = g;
    });
    T.move = (q, t) => { const [x, y, , , , k] = W[q[5]], a = t * .00022 * k, c = Math.cos(a), d = Math.sin(a), u = q[0] - x, v = q[1] - y; return [x + u * c - v * d, y + u * d + v * c, q[2]]; };
    return W.map(([x, y]) => [x, y, 8]);
  },
  /* a simulation: one start, many ways it can go */
  paths(T) {
    const r = seeded(21), n = 34, L = 100; T.disc(-50, 0, 0, 3.6, RED, 1.2, 'x', T.s * .8);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, k = Math.sqrt((i + .5) / n), v = Math.cos(a) * k * 36 + 5, w = Math.sin(a) * k * 30, f = 2 + r() * 3, h = r() * 6, low = v < -17, c = low ? RED : v > 29 ? AMBER : i % 3 ? BLUE : NAVY; let q; T.part = low ? 3 : c === AMBER ? 1 : 2;
      for (let u = 0; u <= 1.001; u += .04) { const y = v * Math.pow(u, 1.15) + Math.sin(u * f * 4 + h) * 3.4 * u, z = w * u + Math.cos(u * f * 3 + h) * 3 * u, o = [-50 + u * L, y, z]; if (q) T.line(q, o, c, low || v > 29 ? .95 : .7); q = o; }
    }
    return [[34, 46, 0], [48, 6, 0], [34, -40, 0]];
  },
  /* a change of today goes through the strategy into the contracts, while a rough sea tests them from below */
  contracts(T) {
    T.part = 1; for (const z of [-2, 2]) T.path([[-54, 5, z], [-35, 5, z], [-35, 26, z], [-54, 26, z]], NAVY, 1.1, true); T.line([-54, 20.5, 2], [-35, 20.5, 2], NAVY, 1); for (const x of [-49.5, -39.5]) T.line([x, 23, 2], [x, 29.5, 2], NAVY, 1.2); T.path([[-51, 9, 3], [-46.5, 13, 3], [-43.5, 10.5, 3], [-38, 17.5, 3]], RED, 1.35); T.path([[-42.5, 17.5, 3], [-38, 17.5, 3], [-38, 13, 3]], RED, 1.35); /* a page of the calendar, with a line that moved */
    const X = -15, Y = 16, six = r => Array.from({ length: 6 }, (_, i) => [X + Math.cos(i * TAU / 6 + TAU / 12) * r, Y + Math.sin(i * TAU / 6 + TAU / 12) * r]); T.part = 2; for (const z of [-5, 5]) T.path(six(14).map(q => [...q, z]), AMBER, 1.15, true); six(14).forEach(q => T.line([...q, -5], [...q, 5], AMBER)); T.path([[X - 6, Y - 6, 0], [X + 1.6, Y - 1.6, 0], [X + 6, Y + 6, 0], [X - 1.6, Y + 1.6, 0]], NAVY, 1.1, true);
    T.part = 3; const C = [[13, 14, -10, BLUE], [30, 22, 0, NAVY], [47, 14, 10, BLUE]]; C.forEach(([x, y, z, c], n) => { const from = T.out.length; for (const d of [-1.2, 1.2]) T.path([[x - 7.5, y - 14, z + d], [x + 7.5, y - 14, z + d], [x + 7.5, y + 10, z + d], [x + 3.5, y + 14, z + d], [x - 7.5, y + 14, z + d]], c, 1.05, true); [9, 5, 1].forEach((v, i) => T.line([x - 4.5, y + v, z + 1.5], [x + [1, 4.5, 3][i], y + v, z + 1.5], c, .95)); T.disc(x + 2.5, y - 7, z + 1.5, 3, n === 1 ? AMBER : RED, 1.05, 'z', T.s * .95); for (let i = from; i < T.out.length; i++) T.out[i][5] = 200 + n; });
    const sea = (x, z, t) => -24 + Math.sin(x * .13 - t * .0016) * 5.5 + Math.sin(x * .05 + z * .12 + t * .0011) * 3.5; T.part = 4; const g = T.s * 1.7; for (let x = -56; x <= 56; x += g) for (let z = -22; z <= 22; z += g) { T.dot(x, sea(x, z, 0), z, Math.abs(z) > 22 - g ? RED : z > 0 ? BLUE : NAVY, Math.abs(z) > 22 - g ? 1.1 : .8); T.out[T.out.length - 1][5] = 300; }
    T.part = 0; const legs = [[[-31, 16, 0], [-29, 16, 0]], ...C.map(([x, y, z]) => [[-1, 16, 0], [mix(-1, x, .45), y > 20 ? 40 : -3, z * .6], [x, y > 20 ? 37.5 : -1.5, z]])]; legs.forEach(w => T.path(w, NAVY, .7));
    const go = travel(T, [{ part: 0, R: 2.6, c: RED, r: 1.15, at: 0, time: 3.4, way: [[-36, 16, 4], [-28, 16, 4], [-18, 16, 4]] }, ...legs.slice(1).map((way, i) => ({ part: 0, R: 2.4, c: AMBER, r: 1.15, at: i * .3, time: 4.5, way }))]);
    T.move = (q, t) => q[5] === 300 ? [q[0], sea(q[0], q[2], t), q[2]] : q[5] >= 200 ? [q[0], q[1] + Math.sin(t * .0016 - q[5] * 1.1) * 1.8, q[2]] : go(q, t); return [[-44, 37, 0], [-15, -4, 0], [48, 37, 8], [-30, -44, 20]];
  },
  /* the result on a screen, and three answers under it */
  decide(T) {
    T.part = 1; for (const z of [-3, 3]) { T.path([[-43, -8, z], [43, -8, z], [43, 46, z], [-43, 46, z]], NAVY, 1.15, true); } T.path([[-39, -4, 3], [39, -4, 3], [39, 42, 3], [-39, 42, 3]], BLUE, .65, true); for (const x of [-43, 43]) for (const y of [-8, 46]) T.line([x, y, -3], [x, y, 3], NAVY);
    const from = [-31, 16, 4]; ball(T, ...from, 3, NAVY, 1.1); [[34, RED], [18, AMBER], [3, BLUE]].forEach(([y, c]) => { let q = from; for (let u = .06; u <= 1.001; u += .06) { const o = [-31 + u * 56, mix(16, y, u ** 1.4) + Math.sin(u * 7 + y) * 1.4 * u, 4]; T.line(q, o, c, 1.05); q = o; } ball(T, ...q, 2.8, c, 1.1); }); T.line([-31, 1, 4], [-31, 38, 4], BLUE, .65);
    const B = [[-29, RED], [0, AMBER], [29, NAVY]]; B.forEach(([x, c], i) => { T.part = i + 2; for (const z of [-3, 3]) T.ring(x, -33, z, 12, c, 1.15, 'z'); T.ring(x, -33, 3, 9.5, c, .6, 'z'); if (i === 0) T.path([[x - 5, -33, 4], [x - 1.5, -37, 4], [x + 5.5, -28.5, 4]], c, 1.5); if (i === 1) for (const [v, k] of [[4, 2], [0, -2.5], [-4, 1]]) { T.line([x - 5.5, -33 + v, 4], [x + 5.5, -33 + v, 4], c, 1); ball(T, x + k, -33 + v, 5, 1.5, NAVY, 1.1); } if (i === 2) for (const k of [-1, 1]) T.line([x - 4.2, -33 - 4.2 * k, 4], [x + 4.2, -33 + 4.2 * k, 4], c, 1.5); });
    T.part = 0; const ways = B.map(([x]) => [[x * .8, -8, 0], [x * .93, -14, 0], [x, -20, 0]]); ways.forEach(w => T.path(w, NAVY, .7)); T.move = travel(T, ways.map((way, i) => ({ part: 0, R: 2.1, c: B[i][1], r: 1.15, at: i * .33, time: 3, way }))); return [[0, 54, 0], [-29, -54, 0], [0, -54, 0], [29, -54, 0]];
  },
  /* a forecast: the past in market bars, each with the ring of what was expected, then a range that opens from today, and the money invested under it */
  outlook(T) {
    const past = [[-54, -6, 9, 1], [-45, 1, 11, 1], [-36, -2, 8, 0], [-27, 6, 12, 1], [-18, 11, 9, 1]]; past.forEach(([x, y, h, up], i) => { T.part = 3; T.box(x, y, 0, 5.6, h, 5.6, up ? BLUE : RED, .8); T.line([x, y - h / 2 - 5, 0], [x, y - h / 2, 0], NAVY, 1); T.line([x, y + h / 2, 0], [x, y + h / 2 + 5, 0], NAVY, 1); T.ring(x, y + [3, -4, 5, -3, 2][i], 5, 2.2, AMBER, 1.15, 'z', T.s * .75); });
    const mid = x => 13 + (x + 9) * .24 + Math.sin(x * .09) * 1.6, wide = x => 1 + (x + 9) * .36; T.part = 0; for (let y = -40; y <= 34; y += T.s * 1.7) T.dot(-9, y, 0, NAVY, .9); for (const z of [-11, 11]) T.line([-60, -42, z], [58, -42, z], NAVY, .8);
    T.part = 1; for (let x = -7; x <= 50; x += 5.7) { const R = wide(x), n = Math.max(8, Math.round(TAU * R / (T.s * 1.15))); for (let i = 0; i < n; i++) { const a = i / n * TAU; T.dot(x, mid(x) + Math.sin(a) * R, Math.cos(a) * R * .75, Math.sin(a) > .75 ? AMBER : Math.sin(a) < -.75 ? RED : BLUE, .8); } } for (const [k, c] of [[1, AMBER], [0, NAVY], [-1, RED]]) { let q; for (let x = -9; x <= 50; x += 3) { const o = [x, mid(x) + wide(x) * k, 0]; if (q) T.line(q, o, c, 1.15); q = o; } }
    T.part = 2; const X = 53; for (const [R, c] of [[7, RED], [4, NAVY]]) for (const d of [-.8, .8]) T.ring(X + d, mid(50), 0, R, c, 1.2, 'x', T.s * .85); ball(T, X, mid(50), 0, 1.8, AMBER, 1.2, 2, T.s * .7);
    T.part = 4; [2, 3, 5, 7].forEach((n, i) => { const x = 3 + i * 14.5; for (let k = 0; k < n; k++) for (const d of [0, 2]) T.ring(x, -41 + k * 3.7 + d, 0, 5.4, AMBER, d ? .7 : 1.05, 'y', T.s * .9); T.ring(x, -39 + (n - 1) * 3.7, 0, 2.6, AMBER, .9, 'y', T.s * .9); });
    const go = k => Array.from({ length: 12 }, (_, i) => { const x = -54 + i * 9.45; return x < -12 ? [x, past[Math.round((x + 54) / 9)][1], 6] : [x, mid(x) + wide(x) * k * .55, 6 * k]; }); T.move = travel(T, [[0, RED, 0], [.8, AMBER, .34], [-.8, BLUE, .67]].map(([k, c, at]) => ({ part: 0, R: 2.3, c, r: 1.15, at, time: 8, way: go(k) }))); return [[24, 47, 0], [52, -9, 0], [-38, -20, 0], [26, -53, 0]];
  },
  trolley(T) {
    const top = [[-28, 20, -19], [42, 26, -19], [42, 26, 19], [-28, 20, 19]], low = [[-18, -14, -14], [34, -14, -14], [34, -14, 14], [-18, -14, 14]], at = (a, b, t) => a.map((v, i) => mix(v, b[i], t)); T.part = 3;
    T.path(top, NAVY, 1.1, true); T.path(low, NAVY, 1, true);
    for (let i = 0; i < 4; i++) { const a = top[i], b = top[(i + 1) % 4], c = low[i], d = low[(i + 1) % 4], n = i % 2 ? 6 : 10; for (let k = 0; k <= n; k++) T.line(at(a, b, k / n), at(c, d, k / n), BLUE, .6); for (const k of [.33, .66]) T.line(at(a, c, k), at(b, d, k), BLUE, .7); }
    for (const z of [-19, 19]) T.path([[-28, 20, z], [-42, 34, z]], NAVY, 1.1); T.line([-42, 34, -19], [-42, 34, 19], RED, 1.3); for (const z of [-14, 14]) T.path([[-18, -14, z], [-24, -32, z], [36, -32, z]], NAVY, 1);
    for (const x of [-20, 32]) for (const z of [-14, 14]) for (const w of [-1.2, 1.2]) { T.ring(x, -40, z + w, 6, NAVY, 1, 'z', T.s * .8); T.ring(x, -40, z + w, 2, RED, 1, 'z', T.s * .8); }
    T.part = 1; T.box(-4, 6, 2, 18, 38, 15, AMBER, .7); T.part = 2; T.box(22, 2, -3, 16, 28, 17, RED, .7);
    return [[-8, 36, 0], [34, 36, 0], [6, -24, 14]];
  },
  /* several companies around one centre */
  group(T) {
    const B = [[-34, -12, 18, 44, 18, BLUE], [-14, 24, 17, 34, 17, NAVY], [0, -6, 20, 82, 20, RED], [31, -14, 18, 58, 18, NAVY], [22, 24, 17, 40, 17, AMBER]];
    B.forEach(([x, z, w, h, d, c]) => { T.part = c === RED ? 1 : c === NAVY ? 2 : 3; T.box(x, -46 + h / 2, z, w, h, d, c, .72); }); T.part = 4; const g = T.s * 1.15; T.ring(0, -46, 2, 50, NAVY, .9, 'y', g); T.ring(0, -46, 2, 47, BLUE, .6, 'y', g);
    B.forEach(([x, z, , h], i) => { if (i === 2) return; const a = [x, h - 46, z], b = [0, 36, -6]; let q; for (let u = 0; u <= 1.001; u += .1) { const o = a.map((v, k) => mix(v, b[k], u) + (k === 1 ? Math.sin(u * Math.PI) * 9 : 0)); if (q) T.line(q, o, RED, .8); q = o; } });
    return [[0, 46, 0], [40, 20, -14], [-40, 8, 18], [4, -56, 30]];
  },
  /* scales: capital against the bad case */
  scales(T) {
    const have = 99, lose = 82, tilt = clamp((have - lose) / 26, -.34, .34), end = q => [q * 42 * Math.cos(tilt), 34 - q * 42 * Math.sin(tilt) * -1, 0];
    T.part = 3; T.turned(0, 0, 0, [[17, -48], [17, -44], [3, -41], [2.2, 34]], NAVY); T.disc(0, -48, 0, 17, NAVY, .6); T.ring(0, 34, 0, 4.5, RED, 1, 'z');
    T.line(end(-1), end(1), NAVY, 1, T.s * .8); T.line(end(-1).map((v, i) => v + (i === 1 ? 2.2 : 0)), end(1).map((v, i) => v + (i === 1 ? 2.2 : 0)), NAVY, 1, T.s * .8);
    const pan = (q, v, c) => { T.part = q < 0 ? 1 : 2; const [x, y] = end(q), b = y - 46; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5; T.line([x, y, 0], [x + Math.cos(a) * 19, b, Math.sin(a) * 19], PALE, .7); } T.turned(x, b, 0, [[19, 0], [15, -6], [7, -9], [1, -10]], NAVY, h => h > -.5 ? 1 : .55); const R = 4.2 + v * .085; for (let i = 0; i <= Math.PI * R / T.s; i++) { const p = i * T.s / R; T.ring(x, b - 7 + R - Math.cos(p) * R, 0, Math.sin(p) * R || .5, c, .9); } return [x, b - 16]; };
    const L = pan(-1, have, AMBER), R = pan(1, lose, lose > have ? RED : BLUE);
    return [[L[0], L[1] - 3, 0], [R[0], R[1] - 3, 0], [0, 46, 0]];
  },
  /* the company: seven cells that hold each other up */
  comb(T) {
    const R = 19.5, w = R * Math.sqrt(3) + 1.8, words = []; [[0, 0, 26, RED], ...[[-1, 20, NAVY], [0, 14, BLUE], [1, 20, NAVY], [2, 14, BLUE], [3, 20, NAVY], [4, 14, BLUE]].map(([k, h, c]) => [Math.cos(k * TAU / 6 + TAU / 12) * w, Math.sin(k * TAU / 6 + TAU / 12) * w, h, c])].forEach(([x, z, h, c], i) => { T.part = i + 1; T.prism(x, -14, z, R, h, c, .5); words.push([x, -14 + h, z]); });
    return words;
  },
  /* the logo: a pencil whose body is three bars */
  pencil(T) {
    [[-17, 28, NAVY], [0, 43, RED], [17, 60, AMBER]].forEach(([x, h, c], i) => { T.part = i + 1; T.prism(x, -16, 0, 9, h, c, .55, Math.PI / 6); }); T.part = 4;
    T.turned(0, 0, 0, [[26, -18], [8, -40]], BLUE, .8); T.turned(0, 0, 0, [[8, -40], [.6, -50]], NAVY, 1, T.s * .8);
    return [[-26, 21, 0], [-3, 36, 0], [24, 53, 0], [28, -38, 0]];
  },
  /* the Hexagon mark: the bars inside a hexagon */
  hexagon(T) {
    const p = r => Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + TAU / 12) * r, Math.sin(i * TAU / 6 + TAU / 12) * r]);
    for (const [r, z] of [[48, 13], [48, -13], [43, 13], [43, -13]]) T.part = r > 45 ? 3 : 2, T.path(p(r).map(q => [...q, z]), NAVY, 1, true); T.part = 3; p(48).forEach(([x, y]) => T.line([x, y, -13], [x, y, 13], NAVY));
    T.part = 2; const P = p(48); P.forEach((a, i) => { const b = P[(i + 1) % 6]; for (let k = 1; k < 12; k++) for (const z of [-6.5, 0, 6.5]) T.dot(mix(a[0], b[0], k / 12), mix(a[1], b[1], k / 12), z, BLUE, .6); });
    T.part = 1; [[-15, 24, BLUE], [0, 38, RED], [15, 50, AMBER]].forEach(([x, h, c]) => T.box(x, -25 + h / 2, 0, 10, h, 10, c));
    return [[0, -31, 13], [-38, 34, 0], [40, -36, 0]];
  },
  umbrella(T) {
    T.part = 1; const n = 8; for (let p = .1; p <= 1.32; p += T.s / 47) { const R = Math.sin(p) * 47, m = Math.max(8, Math.round(TAU * R / T.s)); for (let i = 0; i < m; i++) { const a = i / m * TAU, seg = a / TAU * n, rib = Math.abs(seg - Math.round(seg)) < .07, scallop = p > 1.16 ? Math.sin((seg % 1) * Math.PI) * 4 : 0; T.dot(Math.cos(a) * R, 2 + Math.cos(p) * 40 + scallop, Math.sin(a) * R, rib ? NAVY : Math.floor(seg) % 2 ? RED : BLUE, rib ? 1.1 : .66); } }
    T.part = 2; T.turned(0, 0, 0, [[1.3, -36], [1.3, 46]], NAVY, .9); T.part = 3; const hook = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; hook.push([7 + Math.cos(a) * 7, -36 + Math.sin(a) * 8, 0]); } T.path(hook, RED, 1.2);
    return [[0, 51, 0], [-24, -14, 0], [34, -38, 0]];
  },
  /* the portfolio: an investment wallet with three cards, and above it what a company may hold, whatever its industry */
  wallet(T) {
    const round = (w, h, r) => [[-w, -h, 1, 1], [w, -h, -1, 1], [w, h, -1, -1], [-w, h, 1, -1]].flatMap(([x, y, a, b], k) => [0, .5, 1].map(u => { const q = [Math.PI, -TAU / 4, 0, TAU / 4][k] + u * TAU / 4; return [x + a * r + Math.cos(q) * r, y + b * r + Math.sin(q) * r]; }));
    T.part = 0; const flat = (w, h, y, z, c, r) => T.path(round(w, h, 5).map(([a, b]) => [a, b + y, z]), c, r, true); flat(42, 23, -29, -8, NAVY, .9); flat(42, 19, -33, 8, NAVY, 1.2); flat(39, 16, -33, 8.5, BLUE, .6);
    for (const x of [-42, 42]) for (const y of [-46, -36, -26, -16]) T.line([x, y, -8], [x, y, 8], NAVY, .8); for (let x = -38; x <= 38; x += 7.6) T.line([x, -52, -8], [x, -52, 8], NAVY, .7); const g = T.s * 2.1; for (let x = -38; x <= 38; x += g) for (let y = -47; y <= -18; y += g) T.dot(x, y, 8, BLUE, .55);
    for (const z of [9, 11]) T.path([[42, -27, z], [25, -27, z], [21, -33, z], [25, -39, z], [42, -39, z]], RED, 1.1); T.disc(28, -33, 11, 2.8, AMBER, 1.1, 'z', T.s * .9);
    /* the cards: a shield, a line that rises, and one that turns back up */
    [[-23, .16, 2, BLUE, [[0, 7], [-5, 4], [-5, -2], [0, -7], [5, -2], [5, 4], [0, 7]]], [0, 0, 7, AMBER, [[-6, -6], [-2, -1], [1, -3], [6, 6], [1.5, 5], [6, 6], [6.5, 1]]], [23, -.16, 2, RED, [[-6, 6], [-1, -5], [2, -2], [6, 5]]]].forEach(([x, a, y, c, mark], i) => { T.part = i + 2; const c1 = Math.cos(a), d = Math.sin(a), at = ([u, v], z) => [x + u * c1 - v * d, y + u * d + v * c1, z], Z = (i - 1) * 4; for (const z of [Z - .8, Z + .8]) T.path(round(11, 21, 3).map(q => at([q[0], q[1] - 13], z)), c, 1.1, true); T.path(mark.map(([u, v]) => at([u, v - 4], Z + 1)), NAVY, 1.15); for (let u = -8; u <= 8; u += 4) for (let v = -30; v <= 4; v += 4) T.dot(...at([u, v], Z), c, .6); });
    /* what it holds: insurance, property, energy, retail and technology */
    const H = [-45, -23, 0, 23, 45].map(x => [x, 44 - (x / 45) ** 2 * 11]), from = T.out.length; T.part = 1; let [x, y] = H[0];
    for (let q = .25; q <= 1.5; q += T.s / 10) T.ring(x, y - 2 + Math.cos(q) * 9, 0, Math.sin(q) * 9.5, q % .5 < .25 ? RED : BLUE, .95); T.line([x, y - 9, 0], [x, y + 9, 0], NAVY, 1); T.path([[x, y - 9, 0], [x + 1.5, y - 11, 0], [x + 3.5, y - 9, 0]], NAVY, 1);
    [x, y] = H[1]; T.box(x - 2, y, 0, 9, 21, 8, NAVY, .7); T.box(x + 5.5, y - 4, 0, 6, 13, 7, BLUE, .7);
    [x, y] = H[2]; T.turned(x, y, 0, [[.6, 12], [3, 6], [6.6, 0], [7.4, -4], [6, -8], [2.5, -10.5], [.6, -11]], AMBER, 1);
    [x, y] = H[3]; for (const [w, v, d] of [[9.5, 2, 6], [8.4, -3.5, 5.3], [7.2, -9, 4.6]]) T.path([[x - w, y + v, -d], [x + w, y + v, -d], [x + w, y + v, d], [x - w, y + v, d]], RED, .95, true); for (const u of [-1, -.33, .33, 1]) for (const e of [-1, 1]) T.line([x + u * 9.5, y + 2, e * 6], [x + u * 7.2, y - 9, e * 4.6], RED, .75); T.path(Array.from({ length: 9 }, (_, k) => [x - Math.cos(k / 8 * Math.PI) * 8.5, y + 2 + Math.sin(k / 8 * Math.PI) * 9, 0]), NAVY, 1.1);
    [x, y] = H[4]; T.box(x, y, 0, 13, 13, 4, BLUE, .75); T.path([[x - 3, y - 3, 3], [x + 3, y - 3, 3], [x + 3, y + 3, 3], [x - 3, y + 3, 3]], AMBER, 1.1, true); for (const u of [-4, 0, 4]) for (const e of [-1, 1]) { T.line([x + u, y + e * 6.5, 0], [x + u, y + e * 10, 0], NAVY, .95); T.line([x + e * 6.5, y + u, 0], [x + e * 10, y + u, 0], NAVY, .95); }
    for (let i = from; i < T.out.length; i++) T.out[i][5] = 100;
    T.part = 0; const ways = H.map(([a, b]) => [[a, b - 13, 0], [a * .8, 12 + (b - 13 - 12) * .4, 0], [a * .55, -8, 0]]), go = travel(T, ways.map((way, i) => ({ part: 0, R: 2, c: AMBER, r: 1.1, at: (i * .37) % 1, time: 6, way })));
    T.move = (q, t) => { if (q[5] !== 100) return go(q, t); const i = Math.round(q[0] / 22.5); return [q[0], q[1] + Math.sin(t * .0011 + i * 1.3) * 1.6, q[2]]; };
    return [[-47, 11, 0], [-27, 24, 0], [0, 25, 0], [29, 24, 0]];
  },
  screen(T) {
    T.box(0, 10, 0, 100, 64, 7, NAVY, 0); T.box(0, 10, 0, 94, 58, 7, BLUE, 0); [[-29, 23, 28, 24, RED], [17, 23, 52, 24, BLUE], [-17, -5, 52, 22, NAVY], [29, -5, 28, 22, AMBER]].forEach(([x, y, w, h, c], i) => { T.part = i + 1; T.box(x, y, 8, w, h, 6, c, .6); }); T.part = 0;
    T.box(0, -31, -2, 12, 18, 5, NAVY, .5); T.turned(0, 0, 0, [[22, -42], [22, -39], [1, -39]], NAVY, .8);
    return [[-29, 23, 14], [17, 23, 14], [-17, -5, 14], [29, -5, 14]];
  },
  /* a barrel with the margin inside */
  barrel(T) {
    const level = .7; T.part = 1; T.turned(0, 0, 0, [[27, -46], [28.5, -30], [28.5, 30], [27, 46]], NAVY, .52, T.s * 1.3); for (const y of [-46, -16, 16, 46]) for (const d of [-1, 1]) T.ring(0, y + d, 0, 29.6, NAVY, 1); T.part = 3; T.ring(0, 46, 0, 24, NAVY, .7); for (const R of [4, 6]) T.ring(12, 46, 8, R, RED, 1); T.part = 2;
    const g = T.s * 1.7, top = -45 + 90 * level; for (let y = -45; y < top - g * .5; y += g) for (const R of [22, 13]) T.ring(0, y, 0, R, AMBER, .62, 'y', g); T.disc(0, top, 0, 25, AMBER, .95, 'y', T.s * 1.1);
    return [[0, -56, 10], [0, -8, 30], [46, 52, 0]];
  },
  envelope(T) { T.part = 3; T.box(0, 0, 0, 96, 62, 8, NAVY, .5); T.part = 1; for (const z of [4.4]) { for (const d of [0, 1.8]) T.path([[-47, 30 - d, z], [0, -8 - d, z], [47, 30 - d, z]], NAVY, 1); T.path([[-47, -30, z], [-12, 0, z]], BLUE, .7); T.path([[47, -30, z], [12, 0, z]], BLUE, .7); } T.part = 2; T.disc(0, -7, 7, 10, RED, 1, 'z'); return [[0, 40, 0], [0, -24, 8], [26, -42, 0]]; },
  /* a compass: the direction before the price */
  compass(T) {
    T.part = 3; for (const z of [-6, 0, 6]) T.ring(0, 0, z, 47, NAVY, z ? 1 : .7, 'z'); for (const z of [-6, 6]) T.ring(0, 0, z, 43, BLUE, .7, 'z');
    T.part = 2; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 6 ? i % 3 ? 37 : 34 : 29; T.line([Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(a) * 40, Math.sin(a) * 40, 0], i % 6 ? BLUE : NAVY, i % 6 ? .7 : 1.1); } T.ring(0, 0, 0, 24, BLUE, .6, 'z');
    T.part = 1; const a = .95, c = Math.cos(a), d = Math.sin(a), at = (u, v, z) => [u * c - v * d, u * d + v * c, z];
    for (const [k, col] of [[1, RED], [-1, AMBER]]) { for (const z of [-3, 5]) T.path([[0, 8], [36 * k, 0], [0, -8]].map(([u, v]) => at(u, v, z)), col, 1.1); T.line(at(36 * k, 0, -3), at(36 * k, 0, 5), col); T.line(at(0, 0, 5), at(36 * k, 0, 5), col, .8); for (const v of [4, -4]) T.line(at(0, v, 5), at(20 * k, v * .8, 5), col, .7); } T.ring(0, 0, 7, 4, NAVY, 1.1, 'z');
    return [[24, 30, 8], [-22, -20, 8], [0, -55, 0]];
  },
  /* the money behind a price: stacks of coins, and one that rolls away */
  coins(T) {
    const y0 = -46, coin = (x, y, z, c) => { T.ring(x, y, z, 14, c, 1); T.ring(x, y + 4.6, z, 14, c, 1); T.ring(x, y + 2.3, z, 14, c, .5, 'y', T.s * 2); };
    [[-34, -4, 5, BLUE], [0, -12, 9, NAVY], [34, -4, 13, AMBER]].forEach(([x, z, n, c], i) => { T.part = [1, 3, 4][i]; for (let k = 0; k < n; k++) coin(x + Math.sin(k * 2.3 + i) * 1.6, y0 + k * 6.4, z, c); T.ring(x + Math.sin((n - 1) * 2.3 + i) * 1.6, y0 + n * 6.4 - 1.8, z, 8, c, .8); });
    T.part = 2; for (const z of [20, 24]) T.ring(-10, y0 + 15, z, 14, RED, 1.05, 'z'); T.ring(-10, y0 + 15, 24, 9.5, RED, .8, 'z'); T.line([-10, y0 + 9, 24], [-10, y0 + 21, 24], RED, 1);
    return [[-34, -4, 0], [-10, -56, 26], [0, 20, 0], [30, 47, 0]];
  },
  /* return on invested capital: capital goes in, works inside the company, comes out as profit, and part of it goes back */
  roic(T) {
    const y0 = -30, coin = (x, y, z, R, c) => { T.ring(x, y, z, R, c, 1.05); T.ring(x, y + 3.6, z, R, c, 1.05); T.ring(x, y + 1.8, z, R, c, .5, 'y', T.s * 2); };
    T.part = 1; for (let i = 0; i < 7; i++) coin(-46 + Math.sin(i * 2.3), y0 + i * 5.2, 0, 11, i % 3 === 1 ? NAVY : BLUE); T.ring(-46, y0 + 34.8, 0, 6, BLUE, .9);
    T.part = 2; T.box(0, y0 + 18, 0, 34, 36, 22, NAVY, .5); for (const [x, h] of [[-11, 11], [0, 17], [11, 11]]) T.box(x, y0 + 36 + h / 2, 0, 7, h, 7, NAVY, .6); const W = [[-7, y0 + 21, 8, 9, 1], [8, y0 + 13, 6, 7, -9 / 7]]; W.forEach(([x, y, R, n], g) => { const o = []; for (let i = 0; i < n; i++) for (const [t, r] of [[0, R - 1.5], [.22, R + 1.5], [.5, R + 1.5], [.72, R - 1.5]]) { const a = (i + t) / n * TAU; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r, 13]); } const f = T.out.length; T.path(o, g ? AMBER : RED, 1.15, true); T.ring(x, y, 13, R * .35, g ? AMBER : RED, 1.1, 'z', T.s * .8); for (let i = f; i < T.out.length; i++) T.out[i][5] = -1 - g; });
    T.part = 3; for (let i = 0; i < 4; i++) coin(46 + Math.sin(i * 2), y0 + i * 5.2, 0, 11, AMBER); T.ring(46, y0 + 19.2, 0, 6, AMBER, .9);
    const back = Array.from({ length: 21 }, (_, i) => { const a = Math.PI * i / 20; return [Math.cos(a) * 46, 12 + Math.sin(a) * 30, 0]; }); T.part = 4; for (const z of [-2, 2]) T.path(back.map(([x, y]) => [x, y, z]), RED, 1.2); for (const z of [-2, 2]) T.path([[-53, 19, z], [-46, 10, z], [-38, 18, z]], RED, 1.25);
    T.part = 0; for (const z of [-15, 15]) T.line([-60, y0 - 1, z], [60, y0 - 1, z], NAVY, .8); const go = travel(T, [...[0, .5].map((at, i) => ({ part: 0, R: 2.5, c: i ? AMBER : BLUE, r: 1.15, at, time: 5, way: [[-34, y0 + 12, 8], [0, y0 + 12, 17], [34, y0 + 12, 8]] })), ...[0, .5].map(at => ({ part: 4, R: 2.7, c: AMBER, r: 1.15, at, time: 6, way: back }))]);
    T.move = (q, t) => { if (q[5] >= 0) return go(q, t); const [x, y, , , k] = W[-1 - q[5]], a = t * .0005 * k, c = Math.cos(a), d = Math.sin(a), u = q[0] - x, v = q[1] - y; return [x + u * c - v * d, y + u * d + v * c, q[2]]; }; return [[-46, -46, 0], [0, -46, 0], [46, -46, 0], [0, 52, 0]];
  },
  /* the grand map: the Hexagon System in the middle and seven subjects around it, on one road */
  atlas(T) {
    const at = i => { const a = TAU / 4 - i * TAU / 7; return [Math.cos(a) * 46, Math.sin(a) * 45]; }, six = [0, 1, 2, 3, 4, 5, 6].map(at), C = [...six.slice(0, 6), [0, 0], six[6]], put = (i, ps, c, r = 1.1, close) => { for (const z of [-2, 2]) T.path(ps.map(([u, v]) => [C[i][0] + u, C[i][1] + v, z]), c, r, close); }, part = i => { T.part = i + 1; return C[i]; };
    T.part = 0; const road = (a, b, p, q) => [0, .25, .5, .75, 1].map(k => { const u = mix(p, q, k); return [mix(a[0], b[0], u), mix(a[1], b[1], u), 0]; }), ways = []; for (let i = 0; i < 7; i++) ways.push(road(six[i], six[(i + 1) % 7], .36, .64)); six.forEach(q => ways.push(road([0, 0], q, .4, .62))); ways.forEach((w, i) => { for (const z of [-1.6, 1.6]) T.path(w.map(q => [q[0], q[1], z]), i < 7 ? NAVY : BLUE, i < 7 ? .95 : .8); });
    let [x, y] = part(0); for (const z of [-2, 2]) T.ring(x, y, z, 11, NAVY, 1.1, 'z'); T.ring(x, y, 2, 8.8, BLUE, .7, 'z'); put(0, [[6, 6], [-1.8, 1.8], [1.8, -1.8]], RED, 1.15, true); put(0, [[-6, -6], [-1.8, 1.8], [1.8, -1.8]], AMBER, 1.15, true);
    part(1); put(1, [[-11, -9], [11, -9], [11, 5], [4, 0], [4, 5], [-3, 0], [-3, 5], [-6, 3], [-11, 3]], NAVY, 1.1, true); put(1, [[-10, 3], [-9.3, 12], [-6.4, 12], [-5.8, 3]], RED, 1.1); for (const u of [-6.5, 0, 6.5]) put(1, [[u - 1.8, -6], [u + 1.8, -6], [u + 1.8, -2.6], [u - 1.8, -2.6]], AMBER, 1, true);
    [x, y] = part(2); const lid = k => Array.from({ length: 13 }, (_, i) => [-12 + i * 2, k * 7 * Math.sin(i / 12 * Math.PI)]); put(2, lid(1), BLUE); put(2, lid(-1), BLUE); for (const z of [-2, 2]) T.ring(x, y, z, 4.7, NAVY, 1.1, 'z'); T.disc(x, y, 2, 2.4, RED, 1.1, 'z', T.s * .8);
    [x, y] = part(3); put(3, [[0, -10], [0, 9]], NAVY, 1.15); put(3, [[-5.5, -10.5], [5.5, -10.5]], NAVY, 1.15); put(3, [[-10, 5], [0, 7.5], [10, 9]], NAVY, 1.15); for (const [u, v, c] of [[-10, 5, RED], [10, 9, AMBER]]) { put(3, [[u, v], [u - 4.6, v - 9], [u + 4.6, v - 9], [u, v]], c, .95); put(3, Array.from({ length: 7 }, (_, i) => [u - 4.6 + i * 1.53, v - 9 - 2.6 * Math.sin(i / 6 * Math.PI)]), c, 1.1); }
    [x, y] = part(4); for (const u of [-7.2, -2.4, 2.4, 7.2]) for (const v of [-7, -2]) put(4, [[u - 1.5, v - 1.5], [u + 1.5, v - 1.5], [u + 1.5, v + 1.5], [u - 1.5, v + 1.5]], u > 5 && v < -5 ? RED : u < -5 ? AMBER : BLUE, 1, true); put(4, [[-11, -10.5], [11, -10.5], [11, 8], [-11, 8]], NAVY, 1.1, true); put(4, [[-11, 3], [11, 3]], NAVY, 1); for (const u of [-6, 6]) put(4, [[u, 5.5], [u, 11]], RED, 1.2);
    [x, y] = part(5); for (const [u, v, c] of [[0, 5, RED], [-5.6, -4, BLUE], [5.6, -4, AMBER]]) for (const z of [-1.5, 1.5]) T.ring(x + u, y + v, z, 6.6, c, 1.15, 'z');
    [x, y] = part(6); const hex = r => Array.from({ length: 6 }, (_, i) => [Math.sin(i * TAU / 6) * r, Math.cos(i * TAU / 6) * r]); put(6, hex(14), RED, 1.25, true); put(6, hex(11.4), RED, .7, true); for (const k of [1, 3, 5]) put(6, [[0, 0], hex(11.4)[k]], NAVY, 1.15); T.disc(x, y, 3, 2.6, AMBER, 1.15, 'z', T.s * .8);
    part(7); [[-9, 5], [-3, 10], [3, 15]].forEach(([u, h], i) => put(7, [[u - 3, -10], [u + 3, -10], [u + 3, -10 + h], [u - 3, -10 + h]], [BLUE, NAVY, NAVY][i], 1.1, true)); put(7, [[9, -10], [9, 12]], NAVY, 1.15); put(7, [[9, 12], [1, 9.4], [9, 6.6]], RED, 1.2);
    T.part = 0; T.move = travel(T, ways.map((way, i) => ({ part: 0, R: i < 7 ? 1.8 : 1.5, c: i % 2 ? AMBER : RED, r: 1.1, at: (i * .37) % 1, time: 3.4, way }))); return C.map(([u, v]) => [u, v - 16.5, 0]);
  },
  /* demand: three buyers and what each of them will ask for */
  demand(T) {
    const y0 = -44, X = [-35, 0, 35]; X.forEach((x, i) => { T.part = i + 1; const c = [BLUE, NAVY, RED][i], k = [1, 1.08, 1.16][i]; ball(T, x, y0 + 38 * k, 0, 7 * k, c, .8, .6, T.s * 1.2); T.turned(x, y0, 0, [[9 * k, 0], [10.5 * k, 14 * k], [9.5 * k, 22 * k], [5.5 * k, 27 * k], [2.5 * k, 28.5 * k]], c, .68, T.s * 1.35); T.ring(x, y0, 0, 9 * k, c, 1.1); });
    const top = i => y0 + [52, 56, 60][i]; T.part = 1; for (let k = 0; k < 4; k++) T.box(X[0] - 9 + k * 6, top(0) + [3, 5, 2.5, 6][k], 0, 4, [6, 10, 5, 12][k], 4, BLUE, .8);
    T.part = 2; for (const z of [-1.5, 1.5]) T.ring(X[1], top(1) + 8, z, 8, NAVY, 1.1, 'z'); T.path([[X[1] - 6, top(1) + 6, 2], [X[1] - 2, top(1) + 10, 2], [X[1] + 1, top(1) + 6, 2], [X[1] + 6, top(1) + 11, 2]], RED, 1.2);
    T.part = 3; for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) T.box(X[2] - 8 + r * 4 + k * 8, top(2) + 3 + r * 7.2, 0, 6.6, 6.2, 6.6, AMBER, .75);
    T.part = 0; for (const z of [-12, 12]) T.line([-54, y0, z], [54, y0, z], NAVY, .8); T.move = travel(T, X.map((x, i) => ({ part: 0, R: 1.7, c: [AMBER, RED, AMBER][i], r: 1.1, at: i * .33, time: 3, way: [[x, y0 + 46, 6], [x, top(i) - 3, 6], [x, top(i), 5]] }))); return [[X[0], -55, 0], [X[1], -55, 0], [X[2], -55, 0]];
  },
  /* supply: the factory, the racks with the stock and the truck that brings it */
  supply(T) {
    const y0 = -34; T.part = 1; const o = [[-56, 0], [-28, 0], [-28, 24], [-37, 16], [-37, 24], [-46, 16], [-46, 24], [-50, 20.5], [-56, 20.5]]; for (const z of [-7, 7]) T.path(o.map(([x, y]) => [x, y0 + y, z]), NAVY, 1.05, true); o.forEach(([x, y]) => T.line([x, y0 + y, -7], [x, y0 + y, 7], NAVY, .9)); for (const x of [-49, -42, -35]) T.path([[x - 2, y0 + 5, 7.5], [x + 2, y0 + 5, 7.5], [x + 2, y0 + 10, 7.5], [x - 2, y0 + 10, 7.5]], AMBER, 1, true); T.turned(-53, y0 + 20.5, 0, [[2.4, 0], [1.9, 17]], RED, .95);
    T.part = 2; for (const x of [-18, 12]) for (const z of [-6, 6]) T.line([x, y0, z], [x, y0 + 56, z], NAVY, 1); for (const v of [1, 19, 37]) { for (const z of [-6, 6]) T.line([-18, y0 + v, z], [12, y0 + v, z], NAVY, .95); [-13, -3, 7].forEach((x, k) => { if (v === 37 && k === 2) return; T.box(x, y0 + v + 6.5, 0, 8, 10, 9, [BLUE, AMBER, BLUE, RED][(k + v) % 4], .7); }); }
    T.part = 3; const f = T.out.length; T.box(34, y0 + 17, 0, 24, 22, 15, BLUE, .6); const cab = [[47, 5], [58, 5], [58, 13], [54, 21], [47, 21]]; for (const z of [-7, 7]) T.path(cab.map(([x, y]) => [x, y0 + y, z]), RED, 1.1, true); cab.forEach(([x, y]) => T.line([x, y0 + y, -7], [x, y0 + y, 7], RED, .95)); T.path([[50, y0 + 13, 7.5], [56.5, y0 + 13, 7.5], [53.4, y0 + 19, 7.5], [50, y0 + 19, 7.5]], NAVY, .95, true); for (const x of [28, 37, 53]) for (const z of [-7.5, 7.5]) { T.ring(x, y0 + 3.6, z, 3.6, NAVY, 1.15, 'z', T.s * .85); T.ring(x, y0 + 3.6, z, 1.4, AMBER, 1, 'z', T.s * .8); } for (let i = f; i < T.out.length; i++) T.out[i][5] = 300;
    T.part = 0; for (const z of [-13, 13]) T.line([-60, y0 - .5, z], [62, y0 - .5, z], NAVY, .85); const go = travel(T, [0, .5].map(at => ({ part: 0, R: 2.4, c: AMBER, r: 1.1, at, time: 5, way: [[-30, y0 + 4, 11], [0, y0 + 3, 12], [24, y0 + 5, 11]] }))); T.move = (q, t) => q[5] === 300 ? [q[0] + Math.sin(t * .0011) * 1.6, q[1] + Math.sin(t * .009) * .18, q[2]] : go(q, t); return [[-42, y0 - 11, 0], [-3, y0 - 11, 0], [42, y0 - 11, 0]];
  },
  /* the monthly meeting: a round table, three departments and the plan that they agree */
  sop(T) {
    const y0 = -14; T.part = 0; for (const [R, r] of [[31, 1.1], [28, .7]]) T.ring(0, y0, 0, R, NAVY, r); T.ring(0, y0 - 3, 0, 31, NAVY, .9); T.turned(0, -44, 0, [[15, 0], [4, 4], [3.4, 28]], NAVY, .75);
    const seat = [[-42, 12], [0, -40], [42, 12]], C = [RED, AMBER, BLUE]; seat.forEach(([x, z], i) => { T.part = [1, 3, 2][i]; const c = C[i]; ball(T, x, 19, z, 6.6, c, .85, .6, T.s * 1.2); T.turned(x, -20, z, [[9, 0], [10, 14], [8.6, 24], [2.6, 30]], c, .7, T.s * 1.35); T.ring(x, -30, z, 8.5, NAVY, .9); T.line([x, -30, z], [x, -44, z], NAVY, .9); T.ring(x, -44, z, 6, NAVY, .8); });
    T.part = 1; for (let k = 0; k < 3; k++) T.box(-21 + k * 4.6, y0 + 2 + [2, 3.5, 5][k], 6, 3, [4, 7, 10][k], 3, RED, .9); T.part = 2; for (let k = 0; k < 2; k++) T.box(13 + k * 7.4, y0 + 3.4, 6, 5.6, 5.6, 5.6, BLUE, .8); T.part = 3; for (let k = 0; k < 4; k++) T.ring(0, y0 + 1 + k * 2.6, -17, 5, AMBER, 1);
    T.part = 4; const up = 41; for (const z of [-1.5, 1.5]) T.path([[-13, up - 11, z], [13, up - 11, z], [13, up + 11, z], [-13, up + 11, z]], NAVY, 1.15, true); T.line([-13, up + 5.5, 2], [13, up + 5.5, 2], NAVY, 1); for (const x of [-7, 7]) T.line([x, up + 8.5, 2], [x, up + 15, 2], RED, 1.25); T.path([[-6, up - 3, 2], [-1.5, up - 7.5, 2], [7, up + 2, 2]], RED, 1.5);
    T.part = 0; T.move = travel(T, seat.map(([x, z], i) => ({ part: 0, R: 2, c: C[i], r: 1.1, at: i * .33, time: 3.6, way: [[x * .62, y0 + 6, z * .6], [x * .2, y0 + 14, z * .2], [0, up - 15, 0]] }))); return [[-42, -53, 12], [42, -53, 12], [27, 31, -40], [-29, up + 9, 0]];
  },
  /* the budget as empty columns, the result inside them, the outlook that goes on, and the report */
  fpa(T) {
    const y0 = -36, H = [26, 32, 29, 38, 42], G = [22, 35, 26], x = i => -51 + i * 13.5; T.part = 1; H.forEach((h, i) => T.box(x(i), y0 + h / 2, 0, 10, h, 10, NAVY, 0)); T.part = 2; G.forEach((h, i) => T.box(x(i), y0 + h / 2, 0, 6.4, h, 6.4, h > H[i] ? AMBER : i === 2 ? RED : BLUE, .95));
    T.part = 3; const way = [[x(2), y0 + 34, 6], [x(3), y0 + 44, 6], [x(4), y0 + 52, 6], [x(4) + 9, y0 + 62, 6]]; T.path(way, RED, 1.15); T.path([[x(4) + 3, y0 + 61, 6], [x(4) + 9, y0 + 62, 6], [x(4) + 8.6, y0 + 55.6, 6]], RED, 1.2);
    T.part = 4; const X = 40; for (const z of [-2, 2]) T.path([[X - 17, y0, z], [X + 17, y0, z], [X + 17, y0 + 46, z], [X + 9, y0 + 54, z], [X - 17, y0 + 54, z]], NAVY, 1.15, true); T.path([[X + 9, y0 + 54, 2], [X + 9, y0 + 46, 2], [X + 17, y0 + 46, 2]], NAVY, 1); [[44, 8], [36, 4], [30, 9], [24, 6]].forEach(([v, w], k) => { T.line([X - 12, y0 + v, 3], [X - 1, y0 + v, 3], BLUE, 1); T.line([X + 12 - w, y0 + v, 3], [X + 12, y0 + v, 3], k ? BLUE : AMBER, 1.1); }); for (const v of [18, 16]) T.line([X - 12, y0 + v, 3], [X + 12, y0 + v, 3], NAVY, 1.1); T.disc(X + 7, y0 + 8, 3, 4, AMBER, 1.1, 'z', T.s * .9); T.line([X - 12, y0 + 8, 3], [X - 1, y0 + 8, 3], RED, 1.3);
    T.part = 0; for (const z of [-9, 9]) T.line([-60, y0 - .5, z], [60, y0 - .5, z], NAVY, .85); T.move = travel(T, [{ part: 3, R: 2.3, c: RED, r: 1.15, at: 0, time: 4, way }]); return [[x(3) + 4, y0 - 9, 8], [x(0) + 6, y0 - 9, 8], [x(3) - 3, y0 + 62, 0], [X, y0 - 9, 6]];
  },
  /* the whole of the work in one round: watch, price, protect, decide, invest. Coins go round and come back */
  rounds(T) {
    const R = 39, at = i => { const a = TAU / 4 - i * TAU / 5; return [Math.cos(a) * R, Math.sin(a) * R - 1]; }, C = [BLUE, RED, NAVY, RED, AMBER], S = [0, 1, 2, 3, 4].map(at), arc = (a, b, r = R) => Array.from({ length: 15 }, (_, k) => { const u = TAU / 4 - mix(a, b, k / 14) * TAU / 5; return [Math.cos(u) * r, Math.sin(u) * r - 1, 0]; });
    T.part = 0; for (let i = 0; i < 5; i++) { const w = arc(i + .31, i + .69); for (const z of [-2, 2]) T.path(w.map(q => [q[0], q[1], z]), NAVY, 1); const e = w[14], b = arc(i + .6, i + .6, R + 4)[0], d = arc(i + .6, i + .6, R - 4)[0]; for (const z of [-2, 2]) T.path([b, e, d].map(q => [q[0], q[1], z]), RED, 1.2); }
    const put = (i, ps, c, r = 1.1, close) => { for (const z of [-2, 2]) T.path(ps.map(([u, v]) => [S[i][0] + u, S[i][1] + v, z]), c, r, close); };
    T.part = 1; const lid = k => Array.from({ length: 13 }, (_, i) => [-12 + i * 2, k * 6.8 * Math.sin(i / 12 * Math.PI)]); put(0, lid(1), C[0]); put(0, lid(-1), C[0]); for (const z of [-2, 2]) T.ring(S[0][0], S[0][1], z, 4.6, NAVY, 1.1, 'z'); T.disc(S[0][0], S[0][1], 2, 2.4, RED, 1.1, 'z', T.s * .8);
    T.part = 2; const tag = [[-7, -9], [7, -9], [7, 4], [3, 9.5], [-3, 9.5], [-7, 4]]; put(1, tag, C[1], 1.1, true); tag.forEach(([u, v]) => T.line([S[1][0] + u, S[1][1] + v, -2], [S[1][0] + u, S[1][1] + v, 2], C[1])); T.ring(S[1][0], S[1][1] + 5.6, 2, 1.7, NAVY, 1, 'z', T.s * .8); for (const v of [-1, -5]) T.line([S[1][0] - 3.6, S[1][1] + v, 2], [S[1][0] + 3.6, S[1][1] + v, 2], AMBER, 1.1);
    T.part = 3; const sh = k => [[0, 10], [-5, 8], [-8.5, 7.5], [-8.5, -1], [-5.5, -6.5], [0, -10.5], [5.5, -6.5], [8.5, -1], [8.5, 7.5], [5, 8]].map(q => q.map(v => v * k)); put(2, sh(1), C[2], 1.1, true); put(2, sh(.72), BLUE, .7, true); put(2, [[-3.5, 0], [-.8, -3], [4, 3.6]], RED, 1.25);
    T.part = 4; put(3, [[-10, 0], [-3, 0]], NAVY, 1.15); [[8.5, AMBER], [0, NAVY], [-8.5, BLUE]].forEach(([v, c]) => { put(3, [[-3, 0], [2, v * .8], [7, v]], c, 1.1); ball(T, S[3][0] + 9, S[3][1] + v, 0, 2.5, c, 1.1, 2, T.s * .8); });
    T.part = 5; const [x, y] = S[4]; for (let k = 0; k < 4; k++) for (const d of [0, 2]) T.ring(x, y - 11 + k * 3.7 + d, 0, 7.6, AMBER, d ? .7 : 1.05); T.line([x, y + 3, 0], [x, y + 11, 0], NAVY, 1.1); for (const k of [-1, 1]) T.path([[x, y + 6, 0], [x + k * 3.5, y + 10.5, 0], [x + k * 8, y + 11, 0], [x + k * 5, y + 6.8, 0], [x, y + 6, 0]], BLUE, 1);
    T.part = 0; T.box(0, -3, 0, 15, 26, 12, NAVY, .5); for (const u of [-3.6, 3.6]) for (const v of [-9, -2, 5]) T.path([[u - 1.7, v - 1.7, 6.6], [u + 1.7, v - 1.7, 6.6], [u + 1.7, v + 1.7, 6.6], [u - 1.7, v + 1.7, 6.6]], AMBER, 1, true); /* the company stands in the middle */
    T.move = travel(T, [0, 1, 2, 3, 4].map(i => ({ part: 0, R: 2.3, c: i % 2 ? BLUE : AMBER, r: 1.15, at: (i * .4) % 1, time: 3.6, way: arc(i + .31, i + .69).map(q => [q[0], q[1], 0]) })));
    return S.map(([a, b], i) => [a * [1, 1.36, 1.1, 1.1, 1.36][i], b + [12, -14, -17, -17, -14][i], 0]);
  },
  /* a pipe that loses profit at three places, and what arrives in the end */
  leak(T) {
    const Y = 6, H = [-34, -10, 14], R = [13, 10.4, 7.8, 5.2], r = x => R[H.filter(h => x > h).length]; T.part = 0;
    for (let x = -56; x <= 36; x += T.s * 1.7) T.ring(x, Y, 0, r(x), Math.abs(x + 56) < 1 ? NAVY : BLUE, Math.abs(x + 56) < 1 ? 1.1 : .66, 'x', T.s * 1.2); [[-56, -34], [-34, -10], [-10, 14], [14, 36]].forEach(([a, b], i) => { for (const x of [a, b]) T.ring(x, Y, 0, R[i], NAVY, 1.1, 'x'); for (const k of [0, .25, .5, .75]) { const c = Math.cos(k * TAU) * R[i], d = Math.sin(k * TAU) * R[i]; T.line([a, Y + c, d], [b, Y + c, d], NAVY, .9); } });
    H.forEach((x, i) => { T.part = i + 1; const u = x + 5, b = Y - R[i + 1]; for (const k of [2.6, 3.6]) T.ring(u, b, 0, k, RED, 1.2, 'y', T.s * .8); for (const [k, c] of [[3.5, 1.1], [7, .8], [10, .6]]) T.ring(u, -46, 0, k, RED, c); });
    /* above each hole its cause: a price tag, a contract, a table with a gap */
    T.part = 1; const tag = [[-6, -8], [6, -8], [6, 4], [2.6, 8.5], [-2.6, 8.5], [-6, 4]]; for (const z of [-1.5, 1.5]) T.path(tag.map(([a, b]) => [-29 + a, 33 + b, z]), RED, 1.1, true); T.ring(-29, 38, 1.5, 1.6, NAVY, 1, 'z', T.s * .8); T.path([[-32, 32, 2], [-29, 28, 2], [-26, 32, 2]], AMBER, 1.2);
    T.part = 2; for (const z of [-1.5, 1.5]) T.path([[-12, 23, z], [2, 23, z], [2, 38, z], [-2, 42, z], [-12, 42, z]], NAVY, 1.1, true); for (const v of [37, 33]) T.line([-9, v, 2], [-1.5, v, 2], BLUE, 1); T.disc(-1.5, 27.5, 2, 2.6, RED, 1.1, 'z', T.s * .9);
    T.part = 3; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const x = 13 + a * 6, y = 25 + b * 6, gone = a === 1 && b === 1; T.path([[x - 2.4, y - 2.4, 0], [x + 2.4, y - 2.4, 0], [x + 2.4, y + 2.4, 0], [x - 2.4, y + 2.4, 0]], gone ? RED : BLUE, gone ? .7 : 1.05, true); }
    T.part = 4; T.path(Array.from({ length: 9 }, (_, k) => { const a = k / 8 * TAU / 4; return [36 + Math.sin(a) * 11, Y - 11 + Math.cos(a) * 11, 0]; }), NAVY, 1); for (const k of [-4.5, 4.5]) T.path(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU / 4; return [36 + Math.sin(a) * (11 + k), Y - 11 + Math.cos(a) * (11 + k), 0]; }), NAVY, 1.1);
    T.turned(47, -46, 0, [[2, 0], [13, .6], [13, 26]], NAVY, .62, T.s * 1.3); for (const v of [0, 26]) T.ring(47, -46 + v, 0, 13, NAVY, 1.1); for (const v of [3, 7, 11]) T.ring(47, -46 + v, 0, 11, AMBER, .8); T.disc(47, -32, 0, 11, AMBER, 1, 'y', T.s * 1.1);
    const flow = [0, .25, .5, .75].map(at => ({ part: 0, R: 3, c: AMBER, r: 1.1, at, time: 7, way: [[-54, Y, 0], [20, Y, 0], [36, Y, 0], [45, Y - 6, 0], [47, Y - 14, 0], [47, -31, 0]] })), fall = H.flatMap((x, i) => [0, .5].map(k => ({ part: i + 1, R: 2.1, c: RED, r: 1.15, at: (k + i * .17) % 1, time: 2.6, way: [[x + 5, Y - R[i + 1], 0], [x + 5, -16, 0], [x + 5, -45, 0]] })));
    T.move = travel(T, [...flow, ...fall]); return [[-31, 51, 0], [-5, 52, 0], [24, 45, 0], [47, -56, 0]];
  },
  /* growth as a tree: its own branches, a branch joined to it, roots that spread, and a young tree in new ground */
  growth(T) {
    const X = -14, Y = -30, limb = (ps, c, a, b) => { for (let i = 1; i < ps.length; i++) { const [p, q] = [ps[i - 1], ps[i]], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / (T.s * 1.25))); for (let k = 0; k < n; k++) { const u = (i - 1 + k / n) / (ps.length - 1); T.ring(mix(p[0], q[0], k / n), mix(p[1], q[1], k / n), mix(p[2], q[2], k / n), mix(a, b, u), c, .75, 'y', T.s * 1.1); } } };
    T.part = 1; limb([[X, Y, 0], [X, -14, 0], [X + 1, 2, 0], [X, 22, 0]], NAVY, 6, 2.6); limb([[X, -4, 0], [X - 11, 6, 3], [X - 20, 13, 5]], NAVY, 3, 1.4); limb([[X, 6, 0], [X - 6, 16, -6], [X - 10, 24, -8]], NAVY, 2.4, 1.2);
    for (const [x, y, z, R, c] of [[X, 34, 0, 14, BLUE], [X - 25, 20, 5, 11, BLUE], [X - 14, 34, -9, 9, NAVY]]) ball(T, x, y, z, R, c, .7, .6, T.s * 1.35); for (const [x, y, z] of [[X - 2, 33, 9], [X + 6, 27, 9], [X - 27, 17, 13], [X + 4, 41, 8], [X - 20, 24, 12]]) ball(T, x, y, z, 2.5, AMBER, 1.15, 2, T.s * .85);
    T.part = 2; limb([[X + 1, -6, 0], [X + 12, 2, 3], [X + 23, 12, 4]], RED, 3, 1.6); for (const k of [0, 2, 4]) T.ring(X + 5 + k, -3 + k * .75, 1, 4.6, AMBER, 1.25, 'x', T.s * .8); ball(T, X + 29, 20, 4, 11, RED, .75, .6, T.s * 1.35); for (const [x, y] of [[X + 27, 18], [X + 33, 24]]) ball(T, x, y, 12, 2.5, AMBER, 1.15, 2, T.s * .85);
    T.part = 3; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, L = 17 + (i * 7 % 5) * 3; T.path([[X + Math.cos(a) * 5, Y, Math.sin(a) * 5], [X + Math.cos(a) * L * .55, Y - 5, Math.sin(a) * L * .55], [X + Math.cos(a + .2) * L, Y - 13, Math.sin(a + .2) * L]], NAVY, .95); } const from = T.out.length; for (const R of [13, 21, 29]) T.ring(X, Y, 0, R, BLUE, .8, 'y', T.s * 1.2); for (let i = from; i < T.out.length; i++) T.out[i][5] = 50;
    T.part = 4; const P = 42; T.turned(P, -44, 0, [[6.5, 0], [9.5, 13]], NAVY, .75); for (const v of [0, 13]) T.ring(P, -44 + v, 0, v ? 9.5 : 6.5, NAVY, 1.1); T.disc(P, -32, 0, 8, AMBER, .8, 'y', T.s * 1.3); T.line([P, -31, 0], [P, -10, 0], NAVY, 1.15); for (const [k, v, L] of [[1, -20, 10], [-1, -15, 11], [1, -11, 8], [-1, -9, 7]]) T.path([[P, v, 0], [P + k * L * .45, v + 5.5, 1], [P + k * L, v + 7, 2], [P + k * L * .65, v + 1.6, 1]], AMBER, 1.1, true);
    T.part = 0; const go = travel(T, [[[X, Y - 8, 0], [X, 0, 0], [X, 28, 0]], [[X, Y - 8, 0], [X, -6, 0], [X + 14, 4, 3], [X + 26, 16, 4]], [[X + 6, Y, 8], [14, -24, 10], [30, -22, 6], [P, -31, 0]]].map((way, i) => ({ part: 0, R: 2.2, c: AMBER, r: 1.15, at: i * .33, time: 5, way })));
    T.move = (q, t) => { if (q[5] !== 50) return go(q, t); const k = 1 + Math.sin(t * .0009) * .09; return [X + (q[0] - X) * k, q[1], q[2] * k]; }; return [[X - 30, 48, 0], [X + 34, 38, 0], [X - 8, -52, 10], [P, -55, 0]];
  },
  /* the year in twelve columns: the months behind us, those ahead, a promotion, the place where the year lands and the money it needs */
  months(T) {
    const h = [17, 20, 23, 21, 26, 29, 33, 45, 30, 37, 42, 47], x = i => -53 + i * 8.6, y0 = -22; T.part = 0; for (const z of [-7, 7]) T.line([-59, y0, z], [58, y0, z], NAVY, .8);
    h.forEach((v, i) => { const done = i < 6; T.part = done ? 1 : 2; const c = done ? BLUE : NAVY, k = i === 7 ? 28 : v; T.box(x(i), y0 + k / 2, 0, 5.8, k, 5.8, c, done ? .8 : 0); if (i === 7) { T.part = 3; T.box(x(i), y0 + 28 + (v - 28) / 2, 0, 5.8, v - 28, 5.8, AMBER, 1); } });
    T.part = 3; const s = [x(7), y0 + 55]; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; T.line([s[0] + Math.cos(a) * 2.6, s[1] + Math.sin(a) * 2.6, 0], [s[0] + Math.cos(a) * 5.6, s[1] + Math.sin(a) * 5.6, 0], AMBER, 1.15); }
    T.part = 4; const way = Array.from({ length: 13 }, (_, k) => { const u = k / 12; return [mix(x(5), 53, u), mix(y0 + 32, 31, u) + Math.sin(u * Math.PI) * 13, 9]; }); T.path(way, RED, 1); for (const R of [3, 6, 9]) for (const d of [-.7, .7]) T.ring(53 + d, 31, 9, R, R === 6 ? NAVY : RED, 1.15, 'x', T.s * .9);
    T.part = 5; h.forEach((v, i) => { const n = [1, 1, 2, 2, 2, 3, 3, 2, 3, 3, 3, 3][i]; for (let k = 0; k < n; k++) for (const d of [0, 1.7]) T.ring(x(i), y0 - 28 + k * 4.2 + d, 0, 3.5, AMBER, d ? .75 : 1.1, 'y', T.s * .85); }); for (const z of [-7, 7]) T.line([-59, y0 - 29.5, z], [58, y0 - 29.5, z], NAVY, .8);
    T.part = 0; T.move = travel(T, [{ part: 4, R: 2.8, c: RED, r: 1.2, at: 0, time: 6, way }, ...[1, 4, 8, 10].map((i, n) => ({ part: 5, R: 1.7, c: AMBER, r: 1.1, at: n * .25, time: 3.5, way: [[x(i), y0 - 14, 7], [x(i), y0 - 4, 9], [x(i), y0 + 2, 8]] }))]);
    return [[x(1), y0 + 30, 0], [x(9), y0 - 8, 10], [x(7) - 3, y0 + 67, 0], [50, 48, 9], [x(3), -60, 0]];
  },
  /* a shield in four fields: what keeps a company standing in a bad year */
  shield(T) {
    const half = y => y > 8 ? 38 : 38 * Math.sqrt(Math.max(0, 1 - ((8 - y) / 56) ** 2)), top = x => 40 + Math.cos(x / 38 * Math.PI) * 4, bulge = (x, y) => 15 * (1 - (x / 46) ** 2) * (1 - ((y - 4) / 66) ** 2), put = (x, y, c, r, k = 1) => { T.part = (y > 4 ? 1 : 3) + (x > 0 ? 1 : 0); T.dot(x, y, bulge(x, y) * k, c, r); };
    const own = (x, y) => y > 4 ? x > 0 ? NAVY : BLUE : x > 0 ? AMBER : RED, g = T.s * 1.45;
    for (let y = -46; y < 44; y += g) for (let x = g / 2; x < half(y) - 2; x += g) for (const q of [-1, 1]) if (y < top(x) - 2 && Math.abs(y - 4) > 1.6) put(q * x, y, own(q * x, y), .66);
    for (const k of [1, .55]) { for (let y = -48; y < 38; y += T.s * (y < -36 ? .3 : .9)) for (const q of [-1, 1]) put(q * half(y), y, NAVY, 1.05, k); for (let x = -38; x <= 38; x += T.s) put(x, top(x), NAVY, 1.05, k); }
    for (let y = -46; y < top(0); y += T.s) put(.01, y, NAVY, .9); for (let x = -37; x <= 37; x += T.s) put(x, 4, NAVY, .9);
    return [[-18, 23, 14], [18, 23, 14], [-15, -14, 14], [15, -14, 14]];
  },
  /* three steps inside one ring: see, improve, join */
  steps(T) {
    [[-33, 18, BLUE], [0, 38, NAVY], [33, 60, RED]].forEach(([x, h, c], i) => { T.part = i + 1; T.prism(x, -44, 0, 17, h, c, .55, Math.PI / 6); if (i) T.line([x - 33 + 6, -44 + h - 18, 0], [x - 17, -44 + h - 3, 0], AMBER, 1); });
    T.part = 4; for (const R of [55, 58]) T.ring(0, -45, 0, R, AMBER, 1, 'y', T.s * 1.1); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; T.line([Math.cos(a) * 56.5, -45, Math.sin(a) * 56.5], [Math.cos(a) * 56.5, -34, Math.sin(a) * 56.5], AMBER, 1); } T.ring(0, -34, 0, 56.5, AMBER, .7, 'y', T.s * 1.6);
    return [[-33, -18, 0], [0, 3, 0], [33, 25, 0], [0, -48, 56]];
  },
  /* what Hexagon offers: seven cells that form one hexagon */
  modules(T) {
    const R = 17.4, six = (x, y, r) => Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * TAU / 6 + TAU / 12) * r, y + Math.sin(i * TAU / 6 + TAU / 12) * r]), at = [[0, 0], ...[2, 1, 0, 5, 4, 3].map(k => [Math.cos(k * TAU / 6) * 32, Math.sin(k * TAU / 6) * 32])], C = [RED, NAVY, BLUE, NAVY, AMBER, BLUE, AMBER];
    at.forEach(([x, y], i) => { T.part = i + 1; const P = six(x, y, R), d = i ? 5 : 9; for (const z of [-d, d]) { T.path(P.map(q => [...q, z]), C[i], 1.05, true); T.path(six(x, y, R * .82).map(q => [...q, z]), C[i], .6, true); } P.forEach(q => T.line([...q, -d], [...q, d], C[i], .9)); });
    return at.map(([x, y], i) => [x, y, i ? 6 : 10]);
  },
  /* from the whole company down to one sale: a tree of levels, and a lens on the place where a change began */
  levels(T) {
    const rows = [[[0, 0]], [[-24, 0], [0, 0], [24, 0]], [[-40, 0], [-20, 0], [0, 0], [20, 0], [40, 0]], [[-46, 0], [-30.6, 0], [-15.3, 0], [0, 0], [15.3, 0], [30.6, 0], [46, 0]]], Y = [42, 15, -12, -39], S = [17, 12, 9, 6.5], way = [[0, 0], [1, 2], [2, 3], [3, 4]], at = ([r, n]) => [rows[r][n][0], Y[r], 0];
    rows.forEach((row, r) => row.forEach(([x], n) => { const hot = way.some(([a, b]) => a === r && b === n); T.part = r === 0 ? 1 : r === 3 ? 3 : 2; T.box(x, Y[r], 0, S[r], S[r] * .8, S[r], hot ? RED : r % 2 ? NAVY : BLUE, .7);
      if (r) { T.part = 0; const up = rows[r - 1].reduce((v, [u], m) => Math.abs(u - x) < Math.abs(rows[r - 1][v][0] - x) ? m : v, 0); T.line([x, Y[r] + S[r] * .4, 0], [rows[r - 1][up][0], Y[r - 1] - S[r - 1] * .4, 0], hot ? RED : NAVY, hot ? 1 : .6); } }));
    T.part = 4; const [x, y] = at(way[3]); for (const z of [7, 9]) T.ring(x, y, z, 11, AMBER, 1.25, 'z'); for (const o of [-1, 1]) T.line([x + 7.8 + o, y - 7.8 + o, 8], [x + 19 + o, y - 19 + o, 8], AMBER, 1.25);
    T.move = travel(T, [0, .5].map(u => ({ part: 0, R: 3, c: AMBER, r: 1.15, at: u, time: 6, way: way.map(at).map(([a, b]) => [a, b, 11]) }))); return [[15, 50, 0], [-48, 6, 0], [-36, -52, 0], [36, -60, 8]];
  },
  /* the bridge from one margin to the next: what price, volume, mix and cost each did to it */
  bridge(T) {
    const B = [[-42, -46, 52, NAVY, 0], [-25, 6, 20, AMBER, 1], [-8, 26, 14, BLUE, 2], [9, 18, 22, RED, 3], [26, 4, 14, RED, 4], [43, -46, 50, NAVY, 0]]; let last;
    B.forEach(([x, y, h, c, p]) => { T.part = p; T.box(x, y + h / 2, 0, 12, h, 14, c, p ? .8 : .55); T.part = 0; const from = p === 0 && last === undefined ? null : last; if (from) for (const z of [-7, 7]) T.line([from[0] + 6, from[1], z], [x - 6, from[1], z], NAVY, .7); last = [x, p === 3 || p === 4 ? y : y + h]; });
    T.part = 0; for (const z of [-12, 12]) T.line([-53, -46, z], [54, -46, z], NAVY, .8); for (const x of [-53, 54]) T.line([x, -46, -12], [x, -46, 12], NAVY, .8);
    T.move = travel(T, [0, .5].map(at => ({ part: 0, R: 2.6, c: RED, r: 1.15, at, time: 8, way: [[-42, 11, 0], [-31, 11, 0], [-25, 31, 0], [-14, 31, 0], [-8, 45, 0], [3, 45, 0], [9, 45, 0], [15, 23, 0], [26, 23, 0], [33, 9, 0], [43, 9, 0]] })));
    return [[-27, 36, 0], [-8, 51, 0], [14, 46, 0], [31, -5, 0]];
  },
  /* the pricing engine: what goes in, the rules around it, the wheel inside, and the price that comes out */
  engine(T) {
    const six = r => Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + TAU / 12) * r, Math.sin(i * TAU / 6 + TAU / 12) * r]); T.part = 2; for (const [r, z] of [[31, 10], [31, -10], [27, 10], [27, -10]]) T.path(six(r).map(q => [...q, z]), NAVY, 1.05, true); six(31).forEach(q => T.line([...q, -10], [...q, 10], NAVY)); six(31).forEach(q => ball(T, ...q, 0, 3.4, AMBER, 1.05));
    T.part = 3; const o = []; for (let i = 0; i < 12; i++) for (const [t, r] of [[0, 14], [.22, 18.5], [.5, 18.5], [.72, 14]]) { const a = (i + t) / 12 * TAU; o.push([Math.cos(a) * r, Math.sin(a) * r]); } const from = T.out.length; for (const z of [-5, 5]) { T.path(o.map(q => [...q, z]), RED, 1.05, true); T.ring(0, 0, z, 6, RED, 1, 'z'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; T.line([Math.cos(a) * 6, Math.sin(a) * 6, z], [Math.cos(a) * 13, Math.sin(a) * 13, z], RED, .8); } } o.forEach((q, i) => i % 4 && i % 4 < 3 && T.line([...q, -5], [...q, 5], RED, .8)); for (let i = from; i < T.out.length; i++) T.out[i][5] = -1;
    const ways = [26, 0, -26].map(y => [[-58, y, 0], [-44, y, 0], [-32, y * .55, 0], [-20, y * .3, 0]]); T.part = 1; ways.forEach((w, i) => { for (const z of [-3, 3]) T.path(w.map(([x, y]) => [x, y, z]), BLUE, .75); T.ring(-58, [26, 0, -26][i], 0, 5.5, BLUE, 1.1, 'x'); });
    T.part = 4; const X = 47, tag = [[-9, -12], [9, -12], [9, 5], [4, 12], [-4, 12], [-9, 5]].map(([x, y]) => [X + x, y]); for (const z of [-4, 4]) { T.path(tag.map(q => [...q, z]), AMBER, 1.2, true); T.ring(X, 7, z, 2, AMBER, 1.1, 'z', T.s * .8); } for (const y of [-1, -6]) T.line([X - 5, y, 5], [X + 5, y, 5], RED, 1.2);
    const go = travel(T, [...ways.flatMap((way, i) => [0, .5].map(at => ({ part: 1, R: 3, c: [BLUE, NAVY, AMBER][i], r: 1.1, at: at + i * .16, time: 5, way }))), { part: 4, R: 3, c: RED, r: 1.15, at: .3, time: 4, way: [[18, 0, 6], [28, 0, 8], [38, 0, 8]] }]);
    T.move = (q, t) => { if (q[5] >= 0) return go(q, t); const a = -t * .0005, c = Math.cos(a), d = Math.sin(a); return [q[0] * c - q[1] * d, q[0] * d + q[1] * c, q[2]]; }; return [[-50, 38, 0], [0, 43, 0], [0, -4, 12], [47, 20, 0]];
  },
  /* one price on its way: asked, approved, invoiced, compared, and back to the start */
  execution(T) {
    const P = [[-32, 27], [32, 27], [32, -27], [-32, -27]], sheet = ([x, y], c, w = 11, h = 14) => { for (const z of [-2.5, 2.5]) T.path([[x - w, y - h, z], [x + w, y - h, z], [x + w, y + h, z], [x - w, y + h, z]], c, 1.05, true); };
    T.part = 1; sheet(P[0], BLUE); for (const [v, w] of [[8, 14], [2, 14], [-4, 9]]) T.line([P[0][0] - 7, P[0][1] + v, 3], [P[0][0] - 7 + w, P[0][1] + v, 3], NAVY, 1.05);
    T.part = 2; const hex = r => Array.from({ length: 6 }, (_, i) => [P[1][0] + Math.cos(i * TAU / 6 + TAU / 12) * r, P[1][1] + Math.sin(i * TAU / 6 + TAU / 12) * r]); for (const z of [-4, 4]) T.path(hex(16).map(q => [...q, z]), RED, 1.1, true); hex(16).forEach(q => T.line([...q, -4], [...q, 4], RED)); T.path([[P[1][0] - 7, P[1][1], 5], [P[1][0] - 2, P[1][1] - 6, 5], [P[1][0] + 8, P[1][1] + 7, 5]], RED, 1.5);
    T.part = 3; sheet(P[2], NAVY); for (const v of [8, 3]) T.line([P[2][0] - 7, P[2][1] + v, 3], [P[2][0] + 7, P[2][1] + v, 3], BLUE, 1); T.disc(P[2][0] + 3, P[2][1] - 6, 3, 4.5, AMBER, 1, 'z');
    T.part = 4; T.box(P[3][0] - 7, P[3][1], 0, 9, 28, 9, NAVY, .7); T.box(P[3][0] + 7, P[3][1] - 4, 0, 9, 20, 9, BLUE, .7); T.box(P[3][0] + 7, P[3][1] + 10, 0, 9, 8, 9, RED, 1);
    T.part = 0; const legs = [[[-17, 29, 0], [0, 33, 0], [14, 29, 0]], [[36, 9, 0], [39, 0, 0], [36, -11, 0]], [[17, -29, 0], [0, -33, 0], [-16, -29, 0]], [[-36, -11, 0], [-39, 0, 0], [-36, 11, 0]]]; legs.forEach((w, i) => { T.path(w, i === 3 ? AMBER : NAVY, .9); const [x, y] = w[2], [a, b] = [[1, 0], [0, -1], [-1, 0], [0, 1]][i]; for (const q of [-1, 1]) T.line([x, y, 0], [x - a * 5 + b * q * 4, y - b * 5 + a * q * 4, 0], i === 3 ? AMBER : NAVY, 1); });
    const loop = [...P, P[0]].flatMap(([x, y], i, all) => i < 4 ? [0, .25, .5, .75].map(u => [mix(x, all[i + 1][0], u) * 1.02, mix(y, all[i + 1][1], u) * 1.02, 9]) : [[x, y, 9]]); T.move = travel(T, [0, .33, .66].map((at, i) => ({ part: 0, R: 3.2, c: i ? AMBER : RED, r: 1.15, at, time: 13, way: loop })));
    return [[-32, 48, 0], [32, 50, 0], [32, -48, 0], [-32, -48, 0]];
  },
  /* one tracker, seen by each user who has a part in the price */
  involved(T) {
    T.part = 1; T.box(0, 26, -4, 74, 46, 6, NAVY, 0); T.box(0, 26, -4, 69, 41, 6, BLUE, 0); for (const [i, h] of [16, 24, 20, 29].entries()) { const x = -24 + i * 16; T.box(x, 9 + h / 2, 3, 8, h, 5, i === 2 ? BLUE : NAVY, .7); if (i === 2) T.box(x, 9 + h + 4, 3, 8, 6, 5, RED, 1); }
    const U = [[-36, 2, BLUE], [0, 3, RED], [36, 4, AMBER]]; U.forEach(([x, p, c]) => { T.part = p; ball(T, x, -22, 6, 6.2, c, 1.05); T.turned(x, -47, 6, [[12, 0], [12, 5], [9.5, 12], [5, 16], [1, 17]], c, .9); T.ring(x, -47, 6, 12, c, 1.1); });
    T.part = 0; const ways = U.map(([x]) => [[x * .55, 3, 2], [x * .8, -6, 5], [x, -14, 6]]); ways.forEach(w => T.path(w, NAVY, .75)); T.move = travel(T, ways.flatMap((way, i) => [0, .5].map(at => ({ part: 0, R: 2.3, c: i % 2 ? AMBER : RED, r: 1.15, at: (at + i * .17) % 1, time: 4, way }))));
    return [[0, 55, 0], [-36, -57, 6], [0, -57, 6], [36, -57, 6]];
  },
  /* ---- the career behind the company: one picture for each industry, read from left to right ---- */
  /* three industries on one line, and the method that all three lead to */
  lineage(T) {
    const X = [-42, 0, 42], Y = 24; T.part = 1; for (let p = .12; p <= 1.4; p += T.s / 15) { const R = Math.sin(p) * 15, m = Math.max(6, Math.round(TAU * R / T.s)); for (let i = 0; i < m; i++) { const a = i / m * TAU; T.dot(X[0] + Math.cos(a) * R, Y - 2 + Math.cos(p) * 13, Math.sin(a) * R, Math.floor(a / TAU * 8) % 2 ? RED : BLUE, .9); } } T.line([X[0], Y - 16, 0], [X[0], Y + 13, 0], NAVY, 1.1); T.path([[X[0], Y - 16, 0], [X[0] + 2, Y - 19, 0], [X[0] + 5, Y - 18, 0], [X[0] + 6, Y - 15, 0]], NAVY, 1.1);
    T.part = 2; const top = [[-12, 9, -8], [13, 11, -8], [13, 11, 8], [-12, 9, 8]], low = [[-8, -6, -6], [10, -6, -6], [10, -6, 6], [-8, -6, 6]], on = q => [X[1] + q[0], Y + q[1], q[2]]; T.path(top.map(on), NAVY, 1.1, true); T.path(low.map(on), NAVY, 1.05, true); top.forEach((a, i) => { const b = top[(i + 1) % 4], c = low[i], d = low[(i + 1) % 4]; for (let u = 0; u < 1; u += .2) T.line(on(a.map((v, q) => mix(v, b[q], u))), on(c.map((v, q) => mix(v, d[q], u))), BLUE, .75); });
    for (const z of [-8, 8]) T.line(on([-12, 9, z]), on([-18, 14, z]), RED, 1.2); T.line(on([-18, 14, -8]), on([-18, 14, 8]), RED, 1.3); for (const x of [-5, 8]) for (const z of [-6, 6]) T.ring(X[1] + x, Y - 13, z, 3.2, NAVY, 1.05, 'z', T.s * .8); T.box(X[1] + 1, Y + 5, 0, 9, 15, 7, AMBER, .8);
    T.part = 3; T.turned(X[2], Y - 2, 0, [[.6, 19], [4, 11], [9.5, 2], [11.5, -4], [10.5, -10], [6, -14.5], [.6, -16]], AMBER, .95); T.ring(X[2], Y - 6, 0, 11.6, NAVY, .9);
    T.part = 4; const hex = r => Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + TAU / 12) * r, -30 + Math.sin(i * TAU / 6 + TAU / 12) * r]); for (const z of [-5, 5]) { T.path(hex(18).map(q => [...q, z]), NAVY, 1.15, true); T.path(hex(15.5).map(q => [...q, z]), BLUE, .7, true); } hex(18).forEach(q => T.line([...q, -5], [...q, 5], NAVY)); [[-6, 8, BLUE], [0, 13, RED], [6, 18, AMBER]].forEach(([x, h, c]) => T.box(x, -39 + h / 2, 0, 4, h, 5, c));
    T.part = 0; const legs = [[[-24, Y + 2, 0], [-20, Y + 2, 0]], [[17, Y, 0], [28, Y, 0]]], down = [[[X[0], 1, 0], [X[0], -14, 0], [-31, -25, 0], [-17, -27, 0]], [[0, 5, 0], [0, -3, 0], [0, -11, 0]], [[X[2], 4, 0], [X[2], -14, 0], [31, -25, 0], [17, -27, 0]]]; legs.forEach(w => T.path(w, RED, 1)); down.forEach(w => T.path(w, NAVY, .85));
    T.move = travel(T, down.flatMap((way, i) => [0, .5].map(at => ({ part: 0, R: 2.4, c: [RED, BLUE, AMBER][i], r: 1.15, at: (at + i * .17) % 1, time: 5, way })))); return [[X[0], 47, 0], [X[1], 47, 0], [X[2], 50, 0], [0, -57, 0]];
  },
  /* insurance: from the claims, over a bridge of agreed risk, to the underwriters, with the pricing tool in the middle */
  span(T) {
    T.part = 4; for (const z of [-9, 9]) { T.line([-60, -20, z], [60, -20, z], NAVY, 1.15); T.line([-60, -24, z], [60, -24, z], NAVY, .8); const arc = []; for (let i = 0; i <= 20; i++) { const u = i / 20; arc.push([mix(-50, 50, u), -48 + Math.sin(u * Math.PI) * 23, z]); } T.path(arc, AMBER, 1.15); arc.forEach(([x, y], i) => i % 3 === 1 && T.line([x, y, z], [x, -24, z], BLUE, .7)); } for (let x = -60; x <= 60; x += 7.5) T.line([x, -20, -9], [x, -20, 9], BLUE, .6);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = -56 + c * 8.4, y = 12 - r * 8.6; T.part = 1; if (r + c < 4) T.box(x, y, 0, 6.4, 6.4, 4 + (3 - r - c) * 3, r % 2 ? NAVY : BLUE, .7); else T.ring(x, y, 0, 3, AMBER, 1.1, 'z', T.s * .9); }
    T.part = 2; T.box(-7, 4, 0, 22, 42, 8, RED, .5); T.box(-7, 17, 5, 16, 8, 2, AMBER, .9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) T.box(-12.5 + c * 5.5, 6 - r * 7, 5, 3.4, 3.8, 2, NAVY, 0);
    T.part = 3; for (const [k, c, z] of [[1, BLUE, -4], [.72, AMBER, 0], [.45, RED, 4]]) { const bell = []; for (let i = 0; i <= 24; i++) { const u = i / 12 - 1; bell.push([20.5 + u * 12, -18 + Math.exp(-u * u * 4.5) * 31 * k, z]); } T.path(bell, c, 1.1); }
    T.part = 5; [[41, -4, BLUE], [49, 5, NAVY], [57, -4, RED]].forEach(([x, z, c]) => { ball(T, x, 3, z, 3.8, c, 1.05, 2, T.s * .9); T.turned(x, -19, z, [[5.6, 0], [5.4, 7], [3.4, 13], [.8, 15]], c, .9); });
    T.move = travel(T, [0, .34, .67].map((at, i) => ({ part: 0, R: 2.3, c: i ? AMBER : RED, r: 1.15, at, time: 9, way: [[-54, -16.5, 11], [-24, -16.5, 11], [6, -16.5, 11], [36, -16.5, 11], [56, -16.5, 11]] }))); return [[-43, 27, 0], [-7, 37, 0], [22, 24, 0], [0, -57, 9], [49, 17, 0]];
  },
  /* one company, many systems: the databases feed a hub, the hub feeds the screens, and an idea grows above it */
  systems(T) {
    T.part = 1; [[-44, 12, BLUE], [-44, -14, NAVY], [-44, -40, BLUE]].forEach(([x, y, c]) => { for (const h of [0, 6, 12]) { T.ring(x, y + h, 0, 11, c, 1.05); if (h < 12) T.ring(x, y + h + 3, 0, 11, c, .6, 'y', T.s * 1.7); } T.ring(x, y + 12, 0, 6, c, .6); });
    T.part = 2; for (const y of [8, -7, -22]) { T.box(0, y, 0, 24, 11, 18, RED, .6); T.ring(-7, y, 10, 1.6, AMBER, 1.1, 'z', T.s * .7); T.line([-2, y, 10], [8, y, 10], NAVY, 1); }
    T.part = 3; for (const z of [-2, 2]) T.path([[27, -28, z], [57, -28, z], [57, 10, z], [27, 10, z]], NAVY, 1.15, true); [14, 22, 18].forEach((h, i) => T.box(33 + i * 9, -24 + h / 2, 3, 5, h, 4, [BLUE, AMBER, NAVY][i], .8)); T.line([42, -28, 0], [42, -40, 0], NAVY, 1); T.ring(42, -40, 0, 9, NAVY, 1);
    T.part = 4; const six = r => Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + TAU / 12) * r, 34 + Math.sin(i * TAU / 6 + TAU / 12) * r]); for (const z of [-4, 4]) T.path(six(13).map(q => [...q, z]), AMBER, 1.15, true); six(13).forEach(q => T.line([...q, -4], [...q, 4], AMBER)); [[-5, 7, BLUE], [0, 10, RED], [5, 14, AMBER]].forEach(([x, h, c]) => T.line([x, 27, 0], [x, 27 + h, 0], c, 1.5));
    T.part = 0; const ways = [18, -8, -34].map((y, i) => [[-32, y, 0], [-22, y, 0], [-13, [8, -7, -22][i], 0]]); ways.push([[13, -7, 0], [20, -9, 0], [27, -9, 0]]); ways.forEach(w => T.path(w, NAVY, .75)); T.move = travel(T, ways.map((way, i) => ({ part: 0, R: 2.3, c: i % 2 ? AMBER : RED, r: 1.15, at: i * .27 % 1, time: 3.6, way }))); return [[-44, 34, 0], [0, -40, 0], [42, 20, 0], [0, 55, 0]];
  },
  /* lubricants: prices in many countries, the choice between volume and profit, the watch on the margin, and the whole portfolio */
  region(T) {
    const X = [-42, 0, 41], Y = 4, R = 14, on = (lon, lat, r = R) => [X[0] + Math.cos(lat) * Math.sin(lon) * r, Y + Math.sin(lat) * r, Math.cos(lat) * Math.cos(lon) * r];
    T.part = 1; for (const a of [-50, -17, 17, 50]) { const l = a * TAU / 360; T.ring(X[0], Y + Math.sin(l) * R, 0, Math.cos(l) * R, BLUE, .8); } for (let m = 0; m < 4; m++) for (let u = 0; u < TAU; u += T.s * 1.2 / R) T.dot(...on(m * TAU / 8 + .2, u), BLUE, .7);
    const C = [[-.8, .6, RED], [.1, .35, AMBER], [.9, .75, NAVY], [-.35, -.55, NAVY], [.75, -.3, RED]]; C.forEach(([a, b, c], i) => { const top = on(a, b, R + 5 + i % 3 * 2); T.line(on(a, b), top, c, 1.2, T.s * .8); ball(T, ...top, 2.6, c, 1.15, 2, T.s * .8); }); for (const [a, b] of [[0, 1], [1, 2], [1, 3], [1, 4]]) T.path([0, .5, 1].map(u => on(mix(C[a][0], C[b][0], u), mix(C[a][1], C[b][1], u), R + 1 + Math.sin(u * Math.PI) * 2)), NAVY, .9);
    /* a signpost: one arm for volume, one for profit */
    T.part = 2; T.turned(X[1], -34, 0, [[1.1, 0], [1.1, 52]], NAVY, .95); T.ring(X[1], -34, 0, 6, NAVY, .9); for (const [q, y, c] of [[-1, 11, RED], [1, 0, AMBER]]) for (const z of [-1.6, 1.6]) T.path([[X[1] - q * 7, y - 3.8, z], [X[1] + q * 7, y - 3.8, z], [X[1] + q * 12, y, z], [X[1] + q * 7, y + 3.8, z], [X[1] - q * 7, y + 3.8, z]], c, 1.15, true);
    /* a sweep over the margins: leaks in red, openings in amber */
    T.part = 3; for (const [r, c, z] of [[15, NAVY, -3], [15, NAVY, 3], [9.5, BLUE, 0], [4.5, BLUE, 0]]) T.ring(X[2], Y, z, r, c, c ? .8 : 1.15, 'z'); for (const [x, y, r, c] of [[6, 6, 2.6, AMBER], [-3, 9.5, 2, AMBER], [-7.5, -3, 2.5, RED], [3, -8, 1.9, RED]]) ball(T, X[2] + x, Y + y, 3, r, c, 1.15, 2, T.s * .8); for (const z of [-4, 4]) T.path([[X[2] - 5, -11, z * .5], [X[2] - 8, -34, z], [X[2] + 8, -34, z], [X[2] + 5, -11, z * .5]], NAVY, 1);
    const from = T.out.length; for (const [a, r] of [[0, 1.3], [.14, .9], [.28, .6]]) T.line([X[2], Y, 1], [X[2] + Math.cos(a) * 14, Y + Math.sin(a) * 14, 1], AMBER, r, T.s); for (let i = from; i < T.out.length; i++) T.out[i][5] = -1;
    T.part = 0; for (const z of [-9, 9]) T.line([-62, -36, z], [63, -36, z], NAVY, .85); const way = [[-60, -36, 0], [X[1], -36, 6], [X[2], -36, 6], [61, -36, 0]]; T.path([[X[0], -36, 0], [X[0], -12, 0]], NAVY, .9);
    const go = travel(T, [0, .34, .67].map((u, i) => ({ part: 0, R: 2.3, c: i ? AMBER : RED, r: 1.15, at: u, time: 9, way: way.map(([x, , z]) => [x, -33, z]) })));
    T.move = (q, t) => { if (q[5] >= 0) return go(q, t); const a = -t * .0006, c = Math.cos(a), d = Math.sin(a), x = q[0] - X[2], y = q[1] - Y; return [X[2] + x * c - y * d, Y + x * d + y * c, q[2]]; };
    return [[-42, 37, 0], [0, -47, 0], [41, 30, 0]];
  },
  /* a company today: its team, platform, dashboards and scenarios in a row, and the portfolio they carry above them */
  company(T) {
    const X = [-48, -16, 16, 48], Y = -19, C = 25, at = (r, a) => [Math.cos(a) * r * 1.5, C + Math.sin(a) * r * .5, Math.sin(a) * r];
    T.part = 1; T.prism(0, C - 8, 0, 6, 16, RED, .85, Math.PI / 6); for (const [r, c] of [[12, BLUE], [21, NAVY]]) for (let a = 0; a < TAU; a += T.s / r / 1.2) T.dot(...at(r, a), c, .85);
    const P = [[12, .4, 3.2, AMBER, .0005], [12, 3.5, 2.8, BLUE, .0005], [21, 1.3, 4, NAVY, .0003], [21, 2.9, 3.2, AMBER, .0003], [21, 4.4, 3.8, BLUE, .0003], [21, 5.8, 3, RED, .0003]]; P.forEach(([r, a, R, c], n) => { const f = T.out.length; ball(T, ...at(r, a), R, c, 1.15, 2, T.s * .8); for (let i = f; i < T.out.length; i++) T.out[i][5] = -1 - n; });
    /* the team: one lead, three desks and a straight path through them */
    T.part = 2; ball(T, X[0], Y + 10, 0, 3.8, RED, 1.1, 2, T.s * .8); [-9, 0, 9].forEach((d, i) => { T.path([[X[0], Y + 6, 0], [X[0] + d, Y + 2, 0], [X[0] + d, Y - 3, 0]], NAVY, .85); T.box(X[0] + d, Y - 6, 0, 6, 6, 6, i === 1 ? AMBER : BLUE, .8); }); for (const z of [-2, 2]) T.path([[X[0] + 7, Y - 11, z], [X[0] + 11, Y - 14, z], [X[0] + 7, Y - 17, z]], AMBER, 1.2); T.line([X[0] - 11, Y - 14, 0], [X[0] + 10, Y - 14, 0], AMBER, 1.2);
    /* the platform: the form of a request, and the engine that answers it */
    T.part = 3; for (const z of [-2, 2]) T.path([[X[1] - 11, Y - 14, z], [X[1] + 5, Y - 14, z], [X[1] + 5, Y + 12, z], [X[1] - 11, Y + 12, z]], NAVY, 1.1, true); [7, 2, -3].forEach((y, i) => { T.ring(X[1] - 7.5, Y + y, 2, 1.4, i ? BLUE : RED, 1.1, 'z', T.s * .7); T.line([X[1] - 4, Y + y, 2], [X[1] + 2, Y + y, 2], BLUE, 1); });
    const gear = [X[1] + 6, Y - 9], teeth = Array.from({ length: 32 }, (_, i) => { const a = i / 32 * TAU, R = i % 4 < 2 ? 8 : 5.8; return [gear[0] + Math.cos(a) * R, gear[1] + Math.sin(a) * R]; }), g0 = T.out.length; for (const z of [4, 8]) T.path(teeth.map(v => [...v, z]), AMBER, 1.15, true); T.ring(...gear, 6, 2.4, RED, 1.1, 'z', T.s * .8); for (let i = g0; i < T.out.length; i++) T.out[i][5] = -20;
    T.part = 4; for (const z of [-2, 2]) T.path([[X[2] - 12, Y - 8, z], [X[2] + 12, Y - 8, z], [X[2] + 12, Y + 12, z], [X[2] - 12, Y + 12, z]], NAVY, 1.15, true); [6, 10, 14].forEach((h, i) => T.box(X[2] - 7 + i * 7, Y - 6 + h / 2, 2, 4, h, 4, [BLUE, RED, AMBER][i], .8)); T.line([X[2], Y - 8, 0], [X[2], Y - 15, 0], NAVY, 1.1); T.ring(X[2], Y - 15, 0, 7, NAVY, .95);
    /* the scenarios: cash that can take three ways, one of them chosen */
    T.part = 5; for (let k = 0; k < 4; k++) T.ring(X[3] - 8, Y - 14 + k * 3, 0, 5, AMBER, 1, 'y', T.s * .9); const ends = [[8, 10, AMBER, 1.3], [10, -1, BLUE, .9], [8, -12, RED, .9]]; ends.forEach(([x, y, c, r]) => { T.path([[X[3] - 8, Y - 1, 0], [X[3] - 3, Y - 1, 0], [X[3] + 2, Y + y, 0], [X[3] + x - 3, Y + y, 0]], c, r); T.ring(X[3] + x, Y + y, 0, 3, c, r, 'z', T.s * .8); }); ball(T, X[3] + 8, Y + 10, 0, 1.4, AMBER, 1.1, 2, T.s * .7);
    T.part = 0; for (const z of [-9, 9]) T.line([-63, -38, z], [63, -38, z], NAVY, .85); const ways = X.map((x, i) => [[x, Y + [16, 14, 14, 15][i], 0], [x, 3, 0], [x * .45, 9, 0], [x * .32, 15, 0]]); ways.forEach(w => T.path(w, NAVY, .75));
    const go = travel(T, ways.map((way, i) => ({ part: 0, R: 2.1, c: i % 2 ? AMBER : RED, r: 1.1, at: i * .27 % 1, time: 4.5, way })));
    T.move = (v, t) => { if (v[5] >= 0) return go(v, t); if (v[5] === -20) { const a = t * .0004, c = Math.cos(a), d = Math.sin(a), x = v[0] - gear[0], y = v[1] - gear[1]; return [gear[0] + x * c - y * d, gear[1] + x * d + y * c, v[2]]; } const [r, a, , , w] = P[-1 - v[5]], o = at(r, a), n = at(r, a + t * w); return [v[0] + n[0] - o[0], v[1] + n[1] - o[1], v[2] + n[2] - o[2]]; };
    return [[0, 60, 0], [X[0], -45, 0], [X[1], -58, 0], [X[2], -42, 0], [X[3], -58, 0]];
  },
  /* the same work at each size: a stall, a shop, a tower, and a group of companies */
  stages(T) {
    const y0 = -42; T.part = 1; T.box(-46, y0 + 5, 0, 12, 10, 10, BLUE, .8); for (const z of [-7, 7]) T.path([[-54, y0 + 11, z], [-46, y0 + 18, z], [-38, y0 + 11, z]], RED, 1.15, true); T.line([-46, y0 + 18, -7], [-46, y0 + 18, 7], RED, 1.1);
    T.part = 2; T.box(-22, y0 + 13, 0, 18, 26, 14, NAVY, .7); T.box(-22, y0 + 5, 8, 6, 10, 2, AMBER, .8); T.part = 3; T.box(6, y0 + 25, 0, 20, 50, 17, BLUE, .7); T.box(6, y0 + 54, 0, 10, 8, 9, AMBER, .8);
    T.part = 4; T.box(41, y0 + 37, -4, 16, 74, 15, RED, .7); T.box(28, y0 + 22, 6, 9, 44, 10, NAVY, .65); T.box(54, y0 + 28, 6, 9, 56, 10, AMBER, .65); T.ring(41, y0, 0, 21, NAVY, .9);
    T.part = 0; const way = [[-46, y0 + 24, 0], [-22, y0 + 33, 0], [6, y0 + 65, 0], [41, y0 + 82, 0]]; T.path(way, AMBER, .9); for (const z of [-14, 14]) T.line([-57, y0, z], [60, y0, z], NAVY, .8); T.move = travel(T, [0, .5].map((at, i) => ({ part: 0, R: 2.7, c: i ? AMBER : RED, r: 1.15, at, time: 7, way }))); return [[-46, -57, 0], [-22, 5, 0], [2, 33, 0], [41, -58, 0]];
  },
  /* from a warning to a decision to a record: three hexagons and the way between them */
  relay(T) {
    const six = (x, y, r) => Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * TAU / 6 + TAU / 12) * r, y + Math.sin(i * TAU / 6 + TAU / 12) * r]), at = [[-34, 22], [0, 0], [34, -22]];
    at.forEach(([x, y], i) => { T.part = i + 1; const c = [AMBER, RED, NAVY][i]; for (const z of [-7, 7]) T.path(six(x, y, 17).map(q => [...q, z]), c, 1.1, true); six(x, y, 17).forEach(q => T.line([...q, -7], [...q, 7], c));
      if (i === 0) { T.line([x, y + 9, 7], [x, y - 2, 7], c, 1.5); T.ring(x, y - 8, 7, 1.6, c, 1.3, 'z', T.s * .7); } else if (i === 1) T.path([[x - 8, y, 7], [x - 2, y - 7, 7], [x + 9, y + 8, 7]], c, 1.5); else for (const v of [7, 0, -7]) T.line([x - 8, y + v, 7], [x + (v < 0 ? 3 : 8), y + v, 7], c, 1.3); });
    T.part = 0; for (const [x, y] of [[-34, 22], [0, 0]]) { for (const z of [-3, 3]) T.line([x + 15, y - 9.5, z], [x + 19, y - 12.5, z], NAVY, 1.2, T.s * .7); }
    for (let i = 0; i < 2; i++) { const q = []; for (let k = 0; k <= 14; k++) { const u = k / 14; q.push([at[i][0] + 4 + u * 34, at[i][1] + 20 + Math.sin(u * Math.PI) * 13 - u * 20, 0]); } T.path(q, BLUE, .9); const [x, y] = q[14]; T.path([[x - 7, y + 3, 0], [x, y, 0], [x - 1, y + 8, 0]], BLUE, 1); }
    return [[-34, 1, 8], [0, -21, 8], [34, -43, 8]];
  },
};

/* ---------- the surroundings ----------
   A floor that runs to the horizon and takes the shape of the subject. x runs from -1 to 1 across the page, z from 0 (far) to 1 (near),
   d is the distance to the object, t is in seconds. The answer is height, colour and strength. */
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, wave = (d, at, w) => Math.exp(-(((d - at) / w) ** 2)), quarter = v => [BLUE, NAVY, AMBER, RED][Math.min(3, Math.max(0, Math.floor(v * 4)))];
const ripple = (x, z, d, t) => { const h = wave(d, .2 + (t * .16) % 1.5, .12); return [h * .4, h > .45 ? RED : BLUE, .5 + h * .4]; };
const blocks = (x, z, d, t) => { const k = hash(Math.floor(x * 9), Math.floor(z * 2.99)); return k < .45 ? [0, BLUE, .5] : [k * (1 + Math.sin(t * .7 + k * 40) * .2), quarter(hash(k, 3)), .85]; };
const FLOORS = {
  pencil: (x, z, d, t) => { const row = Math.floor(z * 12.99), on = row % 3 === 1, to = (t * .22 + row * .27) % 1.6 * 2 - 1; return [on && x < to ? Math.sin(x * 34 + row) * .16 : 0, on && Math.abs(x - to) < .04 ? RED : BLUE, on && x < to ? 1 : .35]; }, /* lines being written */
  compass: (x, z, d, t) => [Math.sin(d * 15 - t) * .2, Math.sin(d * 15 - t) > .8 ? RED : BLUE, .65], /* the lines of a map */
  wallet: (x, z, d, t) => { const h = Math.max(0, Math.sin(d * 11 - t * .8)) ** 3; return [h * .22, h > .6 ? AMBER : BLUE, .5 + h * .35]; }, /* circles around the wallet */
  scales: (x, z, d, t) => [x * Math.sin(t * .55) * .7, x * Math.sin(t * .55) > .3 ? AMBER : BLUE, .65], /* a floor that tips and comes back */
  positions: (x, z) => { const k = x < -.1 ? 0 : x < .45 ? 1 : 2; return [k * .42, [BLUE, RED, AMBER][k], .65]; }, /* three levels of price */
  pin: (x, z, d, t) => { const h = wave(d, (t * .22) % 1.4, .08); return [h * .35, h > .4 ? RED : (Math.floor(x * 8 + 9) + Math.floor(z * 3.9)) % 2 ? BLUE : NAVY, .5 + h * .5]; }, /* streets, and a signal from the pin */
  calculator: (x, z, d, t) => { const h = Math.max(0, Math.sin(t * 1.1 + hash(Math.floor(x * 12), Math.floor(z * 3.99)) * 60)) ** 8; return [.12 - h * .3, h > .4 ? RED : BLUE, .55 + h * .45]; }, /* keys that go down */
  gears: (x, z, d, t) => { const h = Math.max(0, Math.sin(x * 20 + (Math.floor(z * 3.99) % 2 ? t : -t))); return [h * .28, h > .75 ? AMBER : NAVY, .45 + h * .3]; }, /* teeth that pass each other */
  coins: blocks, screen: blocks, group: blocks,
  paths: (x, z, d, t) => { const u = (x + 1) / 2, h = Math.sin(z * 14 + t * .6) * u; return [h * .8, h > .55 ? AMBER : h < -.55 ? RED : BLUE, .6 + u * .2]; }, /* one line that opens into many */
  outlook: (x, z, d, t) => { const u = clamp((x + .1) / 1.1), h = Math.sin(z * 9 + t * .7) * u; return [h * .7 + u * .15, h > .5 ? AMBER : h < -.5 ? RED : BLUE, .55 + u * .3]; }, /* a range that opens from today */
  shield: (x, z, d, t) => { const k = clamp((d - .3) * 2.4), h = Math.sin(x * 8 + t * 2) * Math.cos(z * 5 - t * 1.4) * k; return [h * .75, k ? h > .55 ? NAVY : BLUE : AMBER, .6 + Math.abs(h) * .4]; }, /* a rough sea, calm around the shield */
  hexagon: ripple, comb: ripple, modules: ripple,
  relay: (x, z, d, t) => { const h = wave((x + 1) / 2, (t * .18) % 1.3, .06); return [h * .5, h > .4 ? RED : BLUE, .55 + h * .4]; }, /* a message that crosses the page */
  trolley: (x, z, d, t) => { const lane = Math.floor(z * 4.99), h = Math.max(0, Math.sin(x * 9 + t * 1.6 + lane * 1.7)) ** 6; return [h * .4, h > .5 ? [AMBER, NAVY, RED, BLUE, AMBER][lane] : BLUE, .55 + h * .4]; }, /* goods on a belt */
  umbrella: (x, z, d, t) => { let h = 0; for (let i = 0; i < 7; i++) { const u = (t * .32 + i / 7) % 1, n = Math.floor(t * .32 + i / 7); h += wave(Math.hypot(x - hash(i, n) * 2 + 1, (z - hash(n, i)) * .7), u * .45, .045) * (1 - u); } return [h * .5, h > .3 ? NAVY : BLUE, .5 + Math.min(.5, h)]; }, /* rain on water */
  barrel: (x, z, d, t) => { const h = Math.sin(x * 5 + t * .8) * .5 + Math.sin(z * 7 - t * .9 + x * 2) * .5; return [h * .38, h > .55 ? AMBER : NAVY, .6 + h * .3]; }, /* oil that rolls */
  steps: (x, z) => { const k = Math.floor((x + 1) * 2.499); return [k * .22, quarter(k / 5), .65]; }, /* a stair across the page */
  envelope: (x, z, d, t) => { const h = wave(d, (t * .3) % 2, .09); return [h * .5, h > .4 ? RED : BLUE, .55 + h * .4]; },
};
/* small signs in the air, one or more lines each in a square from -1 to 1 */
const around = (n, r, x = 0, y = 0, a = 0) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * TAU + a) * r, y + Math.sin(i / n * TAU + a) * r]);
const drop = [[0, -1], ...Array.from({ length: 13 }, (_, i) => { const a = -.45 + i / 12 * (Math.PI + .9); return [Math.cos(a) * .62, .3 + Math.sin(a) * .62]; }), [0, -1]], bars = [[-.7, .9, .1], [0, .9, -.4], [.7, .9, -.9]].map(([x, a, b]) => [[x, a], [x, b]]);
const SIGNS = {
  pencil: bars, compass: [[[0, 1], [0, -1]], [[-.6, -.3], [0, -1], [.6, -.3]]], wallet: [[[-.9, -.5], [.9, -.5], [.9, .7], [-.9, .7], [-.9, -.5]], [[.9, -.05], [.3, -.05], [.3, .3], [.9, .3]]],
  scales: [around(16, .9), [[0, -.4], [0, .4]]], positions: [[[-.55, 1], [.55, 1], [.55, -.3], [0, -1], [-.55, -.3], [-.55, 1]], around(5, .16, 0, -.35)], pin: [[[0, 1], [-.6, -.1], [-.55, -.6], [0, -1], [.55, -.6], [.6, -.1], [0, 1]], around(6, .2, 0, -.4)],
  calculator: [[[.7, -.8], [-.7, .8]], around(8, .3, -.55, -.5), around(8, .3, .55, .5)], gears: [around(6, .95), around(8, .38)], coins: [around(16, .9), around(8, .45)], screen: bars,
  paths: [[[-.9, 0], [-.2, 0], [.9, -.8]], [[-.2, 0], [.9, 0]], [[-.2, 0], [.9, .8]]], outlook: [[[-.7, .9], [-.7, -.1]], [[-.95, .6], [-.45, .6], [-.45, .15], [-.95, .15], [-.95, .6]], [[0, .2], [.9, -.9]], [[0, .2], [.9, .3]]], shield: [[[0, 1], [-.75, .2], [-.75, -.8], [0, -1], [.75, -.8], [.75, .2], [0, 1]]],
  hexagon: [around(6, .95, 0, 0, TAU / 12)], modules: [around(6, .95, 0, 0, TAU / 12)], relay: [[[-.9, 0], [.9, 0]], [[.3, -.6], [.9, 0], [.3, .6]]], trolley: [[[-.5, .9], [-.5, -.7], [.5, -.7], [.5, .9], [-.5, .9]], [[-.5, -.7], [0, -1], [.5, -.7]]], umbrella: [drop], barrel: [drop], steps: [[[-.9, .8], [-.3, .8], [-.3, .2], [.3, .2], [.3, -.4], [.9, -.4], [.9, -1]]],
  comb: [around(6, .95, 0, 0, TAU / 12)], group: [[[-.8, .9], [-.8, -.1], [-.1, -.1], [-.1, .9]], [[-.1, -.1], [-.1, -1], [.7, -1], [.7, .9], [-.8, .9]]], envelope: [[[-1, .65], [-1, -.65], [1, -.65], [1, .65], [-1, .65]], [[-1, -.65], [0, .15], [1, -.65]]],
};
Object.assign(FLOORS, { contracts: FLOORS.shield, decide: blocks, levels: ripple, bridge: FLOORS.steps, engine: FLOORS.gears, execution: FLOORS.relay, involved: blocks });
Object.assign(SIGNS, { contracts: [[[-.6, -.95], [.25, -.95], [.6, -.55], [.6, .95], [-.6, .95], [-.6, -.95]], [[-.3, -.1], [.3, -.1]], [[-.3, .3], [.2, .3]]], decide: [around(14, .9), [[-.4, 0], [-.1, .35], [.45, -.35]]], levels: [around(12, .6, -.25, -.25), [[.2, .2], [.9, .9]]], bridge: [[[-.8, .9], [-.8, -.1]], [[-.3, -.1], [-.3, -.8]], [[.2, -.8], [.2, -.3]], [[.7, -.3], [.7, .9]]], engine: [around(6, .95, 0, 0, TAU / 12), around(8, .4)], execution: [Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU * .8; return [Math.cos(a) * .8, Math.sin(a) * .8]; }), [[.55, -.95], [.25, -.76], [.5, -.4]]], involved: [around(9, .35, 0, -.5), Array.from({ length: 9 }, (_, i) => { const a = Math.PI + i / 8 * Math.PI; return [Math.cos(a) * .75, .8 + Math.sin(a) * .75]; })] });
Object.assign(FLOORS, { atlas: FLOORS.compass, demand: ripple, supply: FLOORS.relay, sop: ripple, fpa: blocks, rounds: FLOORS.relay, leak: ripple, growth: ripple, months: FLOORS.steps });
Object.assign(SIGNS, { demand: [around(10, .4, 0, -.5), [[-.7, .9], [-.5, .1], [.5, .1], [.7, .9], [-.7, .9]]], supply: [[[-.8, -.8], [.8, -.8], [.8, .8], [-.8, .8], [-.8, -.8]], [[-.8, -.2], [.8, -.2]]], sop: [around(14, .9), around(8, .35)], fpa: bars, atlas: [around(6, .95, 0, 0, TAU / 12)], rounds: [around(16, .9), [[-.25, -1.1], [.05, -.9], [-.25, -.65]]], leak: [drop], growth: [[[0, 1], [0, -.3]], around(12, .6, 0, -.4)], months: bars });
Object.assign(FLOORS, { roic: blocks, lineage: FLOORS.relay, span: FLOORS.umbrella, systems: FLOORS.trolley, region: FLOORS.barrel, company: FLOORS.steps, stages: FLOORS.steps });
Object.assign(SIGNS, { lineage: [around(6, .95, 0, 0, TAU / 12)], roic: [Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU * .8; return [Math.cos(a) * .85, Math.sin(a) * .85]; }), [[.6, -1], [.28, -.8], [.55, -.45]], around(8, .3)], span: [drop], systems: [around(10, .8, 0, -.5).map(([x, y]) => [x, -.5 + (y + .5) * .35]), [[-.8, -.5], [-.8, .6]], [[.8, -.5], [.8, .6]], around(10, .8, 0, .6).map(([x, y]) => [x, .6 + (y - .6) * .35])], company: [[[-.9, -.9], [-.9, .9], [.9, .9]], [[-.5, .4], [-.1, 0], [.2, .2], [.8, -.6]]], region: [around(16, .9), around(12, .9).map(([x, y]) => [x * .4, y]), [[-.9, 0], [.9, 0]]], stages: [[[-.9, .9], [-.9, .3], [-.3, .3], [-.3, -.3], [.3, -.3], [.3, -.9], [.9, -.9], [.9, .9], [-.9, .9]]] });
/* n dots at even distances along the lines of a sign */
const trace = (lines, n) => { const legs = lines.flatMap(q => q.slice(1).map((b, i) => [q[i], b, Math.hypot(b[0] - q[i][0], b[1] - q[i][1])])), all = legs.reduce((v, l) => v + l[2], 0); return Array.from({ length: n }, (_, i) => { let u = i / n * all, k = 0; while (u > legs[k][2] && k < legs.length - 1) u -= legs[k++][2]; const [a, b, L] = legs[k]; return [mix(a[0], b[0], u / L), mix(a[1], b[1], u / L)]; }); };

/* a view of a whole subject: the objects of its topics, each small and in a place of its own. Set in a row on a wide page (inRow), in two columns on a phone */
function gather(names) {
  const size = {}; return T => {
    T.most = 2.6;
    const n = names.length, cols = innerWidth > 820 && n > 4 || n > 6 ? 3 : 2, rows = Math.ceil(n / cols), w = 116 / cols, h = 140 / rows, words = [];
    names.forEach((name, i) => {
      const [[x, W], [y, H], [z, L]] = size[name] ||= (() => { const t = pen(4); OBJECTS[name](t); return [0, 1, 2].map(k => { const v = t.out.map(q => q[k]), a = Math.min(...v), b = Math.max(...v); return [(a + b) / 2, b - a]; }); })();
      const r = Math.floor(i / cols), own = Math.min(cols, n - r * cols), X = (i % cols - (own - 1) / 2) * w, Y = 70 - r * h - (h - 14) / 2, g = Math.min((w - 10) / (W * .92 + L * .4), (h - 17) / (H + L * .15)), t = pen(T.s / g); OBJECTS[name](t);
      for (const q of t.out) T.out.push([(q[0] - x) * g + X, (q[1] - y) * g + Y, (q[2] - z) * g, q[3], q[4] * .8, 0, i + 1]); words.push([X, 70 - (r + 1) * h + 7, 0]);
    });
    return words;
  };
}
/* as many dots as the field has: the space between them is searched */
function build(name, N) {
  let lo = 1.25, hi = 9, most, words, move; const lay = s => { const T = pen(s); words = OBJECTS[name](T); move = T.move; most = T.most || 9; return T.out; };
  for (let k = 0; k < 13; k++) { const m = (lo + hi) / 2; lay(m).length > N ? lo = m : hi = m; }
  let p = lay(hi); if (p.length > N) p = Array.from({ length: N }, (_, i) => p[Math.floor(i * p.length / N)]); const r = seeded(7), n = p.length; while (p.length < N) p.push(p[Math.floor(r() * n)]);
  const mids = words.map((_, k) => { const own = p.filter(q => q[6] === k + 1); return [0, 1, 2].map(i => own.reduce((v, q) => v + q[i], 0) / own.length); }); p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return { p, s: Math.min(hi, most), words, mids, move, pitch: name === 'comb' ? .86 : .26 };
}

/* the parts of an object taken apart and set in a row, each over the middle of its own column, with a line of dots under them.
   half is half the width of the row. low: the pictures stand just above the line. A dot keeps its place inside its part, [10] is how far along the row that part stands, [11] the dot it comes from */
function inRow({ p, s, words, move }, half, way = 1, low) {
  const n = words.length, cell = 2 * half / n, at = k => way * (-half + cell * (k + .5)), T = pen(s); for (let u = 0; u < 3; u++) ball(T, 0, 0, 0, 2.6, u ? AMBER : RED, 1.1, 2, s * .8); const beads = T.out, each = beads.length / 3;
  const fit = words.map((_, k) => { const own = p.filter(q => q[6] === k + 1), [x, y, z] = [0, 1, 2].map(i => { const v = own.map(q => q[i]), a = Math.min(...v), b = Math.max(...v); return [(a + b) / 2, b - a]; }); return { x: x[0], y: y[0], z: z[0], h: y[1], g: Math.min(2.4, cell * (low ? .84 : .7) / (x[1] * .92 + z[1] * .4), 58 / (y[1] + z[1] * .15)) }; });
  const set = (q, k) => { const f = fit[k]; return [(q[0] - f.x) * f.g, (q[1] - f.y) * f.g - (low ? Math.max(0, 27 - f.h * f.g / 2) : 0), (q[2] - f.z) * f.g]; };
  let i = 0; const loose = p.filter(q => !q[6]).length - beads.length, all = p.map(q => {
    if (q[6]) return [...set(q, q[6] - 1), q[3], q[4] * clamp(fit[q[6] - 1].g, .8, 1.35), q[5], q[6], 0, 0, 0, at(q[6] - 1), q];
    const j = i++; if (j < beads.length) { const o = beads[j]; return [o[0], o[1] - 37, o[2], o[3], o[4], 0, 0, 0, 0, 0, 0, Math.floor(j / each)]; }
    const u = (j - beads.length) / Math.max(1, loose - 1) * 3; return [0, -37, (Math.floor(Math.min(2.99, u)) - 1) * 5, NAVY, .8, 0, 0, 0, 0, 0, way * (Math.min(2.99, u) % 1 * 2 - 1) * half];
  });
  const go = (q, t) => { if (!q[6]) return typeof q[11] === 'number' ? [q[0], q[1], q[2], 0, 0, 0, 0, 0, 0, 0, way * ((t / 14000 + q[11] / 3) % 1 * 2 - 1) * half] : [...q]; return move ? set(move(q[11], t), q[6] - 1) : [...q]; };
  all.sort((a, b) => a[10] - b[10] || a[0] - b[0]); return { p: all, s, move: go, pitch: .16, words: words.map((_, k) => [0, -46, 0, at(k)]), mids: words.map(() => [0, 0, 0]) };
}

/* ---------- drawing ---------- */
/* a strength of 2 or more draws the dot as a hollow bubble */
function brush(canvas, N) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) { const g = canvas.getContext('2d'); return (V, n, W, H, d) => { canvas.width = W * d; canvas.height = H * d; g.scale(d, d); for (let i = 0; i < n; i++) { const o = i * 7; const ring = V[o + 6] >= 2; g.globalAlpha = V[o + 6] % 2; g.strokeStyle = g.fillStyle = `rgb(${V[o + 3] * 255 | 0},${V[o + 4] * 255 | 0},${V[o + 5] * 255 | 0})`; g.beginPath(); g.arc(V[o], V[o + 1], V[o + 2], 0, 7); ring ? g.stroke() : g.fill(); } }; }
  let on; const setup = () => {
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; }, P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec4 c;uniform vec3 v;varying vec4 k;varying float r;void main(){gl_Position=vec4(p.x/v.x*2.-1.,1.-p.y/v.y*2.,0.,1.);r=p.z*v.z;gl_PointSize=r*2.+2.;k=c;}'));
    gl.attachShader(P, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 k;varying float r;void main(){float d=length(gl_PointCoord-.5)*(r*2.+2.);float a=(k.a<2.?k.a:(k.a-2.)*clamp(d-r+2.6,0.,1.))*clamp(r+.5-d,0.,1.);if(a<.01)discard;gl_FragColor=vec4(k.rgb*a,a);}'));
    gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, N * 28, gl.DYNAMIC_DRAW);
    const a = gl.getAttribLocation(P, 'p'), c = gl.getAttribLocation(P, 'c'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(c); gl.vertexAttribPointer(c, 4, gl.FLOAT, false, 28, 12);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); on = gl.getUniformLocation(P, 'v');
  };
  setup(); canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', setup);
  return (V, n, W, H, d) => { const w = Math.round(W * d), h = Math.round(H * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(on, W, H, d); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V); gl.drawArrays(gl.POINTS, 0, n); };
}

/* scenes: names of objects. parts: for each scene its [{ name, line }]. where() says which two scenes are on and how far between them.
   place(W, H) gives the middle and the size, words() where the text stands, opened(n) is called when a user asks for more about a part,
   A place with row: half shows its object as a row of parts. boxed(k) says what stands in boxes beside the parts: 0 nothing, -1 all of them, n only part n.
   lifted(n) tells which part is lifted.
   high() is how far from the top the labels stay. first: scenes that a press may lead to from anywhere, so they are prepared early.
   fine above 1 gives more and smaller dots, corner() is the place at the top that labels keep clear of, [left, bottom, right]: at the right, or at the left where the page runs from right to left. */
function field(canvas, { scenes, parts, where, place, stream, words: text, opened, fine = 1, corner, boxed = () => 0, lifted, high: least = () => 22, first = [] }) {
  const back = document.documentElement.dir === 'rtl', small = innerWidth < 700, N = Math.round((small ? 2600 : 4200) * fine), M = Math.round(N * .2), COLS = small ? 30 : 62, ROWS = small ? 9 : 13, G = COLS * ROWS, SIGN = 26, SEATS = small ? 5 : 7, A = SIGN * SEATS + (small ? 22 : 54), BACK = G + A, ALL = BACK + N + M;
  const ready = [], rows = []; let homes = []; const plain = k => ready[k] ||= build(scenes[k], N), made = k => homes[k]?.row ? rows[k] ||= inRow(plain(k), homes[k].row, back ? -1 : 1, homes[k].low) : plain(k), signs = [], sign = k => signs[k] ||= trace(SIGNS[scenes[k]], SIGN);
  const draw = brush(canvas, ALL), rnd = seeded(5), V = new Float32Array(ALL * 7), D = new Float32Array(N), order = Array.from({ length: N }, (_, i) => i), box = canvas.parentNode;
  const put = (tag, cls) => Object.assign(document.createElement(tag), { className: cls }), words = box.insertBefore(put('div', 'words'), canvas.nextSibling), line = words.appendChild(put('p', 'said')); line.setAttribute('aria-hidden', 'true');
  const dots = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, r: 1, c: [0, 0, 0], late: rnd(), bend: rnd() - .5, kx: 0, ky: 0, up: 0, dim: 1 }));
  let W = 0, H = 0, spot, seen = false, raf = 0, last = 0, pointer = null, turn = [0, 0], labels = [], shown = -1, settled = 0, fresh = true, rest = false, lit = 0, kept = 0, wait = 0, tour = 0, hush = 1;
  const paint = () => document.documentElement.dataset.theme === 'dark' ? DARK : LIGHT;
  const measure = () => { W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; homes = scenes.map((_, k) => place(W, H, k)); rows.length = 0; spot = homes[where(0)[0]]; if (shown >= 0) { down(); shown = -1; rest = false; } if (fresh) { fresh = false; const [i, j, f] = where(0), P = made(f > .5 ? j : i).p, pal = paint(), start = calm.matches ? 1 : 0; dots.forEach((o, k) => { const p = P[k], a = o.late * TAU, R = 90 + rnd() * 90; o.ox = p[10] || 0; o.x = start ? p[0] : Math.cos(a) * R; o.y = start ? p[1] : Math.sin(a) * R; o.z = start ? p[2] : (rnd() - .5) * 160; o.r = p[4]; o.c = [...pal[p[3]]]; }); } wake(); };

  /* the place of a picture changed while it is on screen: it grows or shrinks into the new one */
  const refit = () => { const { x, y, s } = spot; settled = performance.now() + 1100; measure(); spot = { ...spot, x, y, s }; };

  /* the labels of the parts. Pointing at one, or at its dots, lifts the part and shows its line; a press asks for more */
  const speak = k => {
    shown = k; if (!busy) prepare(); labels.forEach(l => l.el.remove()); labels = made(k).words.map((at, n) => {
      const el = words.insertBefore(put('button', 'label'), line), { name, line: said } = parts[k][n], l = { el, at, said, w: 0 }; el.type = 'button'; el.innerHTML = '<span></span>'; el.firstChild.textContent = name; el.style.setProperty('--n', n); el.setAttribute('aria-label', `${name}. ${said}`); parts[k][n].to === undefined ? el.setAttribute('aria-haspopup', 'dialog') : el.classList.add('door'); el.classList.toggle('done', !!parts[k][n].done); el.classList.toggle('hint', !!parts[k][n].hint);
      el.onpointerenter = e => e.pointerType === 'mouse' && show(n + 1); el.onpointerleave = () => later(); el.onfocus = () => el.matches(':focus-visible') && show(n + 1); el.onblur = () => later(); el.onclick = e => { e.stopPropagation(); opened(n, e.detail === 0); }; l.w = el.offsetWidth; return l;
    });
  };
  const down = () => { lit = 0; words.classList.remove('told'); line.classList.remove('on'); labels.forEach(l => l.el.classList.remove('lit')); lifted?.(0); };
  const show = n => { clearTimeout(wait); clearTimeout(tour); tour = 0; if (kept && kept !== n || lit === n) return; lit = n; labels.forEach((l, k) => l.el.classList.toggle('lit', k === n - 1)); words.classList.add('told'); line.textContent = labels[n - 1].said; line.classList.toggle('on', !kept && !boxed(shown)); lifted?.(n); wake(); };
  const hide = () => { clearTimeout(wait); clearTimeout(tour); tour = 0; if (!lit || kept) return; const stay = rest && boxed(shown); down(); if (stay > 0) show(stay); wake(); };
  const later = () => { if (!lit || tour) return; clearTimeout(wait); wait = setTimeout(hide, 260); };
  /* once an object stands, its parts introduce themselves one after another */
  const introduce = () => { clearTimeout(tour); if (boxed(shown) > 0) return show(boxed(shown)); if (calm.matches || kept) return; const hold = labels.length > 5 ? 1250 : 2000, step = n => { if (n > labels.length) return hide(); show(n); tour = setTimeout(step, hold, n + 1); }; tour = setTimeout(step, 1000, 1); };
  /* the part whose details are open stays lifted */
  const keep = n => { kept = 0; if (n) { lit = 0; kept = n; show(n); } else hide(); wake(); };
  document.addEventListener('keydown', e => e.key === 'Escape' && hide());

  /* the stream: rows of dots that run through the page from side to side, in front of the floor */
  const thread = Array.from({ length: M }, (_, i) => ({ u: i / M, row: i % 4, q: rnd(), c: rnd(), k: 1 }));
  const floor = Array.from({ length: G }, (_, n) => { const i = n % COLS, j = Math.floor(n / COLS); return { x: (i + (j % 2) / 2) / (COLS - .5) * 2 - 1, z: j / (ROWS - 1), late: rnd(), k: 1 }; });
  const air = Array.from({ length: A }, (_, n) => ({ seat: n < SIGN * SEATS ? n % SEATS : -1, i: Math.floor(n / SEATS), q: rnd(), w: rnd(), size: (small ? .9 : 1.3) + rnd() ** 4 * (small ? 6 : 12), late: rnd(), c: rnd(), k: 1 }));
  const seats = small ? [[.1, .05], [.9, .06], [.07, .27], [.93, .24], [.12, .44]] : [[.47, .1], [.95, .12], [.965, .5], [.455, .5], [.3, .09], [.08, .1], [.93, .8]];
  const clear = (o, x, y) => { const hid = text?.()?.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3]); o.k += ((hid ? 0 : 1) - o.k) * (calm.matches ? 1 : .12); return o.k; }; /* dots fade where words stand */
  const set = (v, x, y, r, c, a) => { V[v] = x; V[v + 1] = y; V[v + 2] = r; V[v + 3] = c[0]; V[v + 4] = c[1]; V[v + 5] = c[2]; V[v + 6] = a; };
  function flow(t, pal, i, j, f) {
    const still = calm.matches, T = still ? 9 : t / 1000, run = (stream?.() || 0) * .16 + (still ? 0 : t * .000012), base = spot.y + spot.s * mix(homes[i].row ? 37 : 52, homes[j].row ? 37 : 52, f), wide = !spot.stacked, top = wide ? H * .7 : H * .37, low = wide ? H - 58 : H * .53, ax = spot.x / W * 2 - 1, one = FLOORS[scenes[i]], two = FLOORS[scenes[j]], rise = Math.sin(f * Math.PI);
    const push = (x, y) => { if (!pointer || still) return [x, y]; const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy) || 1, q = d < 90 ? (1 - d / 90) ** 2 * 26 : 0; return [x + dx / d * q, y + dy / d * q]; };
    floor.forEach((o, n) => {
      const u = ease(clamp(f * 1.5 - o.late * .5)), near = o.z ** 1.6, d = Math.hypot(o.x - ax, (o.z - .4) * .55), a = one(o.x, o.z, d, T), b = u > 0 && i !== j ? two(o.x, o.z, d, T) : a, h = mix(a[0], b[0], u) + rise * Math.sin(o.x * 6 + o.z * 4 + f * 6) * .3;
      const [x, y] = push(W / 2 + o.x * (1.04 + near * .5) * W / 2 - turn[0] * (8 + near * 26), top + (low - top) * near - h * (wide ? H * .13 : H * .05) * (.7 + near * .3)), s = mix(a[2], b[2], u) * (.5 + near * .5) * (wide ? .62 : .5);
      set(n * 7, x, y, (small ? .8 : 1.15) + near * (small ? .8 : 1.5), pal[(u > .5 ? b : a)[1]], x < -9 || x > W + 9 ? 0 : s * clear(o, x, y) * hush);
    });
    air.forEach((o, n) => {
      const v = (G + n) * 7, sway = still ? 0 : t * .0003; let x, y, r, a, c;
      if (o.seat >= 0) { const u = ease(clamp(f * 1.7 - o.late * .7)), p = sign(i)[o.i], q = sign(j)[o.i], [across, Y] = seats[o.seat], X = back ? 1 - across : across, S = (small ? 11 : 21) * (o.seat % 2 ? 1 : .74), tip = Math.sin(sway * 1.7 + o.seat * 2) * .22, m = mix(p[0], q[0], u), l = mix(p[1], q[1], u), loose = Math.sin(u * Math.PI) * 26;
        x = X * W + (m * Math.cos(tip) - l * Math.sin(tip)) * S + Math.sin(sway * 2 + o.seat * 3) * 8 + (o.q - .5) * loose - turn[0] * 22; y = Y * H + (m * Math.sin(tip) + l * Math.cos(tip)) * S + Math.cos(sway * 1.6 + o.seat) * 7 + (o.w - .5) * loose - turn[1] * 18; r = small ? 1.05 : 1.55; a = .62; c = [RED, BLUE, AMBER, NAVY, BLUE, NAVY, RED][(o.seat + (u > .5 ? j : i)) % 7]; }
      else { x = o.q * W + Math.sin(sway + o.late * 9) * 14 - turn[0] * o.size * 5; y = ((o.w - run * .4 * (.4 + o.late)) % 1 + 1) % 1 * H * (wide ? .92 : .52) + Math.cos(sway * .8 + o.late * 7) * 12; r = o.size; a = .5; c = o.c > .86 ? RED : o.c > .72 ? AMBER : o.c > .3 ? BLUE : PALE; }
      [x, y] = push(x, y); a *= clear(o, x, y) * hush; set(v, x, y, r, pal[c], r > 3.4 && a > .02 ? 2 + a : a);
    });
    thread.forEach((o, n) => { const x = (o.u + run) % 1, X = (back ? 1 - x : x) * (W + 40) - 20, w = Math.sin(x * 7 + run * 9) * 9 + Math.sin(x * 15 - run * 22 + o.row) * 4, k = o.c > .94 ? RED : o.c > .86 ? AMBER : o.c > .4 ? BLUE : NAVY, Y = base + w + (o.row - 1.5) * (7 + Math.sin(x * 5 + run * 12) * 4); set((BACK + N + n) * 7, X, Y, k === RED || k === AMBER ? 2.1 : 1.5, pal[k], (.34 + .4 * o.q) * clear(o, X, Y) * hush); });
  }

  const moved = (go, p, t) => { const q = go(p, t); q[3] ??= p[3]; q[4] = p[4]; q[6] = p[6]; q[10] ??= p[10]; return q; };
  function frame(t) {
    raf = 0; if (!W) return; const dt = Math.min(50, t - last || 16); last = t; let [i, j, f] = where(t); const quiet = calm.matches; if (quiet) f = Math.round(f);
    const at = f > .5 ? j : i, still = f <= .02 || f >= .98; if (at !== shown) { clearTimeout(wait); clearTimeout(tour); tour = kept = 0; down(); speak(at); rest = false; } if (still !== rest) { rest = still; words.classList.toggle('on', still); still ? introduce() : hide(); }
    { const a = homes[i], b = homes[j], u = ease(f), to = { ...(f > .5 ? b : a), x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), s: mix(a.s, b.s, u) }, q = t < settled && !calm.matches ? 1 - Math.pow(.0009, dt / 1000) : 1; spot = { ...to, x: mix(spot.x, to.x, q), y: mix(spot.y, to.y, q), s: mix(spot.s, to.s, q) }; }
    const one = made(i), two = made(j), P = one.p, Q = two.p, goA = !quiet && one.move, goB = !quiet && two.move, pal = paint(), follow = quiet ? 1 : 1 - Math.pow(.0009, dt / 1000), soft = quiet ? 1 : 1 - Math.pow(.002, dt / 1000), decay = Math.pow(.02, dt / 1000), mid = lit && made(at).mids[lit - 1];
    const want = pointer && !quiet ? [clamp((pointer.x - spot.x) / W * 1.6, -.6, .6), clamp((pointer.y - spot.y) / H, -.4, .4)] : [0, 0]; turn = turn.map((v, k) => v + (want[k] - v) * .06); hush += ((lit ? .72 : 1) - hush) * soft;
    const yaw = -.42 + (quiet ? 0 : Math.sin(t * .00042) * .3) + turn[0], pitch = mix(one.pitch, two.pitch, ease(f)) + turn[1] * .7, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), S = spot.s, base = mix(one.s, two.s, f) * S * .37, reach = S * 17, strong = lit ? .12 : .4;
    const project = (x, y, z, along = 0) => { const X = x * cy + z * sy, Z = z * cy - x * sy, Y = y * cp - Z * sp, q = Z * cp + y * sp, k = 330 / (330 - q); return [spot.x + (X * k + along) * S, spot.y - Y * k * S, q, k]; };
    for (let k = 0; k < N; k++) {
      const o = dots[k], p = P[k], w = Q[k], a = goA ? moved(goA, p, t) : p, b = i === j ? a : goB ? moved(goB, w, t) : w, u = i === j ? 0 : ease(clamp(f * 1.6 - o.late * .6)), arc = Math.sin(u * Math.PI) * o.bend * 90;
      o.x += (mix(a[0], b[0], u) + arc * .5 - o.x) * follow; o.y += (mix(a[1], b[1], u) + arc - o.y) * follow; o.z += (mix(a[2], b[2], u) + arc * .8 - o.z) * follow; o.r += (mix(a[4], b[4], u) - o.r) * follow; { const to = mix(a[10] || 0, b[10] || 0, u); o.ox = u === 0 && Math.abs(to - o.ox) > homes[i].row ? to : o.ox + (to - o.ox) * follow; }
      const c = pal[(u > .5 ? b : a)[3]]; for (let q = 0; q < 3; q++) o.c[q] += (c[q] - o.c[q]) * follow;
      const on = rest && lit && (at === i ? p : w)[6] === lit; o.up += ((on ? 1 : 0) - o.up) * soft; o.dim += ((rest && lit && !on ? .42 : 1) - o.dim) * soft;
      const L = mid ? o.up : 0; let [x, y, z, m] = L > .01 ? project(o.x + (o.x - mid[0]) * .09 * L, o.y + (o.y - mid[1]) * .09 * L + 2.6 * L, o.z + (o.z - mid[2]) * .09 * L, o.ox) : project(o.x, o.y, o.z, o.ox);
      if (pointer && !quiet) { const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy) || 1; if (d < reach) { const q = (1 - d / reach) ** 2 * reach * strong; x += dx / d * q; y += dy / d * q; } }
      if (Math.abs(o.kx) + Math.abs(o.ky) > .3) { x += o.kx; y += o.ky; o.kx *= decay; o.ky *= decay; }
      o.X = x; o.Y = y; o.R = Math.max(.55, base * o.r * m) * (1 + .16 * o.up); D[k] = z;
    }
    order.sort((a, b) => D[a] - D[b]);
    for (let n = 0; n < N; n++) { const k = order[n], o = dots[k]; set((BACK + n) * 7, o.X, o.Y, o.R, o.c, clamp(.62 + D[k] / 75 + .2 * o.up, .2, 1) * o.dim); }
    flow(t, pal, i, j, i === j ? 0 : f); draw(V, ALL, W, H, Math.min(devicePixelRatio || 1, 2));
    if (still) {
      const nook = corner?.(), inside = y => nook && y < nook[1], right = y => !back && inside(y) ? nook[0] : spot.right || W, left = y => back && inside(y) ? nook[2] + 6 : spot.left;
      const seat = labels.map(({ at: [x, y, z, along], w }) => { const [X, Y] = project(x, y, z, along), high = clamp(Y, least(), H - 90); return { left: clamp(X - w / 2, left(high - 16), right(high - 16) - w - 6), y: high, w }; });
      /* labels that would cover each other step aside, one up and one down */
      const door = labels[0]?.el.classList.contains('door'), by = seat.map((_, n) => n).sort((a, b) => seat[a].y - seat[b].y); for (let k = 0; k < 14; k++) by.forEach((a, n) => by.slice(n + 1).forEach(b => { const p = seat[a], q = seat[b], side = Math.min(p.left + p.w, q.left + q.w) - Math.max(p.left, q.left), need = (door ? 33 : 29) * clamp((side + (door ? 9 : 12)) / 10) - Math.abs(q.y - p.y); if (need > 0) { p.y = Math.max(least(), p.y - need / 2); q.y += need / 2; } }));
      labels.forEach(({ el, w }, n) => { const { left: from, y: high } = seat[n], Y = high; el.style.transform = `translate(${from}px,${high}px) translateY(-50%)`; if (n === lit - 1) { const h = line.offsetHeight, top = Y < spot.y - spot.s * 8 && high > h + 2 + least() ? high - 16 - h : high + 17; line.style.transform = `translate(${clamp(from + w / 2 - line.offsetWidth / 2, left(top), right(top) - line.offsetWidth - 6)}px,${top}px)`; } });
    }
    if (seen && !quiet) wake();
  }
  function wake() { if (!raf && W) raf = requestAnimationFrame(frame); }

  const spotOf = e => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.x, y: e.clientY - b.y }; };
  const partAt = p => { if (!rest) return 0; const own = made(shown).p; let near = (spot.s * 4.5) ** 2, hit = 0; dots.forEach((o, k) => { const n = own[k][6]; if (!n) return; const d = (o.X - p.x) ** 2 + (o.Y - p.y) ** 2; if (d < near) { near = d; hit = n; } }); return hit; };
  box.addEventListener('pointermove', e => { pointer = spotOf(e); if (e.pointerType === 'mouse' && e.target === canvas) { const n = partAt(pointer); canvas.style.cursor = n ? 'pointer' : ''; n ? show(n) : later(); } wake(); }, { passive: true });
  for (const n of ['pointerleave', 'pointercancel']) box.addEventListener(n, () => { pointer = null; later(); wake(); });
  box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') pointer = null; });
  canvas.addEventListener('click', e => {
    const p = spotOf(e), n = partAt(p); if (n) { e.stopPropagation(); return opened(n - 1, false); } hide(); if (calm.matches) return;
    const R = spot.s * 60; dots.forEach(o => { const dx = o.X - p.x, dy = o.Y - p.y, d = Math.hypot(dx, dy) || 1; if (d < R) { const q = (1 - d / R) * R * (.4 + o.late); o.kx = dx / d * q; o.ky = dy / d * q; } }); wake();
  });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(canvas);
  new ResizeObserver(measure).observe(canvas); new MutationObserver(wake).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  document.fonts?.ready.then(() => { labels.forEach(l => { l.w = l.el.offsetWidth; }); measure(); });
  /* the objects around the one on screen are prepared while nothing else happens, then those that a tab leads to */
  const idle = window.requestIdleCallback || (f => setTimeout(f, 120)); let busy = false;
  const prepare = () => { const at = Math.max(0, shown), next = [1, 2, -1, 3].map(d => at + d).concat(first).find(k => k >= 0 && k < scenes.length && !ready[k]); busy = next !== undefined; if (busy) idle(() => { plain(next); prepare(); }); }; idle(prepare);
  return { wake, refit, keep, show, later, label: n => labels[n]?.el };
}

return { field, gather, OBJECTS, FLOORS, SIGNS, around, seeded, mix, ball, along, travel, LOOK, colours: { NAVY, BLUE, PALE, RED, AMBER } };
})();
