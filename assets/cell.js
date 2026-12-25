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
  bubbles.forEach((b, n) => { T.part = b.part; const from = T.out.length; ball(T, 0, 0, 0, b.R, b.c, b.r ?? .95, 2, T.s * .85); for (let i = from; i < T.out.length; i++) { T.out[i][5] = n + 1; const at = along(b.way, b.at); T.out[i].push(...T.out[i].slice(0, 3)); for (let k = 0; k < 3; k++) T.out[i][k] += at[k]; } }); T.part = 0;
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
  /* a message is read, and a protein is built from it */
  protein(T) {
    T.part = 2; const blob = (x, y, a, b, c, r) => { const n = Math.round(4 * Math.PI * a * b / (T.s * T.s)); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), k = i * 2.39996; T.dot(x + Math.cos(k) * q * a, y + v * b, Math.sin(k) * q * a * .8, c, r); } }; blob(-12, 4, 25, 18, NAVY, .75); blob(-12, -27, 20, 9, BLUE, .75);
    T.part = 1; for (let x = -56; x <= 56; x += T.s * .9) { const y = -15.5 + Math.sin(x * .09) * 2; T.dot(x, y, 0, RED, 1.15); } for (let x = -54; x <= 54; x += 5.4) T.line([x, -15.5 + Math.sin(x * .09) * 2, 0], [x, -9.5 + Math.sin(x * .09) * 2, 0], [RED, AMBER, NAVY][Math.round(Math.abs(x)) % 3], .9);
    T.part = 3; const way = Array.from({ length: 90 }, (_, i) => { const u = i / 89, a = u * 15; return u < .3 ? [mix(-12, 14, u / .3), 22 + Math.sin(u / .3 * 1.6) * 16, 0] : [26 + Math.cos(a) * 14 * Math.sin((u - .3) * 4.2 + .35), 30 + Math.sin(a * .8) * 14, Math.sin(a) * 13]; }); way.forEach((q, i) => i % 3 === 0 && ball(T, ...q, 2.6, i % 2 ? AMBER : RED, 1.05, 2, T.s * .8));
    return [[-38, -32, 0], [-34, 20, 8], [36, 50, 0]];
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
for (const k of ['cell', 'journey', 'membrane', 'nucleus', 'layers', 'power', 'protein', 'golgi', 'skeleton', 'divide']) FLOORS[k] = fluid;
Object.assign(SIGNS, { cell: bubble, journey: [[[-.9, 0], [.9, 0]], [[.3, -.6], [.9, 0], [.3, .6]]], membrane: [around(8, .35, 0, -.6), [[-.15, -.25], [-.25, 1]], [[.15, -.25], [.25, 1]]], nucleus: [twist(1), twist(-1)], layers: [[[-.9, .5], [-.3, .1], [.3, .5], [.9, .1]], [[-.9, 0], [-.3, -.4], [.3, 0], [.9, -.4]]], power: pill, protein: [around(6, .3, -.6, .3), around(6, .3, 0, -.2), around(6, .3, .6, .3)], golgi: [[[-.9, -.4], [0, 0], [.9, -.4]], [[-.7, .1], [0, .5], [.7, .1]]], skeleton: [[[0, 0], [0, -1]], [[0, 0], [.9, .5]], [[0, 0], [-.9, .5]]], divide: [around(12, .5, -.48, 0), around(12, .5, .48, 0)] });
}
