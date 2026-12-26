/* The Hexagon System as a living cell: the objects of hexagon-cell.html, made with the tools of dots.js */
{
const { OBJECTS, FLOORS, SIGNS, around, seeded, mix, colours: { NAVY, BLUE, PALE, RED, AMBER } } = Dots, TAU = Math.PI * 2;
/* even dots on a ball. open leaves a window towards the reader, so the inside shows */
const LOOK = [.4, .22, .89];
function ball(T, x, y, z, R, c, r = .6, open = 2, gap = T.s) {
  const n = Math.max(6, Math.round(4 * Math.PI * R * R / (gap * gap))); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), a = i * 2.39996, d = [Math.cos(a) * q, v, Math.sin(a) * q]; if (d[0] * LOOK[0] + d[1] * LOOK[1] + d[2] * LOOK[2] < open) T.dot(x + d[0] * R, y + d[1] * R, z + d[2] * R, c, r); }
  if (open > 1) return; /* the rim of the window */
  const u = [LOOK[2], 0, -LOOK[0]], L = Math.hypot(...u), e = u.map(q => q / L), f = [LOOK[1] * e[2] - LOOK[2] * e[1], LOOK[2] * e[0] - LOOK[0] * e[2], LOOK[0] * e[1] - LOOK[1] * e[0]], w = Math.sqrt(1 - open * open), m = Math.round(TAU * w * R / T.s);
  for (let i = 0; i < m; i++) { const a = i / m * TAU, p = [0, 1, 2].map(k => LOOK[k] * open + (e[k] * Math.cos(a) + f[k] * Math.sin(a)) * w); for (const k of [1, .94]) T.dot(x + p[0] * R * k, y + p[1] * R * k, z + p[2] * R * k, c, 1); }
}
/* the two strands of DNA and the steps between them */
function helix(T, x, y, z, R, h, turns, c1, c2, step, r = 1) {
  const n = Math.round(Math.hypot(h, turns * TAU * R) / T.s); for (let i = 0; i <= n; i++) { const a = i / n * turns * TAU, v = y + h * (i / n - .5); T.dot(x + Math.cos(a) * R, v, z + Math.sin(a) * R, c1, r); T.dot(x - Math.cos(a) * R, v, z - Math.sin(a) * R, c2, r); }
  for (let i = 0; i <= turns * step; i++) { const a = (i + .5) / step * TAU, v = y + h * ((i + .5) / (turns * step) - .5); if (v < y + h / 2) T.line([x + Math.cos(a) * R, v, z + Math.sin(a) * R], [x - Math.cos(a) * R, v, z - Math.sin(a) * R], BLUE, .6 * r); }
}
/* a mitochondrion: a capsule with folds inside, along x, tipped by a */
function capsule(T, x, y, z, L, R, a, c, folds, open = .5) {
  const from = T.out.length, g = T.s * 1.1, half = L / 2 - R, seen = v => v > open; for (let u = -L / 2; u <= L / 2; u += g) { const q = Math.max(0, Math.abs(u) - half), k = Math.sqrt(Math.max(0, R * R - q * q)), m = Math.max(1, Math.round(TAU * k / g)); for (let i = 0; i < m; i++) { const b = i / m * TAU; if (!seen(Math.sin(b + .25)) || Math.abs(u) > half + R * .55) T.dot(u, Math.cos(b + .25) * k, Math.sin(b + .25) * k, c, .7); } }
  if (folds) { const w = T.part; T.part = folds.part ?? w; for (let i = 0; i < folds.n; i++) { const u = mix(-half, half, folds.n > 1 ? i / (folds.n - 1) : .5), q = i % 2 ? 1 : -1; for (let v = -R * .8; v <= R * .45; v += T.s) { const k = Math.sqrt(Math.max(0, (R * .86) ** 2 - v * v)); for (const e of [-1, 1]) T.line([u + e * R * .07, v * q, -k], [u + e * R * .07, v * q, k * .8], folds.c, .7, T.s * 1.5); } } T.part = w; }
  const c1 = Math.cos(a), d1 = Math.sin(a); for (let i = from; i < T.out.length; i++) { const p = T.out[i], u = p[0], v = p[1]; p[0] = x + u * c1 - v * d1; p[1] = y + u * d1 + v * c1; p[2] += z; }
}
/* dots that travel: each belongs to a small bubble (tag) and the bubble follows a line of points */
const along = (ps, u) => { const q = Math.max(0, Math.min(.9999, u)) * (ps.length - 1), i = Math.floor(q), f = q - i; return [0, 1, 2].map(k => mix(ps[i][k], ps[i + 1][k], f)); };
function travel(T, bubbles) {
  bubbles.forEach((b, n) => { T.part = b.part; const from = T.out.length; ball(T, 0, 0, 0, b.R, b.c, b.r ?? .95, 2, T.s * .85); if (b.tail) { T.line([0, -b.R, 0], [0, -15, 0], NAVY, 1); for (const q of [-1, 1]) T.line([0, -8, 0], [q * 5, -8, 0], NAVY, .9); } for (let i = from; i < T.out.length; i++) { T.out[i][5] = n + 1; const at = along(b.way, b.at); T.out[i].push(...T.out[i].slice(0, 3)); for (let k = 0; k < 3; k++) T.out[i][k] += at[k]; } }); T.part = 0;
  return (q, t) => { if (!q[5]) return [q[0], q[1], q[2]]; const b = bubbles[q[5] - 1], u = (b.at + t * .001 / b.time) % 1, at = along(b.way, u), k = Math.min(1, u * 9, (1 - u) * 9); return [at[0] + q[7] * k, at[1] + q[8] * k, at[2] + q[9] * k]; };
}

/* the whole cell. p gives the part number of each organelle, and at the places of the labels */
function whole(T, p, at, bubbles) {
  T.part = p.skeleton; const r = seeded(4); for (let i = 0; i < 16; i++) { const a = i * 2.39996, v = 1 - 2 * (i + .5) / 16, q = Math.sqrt(1 - v * v), d = [Math.cos(a) * q, v, Math.sin(a) * q]; if (d[2] < .75) T.line(d.map((k, n) => k * 18 + [-9, 5, -4][n]), d.map(k => k * 47), BLUE, .5, T.s * 1.25); }
  T.part = p.membrane; const from = T.out.length; ball(T, 0, 0, 0, 50, BLUE, .6, .34, T.s * 1.35);
  for (const [a, c] of [[.35, AMBER], [1.5, NAVY], [2.55, AMBER], [3.7, NAVY], [4.9, AMBER], [5.7, NAVY]]) for (const e of [-.05, .05]) T.line([Math.cos(a + e) * 45, Math.sin(a + e) * 45, 0], [Math.cos(a + e) * 53, Math.sin(a + e) * 53, 0], c, 1.15, T.s * .8); /* channels */
  for (let i = from; i < T.out.length; i++) { const q = T.out[i], k = 1 + Math.sin(q[0] * .075 + 1) * .035 + Math.sin(q[1] * .085 - .6) * .045; q[0] *= k * 1.02; q[1] *= k; } /* a cell is soft, not round */
  T.part = p.nucleus; ball(T, -10, 6, -4, 16.5, NAVY, .85, .3); helix(T, -10, 6, -4, 5.5, 22, 1.5, RED, AMBER, 7, .9);
  T.part = p.layers; for (let i = 0; i < 3; i++) { const R = 21 + i * 4.6; for (let z = -10; z <= 10; z += T.s * 1.7) { const n = Math.round(R * 2.3 / T.s); for (let k = 0; k <= n; k++) { const a = -2.45 + k / n * 2.3, w = R + Math.sin(k / n * 14 + i) * 1.3; T.dot(-10 + Math.cos(a) * w, 6 + Math.sin(a) * w, z - 2, i === 1 ? NAVY : BLUE, .8); } } }
  T.part = p.power; capsule(T, 24, 26, 4, 25, 7, .5, AMBER, { n: 5, c: RED }); capsule(T, 21, -29, 12, 27, 7.5, -.35, AMBER, { n: 5, c: RED }); capsule(T, -33, -14, 14, 20, 6, 1.1, AMBER, { n: 4, c: RED });
  T.part = p.golgi; for (let i = 0; i < 5; i++) { const w = 13 - Math.abs(i - 1.5) * 1.7; for (let z = -6; z <= 6; z += T.s * 1.4) for (let u = -w; u <= w; u += T.s) T.dot(23 + i * 3.6 + u * u * .035 - 3, u - 1, 14 + z, i % 2 ? RED : NAVY, .85); }
  if (p.proteins) { T.part = p.proteins; for (let i = 0; i < 13; i++) { const a = r() * TAU, d = 22 + r() * 17, x = Math.cos(a) * d, y = Math.sin(a) * d, z = 14 + r() * 12; ball(T, x, y, z, 2.1, i % 3 ? AMBER : RED, 1, 2, T.s * .7); } }
  T.move = travel(T, bubbles); return at;
}
const BUD = [[36, 0, 14], [43, 4, 14], [54, 10, 14]];
Object.assign(OBJECTS, {
  cell: T => whole(T, { membrane: 1, nucleus: 2, layers: 3, power: 4, proteins: 5, golgi: 6, skeleton: 7 }, [[-32, 46, 0], [-10, 9, 14], [-14, -23, 12], [28, 36, 6], [2, -42, 20], [40, -5, 16], [-46, 14, 0]],
    [{ part: 6, R: 2.6, c: RED, at: 0, time: 5, way: BUD }, { part: 6, R: 2.2, c: RED, at: .5, time: 5, way: [[36, -4, 14], [44, -10, 14], [52, -18, 14]] }, { part: 5, R: 2.2, c: AMBER, at: .3, time: 7, way: [[-2, -10, 14], [10, -8, 16], [24, 0, 16]] }]),
  /* the same cell, with one request on its way through it */
  journey: T => whole(T, { membrane: 1, nucleus: 2, layers: 3, power: 4, golgi: 5, skeleton: 6 }, [[-44, 38, 0], [-10, 9, 14], [-14, -23, 12], [22, -41, 14], [40, -5, 16], [30, 42, 0]],
    [0, .5].map(at => ({ part: 0, R: 4, c: RED, r: 1.15, at, time: 15, way: [[-58, 32, 8], [-40, 24, 10], [-20, 12, 16], [-10, 6, 16], [-12, -12, 16], [0, -20, 18], [20, -28, 22], [28, -14, 22], [26, 0, 20], [40, 6, 18], [58, 14, 16]] }))),

  /* the membrane: two layers with a gate and a receiver */
  membrane(T) {
    const lift = (x, z) => Math.sin(x * .055) * 6 + Math.cos(z * .07) * 3 - 4, g = T.s * 2.1, off = (x, z, u, R) => Math.hypot(x - u, z) > R;
    T.part = 3; for (let x = -52; x <= 52; x += g) for (let z = -30; z <= 30; z += g) if (off(x, z, -24, 12) && off(x, z, 25, 7)) { const y = lift(x, z); for (const q of [-1, 1]) { T.dot(x, y + q * 13, z, q > 0 ? NAVY : BLUE, 1.75); for (let k = 1; k < 4; k++) T.dot(x + Math.sin(k + x) * .8, y + q * (13 - k * 3.4), z, PALE, .6); } }
    T.part = 2; const y = lift(-24, 0); T.turned(-24, y, 0, [[11, -19], [8, -9], [6.5, 0], [8, 9], [12, 20]], AMBER, .95); for (const h of [-19, 20]) T.ring(-24, y + h, 0, h > 0 ? 12 : 11, AMBER, 1.3);
    T.part = 1; const v = lift(25, 0); T.turned(25, v, 0, [[3.4, -20], [3.4, 24]], RED, 1); for (const q of [-1, 1]) { T.path([[25, v + 24, 0], [25 + q * 11, v + 37, 0], [25 + q * 11, v + 45, 0]], RED, 1.4); T.path([[25, v + 24, 3], [25 + q * 11, v + 37, 3], [25 + q * 11, v + 45, 3]], RED, 1.1); } ball(T, 25, v + 43, 1, 6, AMBER, 1);
    T.move = travel(T, [0, .33, .66].map(at => ({ part: 2, R: 2.8, c: RED, at, time: 6, way: [[-30, 52, 0], [-25, 32, 0], [-24, y, 0], [-24, -30, 0], [-16, -50, 0]] })));
    return [[42, 34, 0], [-44, 32, 0], [16, -34, 30]];
  },
  /* the nucleus: the instructions stay inside, and a copy leaves through a gate */
  nucleus(T) {
    T.part = 2; ball(T, 0, 0, 0, 46, NAVY, .6, .32, T.s * 1.25); for (let i = 0; i < 26; i++) { const v = 1 - 2 * (i + .5) / 26, q = Math.sqrt(1 - v * v), a = i * 2.39996, d = [Math.cos(a) * q, v, Math.sin(a) * q]; if (d[0] * LOOK[0] + d[1] * LOOK[1] + d[2] * LOOK[2] > .26) continue; const e = [-Math.sin(a), 0, Math.cos(a)], f = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]; for (let k = 0; k < 9; k++) { const b = k / 9 * TAU; T.dot(...[0, 1, 2].map(n => d[n] * 47 + (e[n] * Math.cos(b) + f[n] * Math.sin(b)) * 3.6), AMBER, 1.1); } }
    T.part = 1; const from = T.out.length; helix(T, -5, 2, 0, 13, 62, 2.2, RED, AMBER, 9, 1.15); for (let i = from; i < T.out.length; i++) T.out[i][5] = -1;
    const strand = [0, .1, .2, .3, .4, .5, .6, .7, .8, .9].map(at => ({ part: 3, R: 1.9, c: RED, r: 1.1, at: at * .55, time: 9, way: [[10, -4, 14], [20, 0, 18], [30, 8, 16], [40, 14, 12], [52, 18, 10], [60, 28, 8]] })), go = travel(T, strand);
    T.move = (q, t) => { if (q[5] >= 0) return go(q, t); const a = t * .0004, c = Math.cos(a), d = Math.sin(a), u = q[0] + 5; return [-5 + u * c - q[2] * d, q[1], u * d + q[2] * c]; };
    return [[-5, 38, 14], [-38, -34, 0], [46, 32, 10]];
  },
  /* folded layers, one behind the other */
  layers(T) {
    [[20, RED], [29, BLUE], [38, NAVY], [47, AMBER]].forEach(([R, c], i) => { T.part = i + 1; const n = Math.round(R * 3.5 / T.s), at = k => { const a = -.2 + k / n * 3.5, w = R + Math.sin(k / n * 26 + i * 1.4) * 1.9; return [Math.cos(a) * w, Math.sin(a) * w * .95 - 12]; }; for (let k = 0; k <= n; k++) { const [x, y] = at(k); for (let z = -22; z <= 22; z += T.s * 1.9) T.dot(x, y, z, c, .62); for (const z of [-22, 22]) T.dot(x, y, z, c, 1.1); } for (const k of [0, n]) { const [x, y] = at(k); T.line([x, y, -22], [x, y, 22], c, 1.1); } });
    T.part = 0; ball(T, 0, -14, 0, 9, NAVY, .9); return [[0, 8, 24], [-24, -26, 22], [38, -22, 22], [0, 40, 22]];
  },
  /* the power house: raw material goes in, energy comes out */
  power(T) {
    T.part = 2; capsule(T, 0, 0, 0, 92, 27, .12, NAVY, { n: 6, c: AMBER, part: 2 }, .28);
    T.move = travel(T, [...[0, .25, .5, .75].map((at, i) => ({ part: 1, R: 3, c: BLUE, at, time: 6, way: [[-66, 30 - i * 14, 14], [-50, 16 - i * 8, 10], [-30, -4, 6]] })), ...[0, .2, .4, .6, .8].map((at, i) => ({ part: 3, R: 2.6, c: i % 2 ? RED : AMBER, r: 1.15, at, time: 5, way: [[26, 4, 8], [46, 12 + i * 3, 12], [66, 34 - i * 14, 14]] }))]);
    return [[-46, -26, 10], [0, 36, 0], [46, 34, 10]];
  },
  /* transcription: a reader opens the DNA and writes a copy of one gene. The strands turn on the spot, so the DNA seems to run through it */
  copying(T) {
    const X = -4, Y = 14, R = 9, k0 = .23, gap = x => Math.exp(-(((x - X) / 15) ** 4)), strand = (x, q, t) => { const g = gap(x), a = k0 * x - t * .0016 + (q > 0 ? 0 : Math.PI); return [x, Y + mix(Math.cos(a) * R, q * 10.5, g), mix(Math.sin(a) * R, 0, g)]; };
    const put = (kind, a, b, c, r) => { const from = strand(a, 1, 0); T.dot(...from, c, r); T.out[T.out.length - 1][5] = kind; T.out[T.out.length - 1].push(a, b); };
    T.part = 1; for (let x = -57; x <= 57; x += T.s * .72) for (const q of [1, -1]) put(1, x, q, q > 0 ? RED : AMBER, 1.15);
    for (let x = -56; x <= 56; x += 4.2) for (let u = .08; u < .95; u += T.s / 19) put(2, x, u, u < .5 ? BLUE : NAVY, .8);
    T.part = 2; for (const [x, y, a, b] of [[X, Y + 3, 25, 23], [X + 7, Y - 14, 17, 12]]) { const n = Math.round(4 * Math.PI * a * b / (T.s * T.s * 1.5)); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), f = i * 2.39996; if (Math.sin(f) * q < .3) T.dot(x + Math.cos(f) * q * a, y + v * b, Math.sin(f) * q * a * .8, NAVY, .62); } }
    T.part = 4; ball(T, -41, Y, 0, 13.5, AMBER, .85, .2); T.ring(-41, Y, 0, 14, NAVY, .9, 'x');
    T.part = 3; const way = Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [X + 2 + u * 46 + Math.sin(u * 7) * 3, Y - 9 - Math.sin(u * 1.75) * 44 + Math.sin(u * 9) * 3, u * 12]; }), copy = (u, side, t) => { const w = t * .001 % 11, g = w < 8 ? w / 8 : w < 10 ? 1 : (11 - w) ** 2, at = along(way, u * g); return [at[0] + Math.sin(u * 9 + t * .001) * 1.4 * u, at[1] - side * g + Math.sin(u * 7 - t * .0013) * 1.6 * u, at[2]]; };
    const ink = (u, side, c, r) => { T.dot(...copy(u, side, 7600), c, r); T.out[T.out.length - 1][5] = 3; T.out[T.out.length - 1].push(u, side); };
    for (let u = 0; u <= 1; u += T.s / 105) ink(u, 0, RED, 1.35); for (let i = 1; i < 24; i++) for (let v = 1; v <= 6.4; v += T.s * .8) ink(i / 24, v, [AMBER, BLUE, NAVY][i % 3], .95);
    const from = T.out.length, go = travel(T, [0, .25, .5, .75].map((at, i) => ({ part: 0, R: 1.9, c: [AMBER, BLUE, NAVY][i % 3], at, time: 5, way: [[30 - i * 13, 54, 16], [16 - i * 5, 38, 14], [X, Y, 6]] }))); for (let i = from; i < T.out.length; i++) T.out[i][5] += 10;
    T.move = (q, t) => { const k = q[5]; if (k === 1) return strand(q[7], q[8], t); if (k === 2) { const a = strand(q[7], 1, t), b = strand(q[7], -1, t), g = gap(q[7]), u = q[8] < .5 ? q[8] * (1 - g * .5) : 1 - (1 - q[8]) * (1 - g * .5); return [0, 1, 2].map(n => mix(a[n], b[n], u)); } if (k === 3) return copy(q[7], q[8], t); if (k > 10) { const w = q.slice(); w[5] = k - 10; return go(w, t); } return [q[0], q[1], q[2]]; };
    return [[34, 31, 0], [-2, 45, 0], [36, -40, 10], [-43, -8, 10]];
  },
  /* the message leaves the nucleus through a gate, and an unfinished one is sent back */
  leaving(T) {
    const wall = (y, z) => -Math.sqrt(Math.max(0, 120 * 120 - y * y - z * z)) + 114, g = T.s * 1.5; T.part = 0; for (const d of [0, 9]) for (let y = -50; y <= 50; y += g) for (let z = -34; z <= 34; z += g) if (Math.hypot(y - 8, z) > 17 && Math.hypot(y / 50, z / 36) < 1.02) T.dot(d - wall(y, z) + 2, y, z, d ? BLUE : NAVY, .85);
    T.part = 1; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, y = 8 + Math.cos(a) * 15.5, z = Math.sin(a) * 15.5; for (const x of [-5, 4, 13]) ball(T, x, y, z, 3.1, x === 4 ? NAVY : AMBER, .95, 2, T.s); T.line([-5, y, z], [-20, 8 + Math.cos(a) * 9, Math.sin(a) * 9], AMBER, .8); } T.ring(-20, 8, 0, 9, AMBER, 1, 'x');
    const beads = Array.from({ length: 15 }, (_, i) => ({ part: 2, R: i ? 2.2 : 4, c: i ? i % 3 ? RED : AMBER : NAVY, r: 1.1, at: .5 - i * .027, time: 13, way: [[-62, -8, 0], [-48, 14, 4], [-34, 2, -3], [-20, 9, 0], [-4, 8, 0], [14, 8, 0], [28, 15, 4], [42, 4, 0], [62, 16, 0]] }));
    const back = [0, .06, .12, .18].map((d, i) => ({ part: 3, R: 2.4, c: i % 2 ? BLUE : NAVY, r: 1.1, at: 1 - d, time: 8, way: [[-60, -42, 8], [-46, -34, 8], [-30, -20, 8], [-19, -12, 8], [-24, -26, 8], [-38, -42, 8], [-56, -52, 8]] }));
    const face = q => { const [x, y, z] = q, c = Math.cos(.62), d = Math.sin(.62); q[0] = x * c - z * d; q[2] = x * d + z * c; return q; }, go = travel(T, [...beads.map(b => ({ ...b, at: (b.at + 1) % 1 })), ...back]), still = T.out.map(q => q.slice());
    const own = new Map(T.out.map((q, i) => [q, still[i]])); T.out.forEach(face); T.move = (q, t) => face(go(own.get(q) || q, t)); /* turned, so the reader looks into the gate */
    return [[6, 38, 0], [46, 26, 22], [-34, -16, -8]];
  },
  /* translation: a message is read three letters at a time, helpers bring the pieces, and a protein grows */
  protein(T) {
    T.part = 2; const blob = (x, y, a, b, c, r) => { const n = Math.round(4 * Math.PI * a * b / (T.s * T.s * 1.25)); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), k = i * 2.39996; if (Math.sin(k) * q < .55) T.dot(x + Math.cos(k) * q * a, y + v * b, Math.sin(k) * q * a * .8, c, r); } }; blob(-12, 6, 25, 20, NAVY, .7); blob(-12, -27, 20, 9, BLUE, .75);
    T.part = 1; const line = x => -15.5 + Math.sin(x * .09) * 2; for (let x = -56; x <= 56; x += T.s * .9) T.dot(x, line(x), 0, RED, 1.15); for (let x = -54, i = 0; x <= 54; x += 5.4, i++) T.line([x, line(x), 0], [x, line(x) + 6, 0], [RED, AMBER, NAVY, BLUE][(i * 7 + (i >> 1)) % 4], 1.05);
    const way = Array.from({ length: 34 }, (_, i) => { const u = i / 33, a = u * 15; return u < .3 ? [mix(-12, 14, u / .3), 10 + u / .3 * 14 + Math.sin(u / .3 * 1.6) * 14, 0] : [28 + Math.cos(a) * 13 * Math.sin((u - .3) * 4.2 + .35), 34 + Math.sin(a * .8) * 13, Math.sin(a) * 13]; });
    const n = 24, chain = Array.from({ length: n }, (_, i) => ({ part: 4, R: 2.7, c: i % 2 ? AMBER : RED, r: 1.1, at: i / n, time: 40, way }));
    /* a helper: a stem, two arms and the piece on top */
    const helpers = [0, .34, .67].map((at, i) => ({ part: 3, R: 3.4, c: [AMBER, RED, AMBER][i], at, time: 5.5, tail: 1, way: [[62, -34, 16], [40, -22, 18], [16, -6, 16], [-4, -4, 12], [-14, -4, 8], [-34, 4, 14], [-60, 26, 16]] }));
    T.move = travel(T, [...chain, ...helpers]); return [[-44, -31, 0], [-38, 25, 8], [38, -32, 14], [36, 53, 0]];
  },
  /* five proteins, each with the shape of its job */
  kit(T) {
    const bead = (x, y, z, R, c, r = 1.1) => ball(T, x, y, z, R, c, r, 2, T.s * .9);
    T.part = 1; [[-41, 9, BLUE], [-33, 17, RED], [-25, 12, NAVY], [-17, 23, AMBER]].forEach(([x, h, c]) => { for (let y = 0; y <= h; y += 4.6) bead(x, 16 + y, 0, 2.9, c); }); T.path([[-48, 10, 0], [-10, 10, 0], [-10, 45, 0], [-48, 45, 0]], NAVY, .9, true);
    T.part = 2; [[15, AMBER], [12.5, NAVY], [10, BLUE], [7, RED]].forEach(([R, c], i) => { for (const h of [0, 4]) T.ring(30, 14 + i * 9 + h, 0, R, c, 1.05); T.disc(30, 16 + i * 9, 0, R - 2, c, .5, 'y', T.s * 1.9); });
    T.part = 3; const n = Math.round(4 * Math.PI * 15 * 15 / (T.s * T.s)); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), a = i * 2.39996, d = [Math.cos(a) * q, v, Math.sin(a) * q]; if (d[0] * .86 + d[1] * .3 + d[2] * .4 < .66) T.dot(d[0] * 15, -6 + d[1] * 15, d[2] * 15, RED, .95); else { const k = 1.32 - (d[0] * .86 + d[1] * .3 + d[2] * .4); T.dot(d[0] * 15 * k, -6 + d[1] * 15 * k, d[2] * 15 * k, NAVY, 1); } } bead(23, -1, 6, 3.6, AMBER);
    T.part = 4; for (let u = 0; u <= 1; u += .085) bead(-50 + u * 21, -38 + Math.sin(u * 3) * 5, 0, 2.3, NAVY); for (const [e, c] of [[-20, AMBER], [-31, RED], [-42, BLUE]]) T.path([[-29, -37, 0], [-20, mix(-37, e, .35), 0], [-8, e, 0]], c, 1.15), bead(-8, e, 0, 2.3, c);
    T.part = 5; for (const z of [-2, 2]) T.path([[18, -48, z], [44, -48, z], [44, -14, z], [18, -14, z]], NAVY, 1, true); for (const [y, w, c] of [[-20, 18, BLUE], [-27, 18, BLUE], [-34, 11, BLUE]]) T.line([22, y, 3], [22 + w, y, 3], c, 1.2); T.path([[31, -42, 3], [34, -45, 3], [40, -38, 3]], RED, 1.5);
    for (const q of T.out) q[5] = q[6]; T.move = (q, t) => { const k = q[5]; return [q[0], q[1] + Math.sin(t * .0011 + k * 1.4) * 1.5, q[2] + Math.cos(t * .0009 + k) * 1.5]; };
    return [[-29, 52, 0], [30, 55, 0], [0, -26, 10], [-34, -51, 0], [31, -54, 0]];
  },
  /* an enzyme: inputs fit its pocket, a price leaves, and a regulator slows or frees it */
  enzyme(T) {
    const R = 31, look = [.62, .62, .48], n = Math.round(4 * Math.PI * R * R / (T.s * T.s * 1.2)); T.part = 1; for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), a = i * 2.39996, d = [Math.cos(a) * q, v, Math.sin(a) * q], u = d[0] * look[0] + d[1] * look[1] + d[2] * look[2], low = d[0] * -.75 + d[1] * -.6 + d[2] * .28; const k = u > .72 ? 1.44 - u * 1.12 : low > .9 ? 1.72 - low * .86 : 1; if (k === 1 || i % 2) T.dot(d[0] * R * k, d[1] * R * k - 2, d[2] * R * k, k < 1 ? u > .72 ? AMBER : RED : NAVY, k < 1 ? 1.05 : .68); }
    T.part = 4; const loop = Array.from({ length: 30 }, (_, i) => { const u = i / 29, a = -.35 - u * 2.55; return [Math.cos(a) * 49, Math.sin(a) * 45 - 2, 6]; }); T.path(loop, BLUE, .85); T.path([[-45, -20, 6], [-48, -13, 6], [-52, -19, 6]], BLUE, 1.1);
    T.move = travel(T, [...[[AMBER, 0], [BLUE, .25], [NAVY, .5], [AMBER, .75]].map(([c, at], i) => ({ part: 2, R: 4, c, r: 1.1, at, time: 7, way: [[20 + i * 14, 58 - i * 8, 14], [24 + i * 4, 40 - i * 3, 14], [14, 14, 10]] })), ...[0, .5].map(at => ({ part: 3, R: 5, c: RED, r: 1.2, at, time: 7, way: [[14, 12, 10], [30, 4, 18], [44, -4, 16], [62, -10, 12]] })), { part: 4, R: 2.6, c: RED, r: 1.1, at: 0, time: 6, way: loop }, { part: 5, R: 6.5, c: AMBER, r: 1.15, at: .5, time: 9, way: [[-62, -40, 12], [-34, -28, 12], [-24, -20, 11], [-23, -20, 11], [-24, -20, 11], [-34, -28, 12], [-62, -34, 12]] }]);
    return [[-22, 32, 10], [50, 34, 10], [50, -16, 10], [14, -53, 6], [-46, -40, 12]];
  },
  /* flat sacks in a pile: things arrive below, are finished, and leave above */
  golgi(T) {
    for (let i = 0; i < 6; i++) { T.part = 2; const w = 40 - Math.abs(i - 2) * 4, y0 = -24 + i * 9, y = (x, z) => y0 + (x * x) * .009 + z * z * .006; for (const h of [0, 3.6]) { const n = Math.round(TAU * w * .8 / T.s); for (let k = 0; k < n; k++) { const a = k / n * TAU, x = Math.cos(a) * w, z = Math.sin(a) * w * .5; T.dot(x, y(x, z) + h, z, i % 2 ? BLUE : NAVY, 1.1); } } for (let x = -w; x <= w; x += T.s * 2.1) for (let z = -w * .5; z <= w * .5; z += T.s * 2.1) if ((x / w) ** 2 + (z / w / .5) ** 2 < .92) T.dot(x, y(x, z) + 1.8, z, i % 2 ? BLUE : NAVY, .55); }
    T.move = travel(T, [...[0, .5].map((at, i) => ({ part: 1, R: 4.2, c: BLUE, at, time: 7, way: [[-52, -50 + i * 6, 6], [-34, -44, 6], [-12, -30, 4]] })), ...[0, .33, .66].map((at, i) => ({ part: 3, R: 4.2, c: i % 2 ? AMBER : RED, at, time: 6, way: [[10, 28, 6], [26, 44, 8], [50 + i * 4, 52 - i * 13, 10]] }))]);
    return [[-34, -56, 6], [-48, 8, 0], [40, 26, 12]];
  },
  /* the skeleton: tracks that hold the shape and carry the load */
  skeleton(T) {
    const ends = Array.from({ length: 18 }, (_, i) => { const a = i * 2.39996, v = 1 - 2 * (i + .5) / 18, q = Math.sqrt(1 - v * v); return [Math.cos(a) * q * 49, v * 47, Math.sin(a) * q * 49]; }); T.part = 1; ends.forEach((e, i) => { for (const o of [-.9, .9]) T.line([o, o, 0], [e[0] + o, e[1] + o, e[2]], i % 3 ? BLUE : NAVY, .85); });
    T.part = 3; ends.forEach((e, i) => ends.slice(i + 1).forEach(f => { const d = Math.hypot(e[0] - f[0], e[1] - f[1], e[2] - f[2]); if (d < 44) T.line(e, f, NAVY, .7, T.s * 1.2); })); ends.forEach(e => ball(T, ...e, 2, NAVY, 1)); T.part = 1; ball(T, 0, 0, 0, 7, RED, 1);
    T.move = travel(T, [2, 5, 7, 10, 13].map((k, i) => ({ part: 2, R: 5, c: i % 2 ? RED : AMBER, r: 1.05, at: i / 5, time: 8, way: [[0, 0, 0], ends[k]] })));
    return [[4, 12, 10], [-26, -6, 20], [0, 54, 0]];
  },
  /* a microtubule: a hollow tube of small blocks. One end grows and shrinks, and motors walk along it */
  tubule(T) {
    const R = 11, b = 5.9, rows = 17, at = (k, i) => { const a = i / 13 * TAU; return [-54 + k * b + i / 13 * b * 1.5, Math.cos(a) * R - 8, Math.sin(a) * R]; }, loose = seeded(12), last = 11;
    for (let k = 0; k < rows; k++) for (let i = 0; i < 13; i++) { const p = at(k, i); T.part = k > last ? 4 : 1; const from = T.out.length; ball(T, ...p, 2.7, k % 2 ? BLUE : NAVY, .95, 2, T.s * 1.05); if (k > last) { const far = [36 + loose() * 26, (loose() - .5) * 62 - 6, (loose() - .5) * 50]; for (let n = from; n < T.out.length; n++) { T.out[n][5] = 50; T.out[n].push(k - last - 1 + i / 13, ...far.map((v, m) => v - p[m])); } } }
    /* the walkers: two feet, a stalk and the load. One goes out on top, one comes home below */
    const walker = (id, side, c, load) => { const y = -8 + side * (R + 3.4), from = T.out.length; T.part = 2; for (const f of [0, 1]) { const a = T.out.length; ball(T, f ? 3.4 : -3.4, y, f ? 2 : -2, 2.7, RED, 1.15, 2, T.s * .9); for (let n = a; n < T.out.length; n++) T.out[n].push(f + 1); T.line([f ? 3.4 : -3.4, y + side * 2, f ? 2 : -2], [0, y + side * 11, 0], RED, .95); } T.line([0, y + side * 11, 0], [0, y + side * 17, 0], RED, 1.2); T.part = 3; ball(T, 0, y + side * (17 + load), 0, load, c, .95, 2, T.s * 1.05); T.ring(0, y + side * (17 + load), 0, load + .4, c, 1.1); for (let n = from; n < T.out.length; n++) { T.out[n][5] = id; T.out[n][7] ||= 0; } };
    walker(61, 1, AMBER, 11); walker(62, -1, BLUE, 8);
    T.move = (q, t) => { const k = q[5]; if (k === 50) { const w = t * .00055 % 2, g = (w < 1.35 ? w / 1.35 : (2 - w) / .65) * 6.4, u = Math.max(0, Math.min(1, q[7] - g + .9)), e = u * u * (3 - 2 * u); return [q[0] + q[8] * e, q[1] + q[9] * e, q[2] + q[10] * e]; }
      if (k > 60) { const out = k === 61, u = (t * .00009 + (out ? .35 : .8)) % 1, x = out ? mix(-46, 14, u) : mix(12, -46, u), s = Math.min(1, u * 12, (1 - u) * 12), beat = t * .006, f = q[7], lift = f ? Math.max(0, Math.sin(beat + f * Math.PI)) * 2.4 : 0, step = f ? Math.cos(beat + f * Math.PI) * -3 * (out ? 1 : -1) : 0, y0 = out ? 6 : -22; return [x + (q[0] + step) * s, y0 + (q[1] - y0 + lift * (out ? 1 : -1)) * s, q[2] * s]; } return [q[0], q[1], q[2]]; };
    return [[-44, -30, 8], [-8, 18, 8], [-26, 53, 0], [44, 26, 0]];
  },
  /* the traffic: the membrane folds in around what arrives, and opens for what leaves. A ring checks both */
  vesicles(T) {
    const lift = (x, z) => 13 + Math.sin(x * .06) * 3 + Math.cos(z * .08) * 2, g = T.s * 1.45, IN = -24, OUT = 24; T.part = 0; for (let x = -54; x <= 54; x += g) for (let z = -28; z <= 28; z += g) for (const d of [0, 5]) { T.dot(x, lift(x, z) + d, z, d ? NAVY : BLUE, .95); T.out[T.out.length - 1][5] = 1; }
    T.part = 3; for (const x of [IN, OUT]) for (const [h, r] of [[-20, 14], [-24, 14]]) T.ring(x, h, 0, r, AMBER, 1.25); 
    const bag = (tag, part, x, c, load) => { T.part = part; for (const [r, k, col, f] of [[9.5, 1, c, .95], [4.2, 2, load, 1.2]]) { const from = T.out.length; ball(T, 0, 0, 0, r, col, f, 2, T.s * (k === 1 ? 1.1 : .85)); for (let i = from; i < T.out.length; i++) { const q = T.out[i]; q[5] = tag; q.push(q[0], q[1], q[2], k); q[0] += x; q[1] += k === 2 ? 38 : -14; } } }; bag(2, 1, IN, BLUE, RED); bag(3, 2, OUT, RED, AMBER);
    const soft = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, time = t => t * .00011 % 1, pit = w => soft((w - .2) / .16) * (1 - soft((w - .4) / .08)), way = w => w < .24 ? mix(52, 20, soft(w / .24)) : w < .42 ? mix(20, 4, soft((w - .24) / .18)) : mix(4, -46, soft((w - .42) / .5));
    T.move = (q, t) => { const a = time(t), b = (1 - time(t + 4200)) % 1, k = q[5]; if (k === 1) { const near = (x, w) => pit(w) * Math.exp(-((Math.hypot(q[0] - x, q[2]) / 10.5) ** 4)) * 17; return [q[0], q[1] - near(IN, a) - near(OUT, b), q[2]]; } if (k < 2) return [q[0], q[1], q[2]];
      const w = k === 2 ? a : b, x = k === 2 ? IN : OUT, y = way(w), s = Math.min(soft(w * 14), soft((1 - w) * 14)), shell = q[10] === 1 ? soft((w - .37) / .08) : 1; return [x + q[7] * s * shell, y + q[8] * s * shell, q[9] * s * shell]; };
    return [[-24, 46, 8], [26, 46, 8], [0, -34, 12]];
  },
  /* the audit: what is wrong gets a tag, a barrel takes it apart, and the pieces are used again */
  audit(T) {
    T.part = 2; for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) { const a = (k + i * .5) / 7 * TAU; if (Math.sin(a) > .75 && i % 3) continue; ball(T, Math.cos(a) * 17, -17 + i * 10, Math.sin(a) * 17, 6.2, i % 3 ? BLUE : NAVY, .8, 2, T.s * 1.15); } for (const [y, q] of [[22, 1], [-26, -1]]) { T.turned(0, y, 0, [[23, 0], [21, 6 * q], [12, 9 * q]], AMBER, .9); T.ring(0, y + 9 * q, 0, 11, AMBER, 1.2); }
    const chain = Array.from({ length: 11 }, (_, i) => ({ part: 1, R: i < 7 ? 3.2 : 2.4, c: i < 7 ? RED : AMBER, r: 1.15, at: (.9 - i * .035), time: 10, way: [[-60, 36, 10], [-46, 52, 6], [-32, 42, 0], [-20, 50, 4], [-6, 46, 0], [0, 36, 0], [0, 18, 0], [0, 4, 0]] }));
    const free = [0, .17, .34, .5, .67, .84].map((at, i) => ({ part: 3, R: 2.3, c: i % 2 ? BLUE : NAVY, r: 1.15, at, time: 7, way: [[0, -18, 0], [0, -36, 0], [(i - 2.5) * 10, -45, 6], [(i - 2.5) * 21, -48 + Math.abs(i - 2.5) * 6, 10]] }));
    T.move = travel(T, [...chain, ...free]); return [[-40, 30, 8], [40, 2, 0], [30, -54, 6]];
  },
  /* balance: sense, compare, correct, look ahead, and round again */
  balance(T) {
    const R = 37, A = [Math.PI / 2, 0, -Math.PI / 2, Math.PI]; T.part = 0; const tube = Math.round(TAU * R / (T.s * 1.15)); for (let i = 0; i < tube; i++) { const a = i / tube * TAU; for (let k = 0; k < 6; k++) { const b = k / 6 * TAU + a * 5; T.dot(Math.cos(a) * (R + Math.cos(b) * 3.4), Math.sin(a) * (R + Math.cos(b) * 3.4), Math.sin(b) * 3.4, BLUE, .7); } }
    A.forEach((a, i) => { T.part = i + 1; ball(T, Math.cos(a) * R, Math.sin(a) * R, 0, 10.5, [NAVY, AMBER, RED, BLUE][i], .95, .5); }); T.part = 0; ball(T, 0, 0, 0, 13, NAVY, .75, .3); helix(T, 0, 0, 0, 4.6, 17, 1.3, RED, AMBER, 7, 1);
    const ring = Array.from({ length: 49 }, (_, i) => { const a = Math.PI / 2 - i / 48 * TAU; return [Math.cos(a) * R, Math.sin(a) * R, 9]; }), go = travel(T, [0, .25, .5, .75].map((at, i) => ({ part: 0, R: 3, c: i % 2 ? AMBER : RED, r: 1.15, at, time: 14, way: ring })));
    T.move = (q, t) => { if (q[5]) return go(q, t); const d = Math.hypot(q[0], q[1], q[2]); if (d > 14) return [q[0], q[1], q[2]]; const k = 1 + Math.sin(t * .0016) * .06; return [q[0] * k, q[1] * k, q[2] * k]; };
    return [[0, 53, 0], [38, -15, 8], [0, -53, 0], [-38, -15, 8]];
  },
  /* one cell becomes two */
  divide(T) {
    for (const q of [-1, 1]) { T.part = q > 0 ? 3 : 0; const R = 29, n = Math.round(4 * Math.PI * R * R / (T.s * T.s * 1.5)); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, k = Math.sqrt(1 - v * v), a = i * 2.39996, x = q * 25 + Math.cos(a) * k * R; if (x * q > 1.5 && (Math.sin(a) * k < .42 || Math.abs(v) > .72)) T.dot(x, v * R * 1.12, Math.sin(a) * k * R, q > 0 ? RED : NAVY, .75); }
      T.part = 1; ball(T, q * 27, 0, -2, 12, NAVY, .7, .3); helix(T, q * 27, 0, -2, 5, 17, 1.4, RED, AMBER, 7, 1); }
    T.part = 2; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = []; for (let k = 0; k <= 12; k++) { const u = k / 12 * 2 - 1; q.push([u * 15, Math.cos(a) * (1 - u * u) * 9, Math.sin(a) * (1 - u * u) * 9]); } T.path(q, AMBER, .8); } T.ring(0, 0, 0, 15, AMBER, 1.2, 'x');
    for (const o of T.out) o[5] = o[0] < -2 ? -1 : o[0] > 2 ? 1 : 0; T.move = (q, t) => [q[0] + q[5] * (1 + Math.sin(t * .0011)) * 2.6, q[1], q[2]];
    return [[-27, 17, 10], [0, -28, 10], [32, 38, 0]];
  },
});
/* around the cell: the fluid it lives in, and molecules that match each part */
const fluid = (x, z, d, t) => { const h = Math.sin(x * 4 + t * .5 + z * 3) * .5 + Math.sin(x * 7 - t * .4) * .3; return [h * .45, h > .55 ? AMBER : h > .1 ? BLUE : NAVY, .6 + h * .25]; };
const twist = q => Array.from({ length: 13 }, (_, i) => [Math.sin(i / 12 * TAU) * .5 * q, 1 - i / 6]), pill = [Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [Math.cos(a) * .6 + (Math.cos(a) > 0 ? .4 : -.4), Math.sin(a) * .55]; }), [[-.4, .5], [-.4, -.1]], [[0, -.5], [0, .1]], [[.4, .5], [.4, -.1]]], bubble = [around(14, .8), around(5, .2, .2, -.2)];
for (const k of ['cell', 'journey', 'membrane', 'nucleus', 'layers', 'power', 'protein', 'golgi', 'skeleton', 'divide', 'copying', 'leaving', 'kit', 'enzyme', 'tubule', 'vesicles', 'audit', 'balance']) FLOORS[k] = fluid;
Object.assign(SIGNS, { cell: bubble, journey: [[[-.9, 0], [.9, 0]], [[.3, -.6], [.9, 0], [.3, .6]]], membrane: [around(8, .35, 0, -.6), [[-.15, -.25], [-.25, 1]], [[.15, -.25], [.25, 1]]], nucleus: [twist(1), twist(-1)], layers: [[[-.9, .5], [-.3, .1], [.3, .5], [.9, .1]], [[-.9, 0], [-.3, -.4], [.3, 0], [.9, -.4]]], power: pill, protein: [around(6, .3, -.6, .3), around(6, .3, 0, -.2), around(6, .3, .6, .3)], golgi: [[[-.9, -.4], [0, 0], [.9, -.4]], [[-.7, .1], [0, .5], [.7, .1]]], skeleton: [[[0, 0], [0, -1]], [[0, 0], [.9, .5]], [[0, 0], [-.9, .5]]], divide: [around(12, .5, -.48, 0), around(12, .5, .48, 0)],
  copying: [twist(1), [[-.5, .5], [.5, .5]], [[-.5, -.5], [.5, -.5]]], leaving: [around(8, .8), around(6, .25)], kit: [around(6, .5, -.4, -.3), [[.2, .9], [.2, .1], [.9, .1], [.9, .9], [.2, .9]]], enzyme: [Array.from({ length: 15 }, (_, i) => { const a = .6 + i / 14 * (TAU - 1.2); return [Math.cos(a) * .85, Math.sin(a) * .85]; }).concat([[0, 0], [.7, .48]])], tubule: [[[-1, -.35], [1, -.35]], [[-1, .35], [1, .35]], around(6, .35, 0, 0)], vesicles: [around(12, .8), around(6, .3)], audit: [[[-.6, -.8], [.6, -.8], [.6, .8], [-.6, .8], [-.6, -.8]], [[-.6, 0], [.6, 0]]], balance: [around(14, .8), around(5, .2, 0, -.8), around(5, .2, 0, .8)] });

/* ---------- beside the object ---------- */
/* the small cell: it shows which part of the cell the page is about, and leads to the whole cell */
const scene = document.querySelector('.scene'), steps = [...document.querySelectorAll('.step')], DRAWN = {
  membrane: '<path d="M60 7C88 5 113 27 112 58s-20 55-52 54S7 92 8 60 32 9 60 7z"/>', skeleton: '<path d="M52 36L30 18M66 40L82 16M70 60L108 62M62 74L74 108M42 72L22 98M36 56L10 58"/>', nucleus: '<circle cx="50" cy="55" r="17"/><path d="M45 46c9 5 1 8 9 13M54 46c-9 5-1 8-9 13"/>', layers: '<path d="M28 62c2 16 18 24 34 17M22 65c3 21 24 31 44 21"/>',
  power: '<rect x="70" y="22" width="26" height="13" rx="6.500" transform="rotate(24 83 28)"/><rect x="62" y="91" width="25" height="12" rx="6" transform="rotate(-14 74 97)"/>', golgi: '<path d="M84 48q7 11 0 22M90 46q8 13 0 26M96 48q7 11 0 22"/>', tools: '<circle cx="33" cy="33" r="3"/><circle cx="58" cy="25" r="3"/><circle cx="76" cy="80" r="3"/><circle cx="28" cy="86" r="3"/><circle cx="76" cy="44" r="3"/>', traffic: '<circle cx="101" cy="83" r="5"/><circle cx="88" cy="86" r="4"/><circle cx="19" cy="40" r="5"/>', audit: '<rect x="42" y="88" width="9" height="15" rx="2"/>' };
const map = document.createElement('a'); map.className = 'small'; map.href = '#whole'; map.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true">${Object.entries(DRAWN).map(([k, d]) => `<g data-k="${k}">${d}</g>`).join('')}</svg><span></span>`; scene.append(map);
const mark = () => { const s = steps.find(q => q.classList.contains('on')), on = (s?.dataset.part || '').split(' '); map.querySelectorAll('g').forEach(g => g.classList.toggle('on', on.includes(g.dataset.k) || on[0] === 'all')); map.lastChild.textContent = s?.dataset.where || ''; map.setAttribute('aria-label', `You are here: ${s?.dataset.where}. Show the whole cell`); };
const watch = new MutationObserver(mark); steps.forEach(s => watch.observe(s, { attributeFilter: ['class'] })); mark();
/* the work in Hexagon behind each part: its steps light up in turn, and a shield marks the ones that regulate */
const ICON = { user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', rule: '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>', copy: '<path d="M8 8h12v12H8zM4 16V4h12"/>', chart: '<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>', send: '<path d="M4 12h15M13 6l6 6-6 6"/>', layers: '<path d="M12 4l9 5-9 5-9-5zM3 14l9 5 9-5"/>', data: '<path d="M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0zM4 6c0 4 16 4 16 0M4 12c0 4 16 4 16 0"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>', price: '<path d="M4 4h8l8 8-8 8-8-8z"/><path d="M8 8v.1"/>', guard: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>' };
document.querySelectorAll('.real li').forEach(li => { li.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[li.dataset.i]}</svg>`); if (li.dataset.i === 'guard') li.classList.add('guard'); });
}
