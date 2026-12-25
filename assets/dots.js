/* The dots that shape the site. One set of dots builds a hollow object, then moves on to build the next one.
   An object is a function that places dots on its shell in a space of about 100 by 100 by 100, so its inside stays visible.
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
    s, out,
    dot: (x, y, z, c, r = 1) => out.push([x, y, z, c, r]),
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

/* ---------- the objects. Each may return its words: [text, x, y, z, side] ---------- */
const OBJECTS = {
  /* three price tags on their posts: where your price stands between the others */
  positions(T, { names } = {}) {
    const words = []; [[-35, -12, BLUE], [0, 14, RED], [35, 30, BLUE]].forEach(([x, y, c], i) => {
      const o = [[-13, -17], [13, -17], [13, 8], [6, 17], [-6, 17], [-13, 8]].map(([a, b]) => [x + a, y + b]);
      for (const z of [-5, 5]) { T.path(o.map(q => [...q, z]), c, 1, true); T.ring(x, y + 11, z, 2.6, c, 1, 'z', T.s * .8); } o.forEach(q => T.line([...q, -5], [...q, 5], c));
      if (i === 1) for (let b = -14; b < 5; b += T.s * 1.3) for (let a = -11; a <= 11; a += T.s * 1.3) T.dot(x + a, y + b, 0, AMBER, .8);
      T.line([x, -46, 0], [x, y - 17, 0], NAVY, .9); T.ring(x, -46, 0, 11, NAVY, .8); T.ring(x, -46, 0, 7, NAVY, .6); words.push([names?.[i], x, y + 25, 0, 'c']);
    });
    T.line([-50, -46, 0], [50, -46, 0], NAVY, .8); return names && words;
  },
  /* a pin on the map of the market */
  pin(T, { name } = {}) {
    const g = T.s * 1.9; for (let x = -50; x <= 50; x += g) for (let z = -50; z <= 50; z += g) if (Math.hypot(x, z) < 52) T.dot(x, -44 + Math.sin(x * .07) * Math.cos(z * .06) * 3, z, BLUE, .62);
    for (const R of [9, 17, 26]) T.ring(0, -43, 0, R, RED, .8);
    const out = [[.6, -42]]; for (let a = -.62; a <= Math.PI / 2; a += .08) out.push([Math.cos(a) * 22, 18 + Math.sin(a) * 22]); T.turned(0, 0, 0, out, RED, .85); for (let q = 0; q < Math.PI; q += T.s / 9) T.ring(0, 19 + Math.cos(q) * 9, 0, Math.sin(q) * 9 || .5, AMBER, .9);
    [[-34, 18, 15], [32, 22, 11], [26, -30, 18], [-28, -26, 9]].forEach(([x, z, h]) => T.turned(x, -44, z, [[4, 0], [4, h], [.6, h]], NAVY, .7));
    return name && [[name, 0, 49, 0, 'c']];
  },
  calculator(T) {
    T.box(0, 0, 0, 62, 94, 12, NAVY, .42); T.box(0, 29, 7, 48, 18, 4, AMBER, .9);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) T.box(-19.5 + c * 13, 8 - r * 13.5, 8, 9, 9, 5, c === 3 ? RED : BLUE, r === 3 && c === 3 ? 1 : .6);
  },
  /* an engine: three wheels that turn each other */
  gears(T, { names } = {}) {
    const W = [[-19, -13, 27, 16, RED, 1], [23, 15, 20, 12, NAVY, -16 / 12], [21, -31, 13, 8, AMBER, -16 / 8]];
    W.forEach(([x, y, R, n, c], g) => {
      const o = []; for (let i = 0; i < n; i++) for (const [t, r] of [[0, R - 2.6], [.22, R + 2.6], [.5, R + 2.6], [.72, R - 2.6]]) { const a = (i + t) / n * TAU; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      const from = T.out.length; for (const z of [-7, 7]) { T.path(o.map(q => [...q, z]), c, 1, true); T.ring(x, y, z, R * .3, c, 1, 'z'); T.ring(x, y, z, R * .72, c, .6, 'z'); } o.forEach((q, i) => i % 4 && i % 4 < 3 && T.line([...q, -7], [...q, 7], c, .8, T.s * 1.3));
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; for (const z of [-7, 7]) T.line([x + Math.cos(a) * R * .3, y + Math.sin(a) * R * .3, z], [x + Math.cos(a) * R * .72, y + Math.sin(a) * R * .72, z], c, .8); }
      for (let i = from; i < T.out.length; i++) T.out[i][5] = g;
    });
    T.move = (q, t) => { const [x, y, , , , k] = W[q[5]], a = t * .00022 * k, c = Math.cos(a), d = Math.sin(a), u = q[0] - x, v = q[1] - y; return [x + u * c - v * d, y + u * d + v * c, q[2]]; };
    return names && W.map(([x, y], i) => [names[i], x, y, 8, 'c']);
  },
  /* a simulation: one start, many ways it can go */
  paths(T, { names } = {}) {
    const r = seeded(21), n = 34, L = 100; T.disc(-50, 0, 0, 3.6, RED, 1.2, 'x', T.s * .8);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, k = Math.sqrt((i + .5) / n), v = Math.cos(a) * k * 36 + 5, w = Math.sin(a) * k * 30, f = 2 + r() * 3, h = r() * 6, low = v < -17, c = low ? RED : v > 29 ? AMBER : i % 3 ? BLUE : NAVY; let q;
      for (let u = 0; u <= 1.001; u += .04) { const y = v * Math.pow(u, 1.15) + Math.sin(u * f * 4 + h) * 3.4 * u, z = w * u + Math.cos(u * f * 3 + h) * 3 * u, o = [-50 + u * L, y, z]; if (q) T.line(q, o, c, low || v > 29 ? .95 : .7); q = o; }
    }
    return names && [[names[0], 34, 43, 0, 'c'], [names[1], 34, -36, 0, 'c']];
  },
  /* a forecast: looking further than today */
  telescope(T) {
    const from = T.out.length, tube = (a, b, R, c, r) => { for (let x = a; x <= b; x += T.s) T.ring(x, 0, 0, R, c, r, 'x'); T.ring(a, 0, 0, R, c, 1.05, 'x'); T.ring(b, 0, 0, R, c, 1.05, 'x'); };
    tube(-52, -24, 8, BLUE, .7); tube(-24, 10, 11, NAVY, .7); tube(10, 46, 14, BLUE, .7); tube(42, 50, 16.5, AMBER, 1); tube(-56, -52, 10, AMBER, 1); T.disc(50, 0, 0, 13, RED, .6, 'x', T.s * 1.4);
    const a = .42, c = Math.cos(a), d = Math.sin(a); for (let i = from; i < T.out.length; i++) { const q = T.out[i], x = q[0], y = q[1]; q[0] = x * c - y * d; q[1] = x * d + y * c + 14; }
    for (let i = 0; i < 3; i++) { const e = i * TAU / 3 + .5; for (const w of [-.9, .9]) T.line([w, 2, 0], [Math.cos(e) * 27 + w, -48, Math.sin(e) * 27], NAVY, 1); } T.ring(0, -22, 0, 13, NAVY, .7); T.ring(0, 2, 0, 5, RED, 1);
  },
  trolley(T) {
    const top = [[-28, 20, -19], [42, 26, -19], [42, 26, 19], [-28, 20, 19]], low = [[-18, -14, -14], [34, -14, -14], [34, -14, 14], [-18, -14, 14]], at = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
    T.path(top, NAVY, 1.1, true); T.path(low, NAVY, 1, true);
    for (let i = 0; i < 4; i++) { const a = top[i], b = top[(i + 1) % 4], c = low[i], d = low[(i + 1) % 4], n = i % 2 ? 6 : 10; for (let k = 0; k <= n; k++) T.line(at(a, b, k / n), at(c, d, k / n), BLUE, .6); for (const k of [.33, .66]) T.line(at(a, c, k), at(b, d, k), BLUE, .7); }
    for (const z of [-19, 19]) T.path([[-28, 20, z], [-42, 34, z]], NAVY, 1.1); T.line([-42, 34, -19], [-42, 34, 19], RED, 1.3); for (const z of [-14, 14]) T.path([[-18, -14, z], [-24, -32, z], [36, -32, z]], NAVY, 1);
    for (const x of [-20, 32]) for (const z of [-14, 14]) for (const w of [-1.2, 1.2]) { T.ring(x, -40, z + w, 6, NAVY, 1, 'z', T.s * .8); T.ring(x, -40, z + w, 2, RED, 1, 'z', T.s * .8); }
    T.box(-4, 6, 2, 18, 38, 15, AMBER, .7); T.box(22, 2, -3, 16, 28, 17, RED, .7);
  },
  /* several companies around one centre */
  group(T) {
    const B = [[-34, -12, 18, 44, 18, BLUE], [-14, 24, 17, 34, 17, NAVY], [0, -6, 20, 82, 20, RED], [31, -14, 18, 58, 18, NAVY], [22, 24, 17, 40, 17, AMBER]];
    B.forEach(([x, z, w, h, d, c]) => T.box(x, -46 + h / 2, z, w, h, d, c, .72)); const g = T.s * 1.15; T.ring(0, -46, 2, 50, NAVY, .9, 'y', g); T.ring(0, -46, 2, 47, BLUE, .6, 'y', g);
    B.forEach(([x, z, , h], i) => { if (i === 2) return; const a = [x, h - 46, z], b = [0, 36, -6]; let q; for (let u = 0; u <= 1.001; u += .1) { const o = a.map((v, k) => mix(v, b[k], u) + (k === 1 ? Math.sin(u * Math.PI) * 9 : 0)); if (q) T.line(q, o, RED, .8); q = o; } });
  },
  /* scales: capital against the bad case */
  scales(T, { have = 99, lose = 82, names } = {}) {
    const tilt = clamp((have - lose) / 26, -.34, .34), end = q => [q * 42 * Math.cos(tilt), 34 - q * 42 * Math.sin(tilt) * -1, 0];
    T.turned(0, 0, 0, [[17, -48], [17, -44], [3, -41], [2.2, 34]], NAVY); T.disc(0, -48, 0, 17, NAVY, .6); T.ring(0, 34, 0, 4.5, RED, 1, 'z');
    T.line(end(-1), end(1), NAVY, 1, T.s * .8); T.line(end(-1).map((v, i) => v + (i === 1 ? 2.2 : 0)), end(1).map((v, i) => v + (i === 1 ? 2.2 : 0)), NAVY, 1, T.s * .8);
    const pan = (q, v, c) => { const [x, y] = end(q), b = y - 46; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5; T.line([x, y, 0], [x + Math.cos(a) * 19, b, Math.sin(a) * 19], PALE, .7); } T.turned(x, b, 0, [[19, 0], [15, -6], [7, -9], [1, -10]], NAVY, h => h > -.5 ? 1 : .55); const R = 4.2 + v * .085; for (let i = 0; i <= Math.PI * R / T.s; i++) { const p = i * T.s / R; T.ring(x, b - 7 + R - Math.cos(p) * R, 0, Math.sin(p) * R || .5, c, .9); } return [x, b - 16]; };
    const L = pan(-1, have, AMBER), R = pan(1, lose, lose > have ? RED : BLUE);
    return names && [[names[0], L[0], L[1] - 3, 0, 'c'], [names[1], R[0], R[1] - 3, 0, 'c']];
  },
  /* the company: seven cells that hold each other up */
  comb(T, { names } = {}) {
    const R = 19.5, w = R * Math.sqrt(3) + 1.8, words = []; [[0, 0, 26, RED], ...[[-1, 20, NAVY], [0, 14, BLUE], [1, 20, NAVY], [2, 14, BLUE], [3, 20, NAVY], [4, 14, BLUE]].map(([k, h, c]) => [Math.cos(k * TAU / 6 + TAU / 12) * w, Math.sin(k * TAU / 6 + TAU / 12) * w, h, c])].forEach(([x, z, h, c], i) => { T.prism(x, -14, z, R, h, c, .5); words.push([names?.[i], x, -14 + h, z, 'c']); });
    return names && words.filter(q => q[0]);
  },
  /* the logo: a pencil whose body is three bars */
  pencil(T) {
    [[-17, 28, NAVY], [0, 43, RED], [17, 60, AMBER]].forEach(([x, h, c]) => T.prism(x, -16, 0, 9, h, c, .55, Math.PI / 6));
    T.turned(0, 0, 0, [[26, -18], [8, -40]], BLUE, .8); T.turned(0, 0, 0, [[8, -40], [.6, -50]], NAVY, 1, T.s * .8);
  },
  /* the Hexagon mark: the bars inside a hexagon */
  hexagon(T) {
    const p = r => Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + TAU / 12) * r, Math.sin(i * TAU / 6 + TAU / 12) * r]);
    for (const [r, z] of [[48, 13], [48, -13], [43, 13], [43, -13]]) T.path(p(r).map(q => [...q, z]), NAVY, 1, true); p(48).forEach(([x, y]) => T.line([x, y, -13], [x, y, 13], NAVY));
    const P = p(48); P.forEach((a, i) => { const b = P[(i + 1) % 6]; for (let k = 1; k < 12; k++) for (const z of [-6.5, 0, 6.5]) T.dot(mix(a[0], b[0], k / 12), mix(a[1], b[1], k / 12), z, BLUE, .6); });
    [[-15, 24, BLUE], [0, 38, RED], [15, 50, AMBER]].forEach(([x, h, c]) => T.box(x, -25 + h / 2, 0, 10, h, 10, c));
  },
  umbrella(T) {
    const n = 8; for (let p = .1; p <= 1.32; p += T.s / 47) { const R = Math.sin(p) * 47, m = Math.max(8, Math.round(TAU * R / T.s)); for (let i = 0; i < m; i++) { const a = i / m * TAU, seg = a / TAU * n, rib = Math.abs(seg - Math.round(seg)) < .07, scallop = p > 1.16 ? Math.sin((seg % 1) * Math.PI) * 4 : 0; T.dot(Math.cos(a) * R, 2 + Math.cos(p) * 40 + scallop, Math.sin(a) * R, rib ? NAVY : Math.floor(seg) % 2 ? RED : BLUE, rib ? 1.1 : .66); } }
    T.turned(0, 0, 0, [[1.3, -36], [1.3, 46]], NAVY, .9); const hook = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; hook.push([7 + Math.cos(a) * 7, -36 + Math.sin(a) * 8, 0]); } T.path(hook, RED, 1.2);
  },
  /* the range of products */
  products(T, { names } = {}) {
    T.turned(0, 0, 4, [[1, -46], [13, -46], [13, 4], [11, 13], [5, 22], [4.6, 36], [6, 36], [6, 42], [1, 42]], h => h > 35 ? NAVY : h > -30 && h < -8 ? RED : BLUE, h => h > -30 && h < -8 || h > 35 ? 1 : .72);
    T.turned(-33, 0, 0, [[1, -46], [13.5, -46], [14.5, -43], [14.5, -8], [12.5, -5], [1, -5]], h => h > -36 && h < -16 ? AMBER : NAVY, h => h > -36 && h < -16 ? 1 : .72);
    T.box(33, -20, 0, 27, 52, 18, NAVY, .5); T.box(33, -18, 0, 27.4, 15, 18.4, RED, .7);
    return names && [[names[0], -33, 5, 0, 'c'], [names[1], 0, 51, 0, 'c'], [names[2], 33, 14, 0, 'c']];
  },
  screen(T) {
    T.box(0, 10, 0, 100, 64, 7, NAVY, 0); T.box(0, 10, 0, 94, 58, 7, BLUE, 0); [[-29, 23, 28, 24, RED], [17, 23, 52, 24, BLUE], [-17, -5, 52, 22, NAVY], [29, -5, 28, 22, AMBER]].forEach(([x, y, w, h, c]) => T.box(x, y, 8, w, h, 6, c, .6));
    T.box(0, -31, -2, 12, 18, 5, NAVY, .5); T.turned(0, 0, 0, [[22, -42], [22, -39], [1, -39]], NAVY, .8);
  },
  /* a barrel with the margin inside */
  barrel(T, { level = .7, text } = {}) {
    T.turned(0, 0, 0, [[27, -46], [28.5, -30], [28.5, 30], [27, 46]], NAVY, .52, T.s * 1.3); for (const y of [-46, -16, 16, 46]) for (const d of [-1, 1]) T.ring(0, y + d, 0, 29.6, NAVY, 1); T.ring(0, 46, 0, 24, NAVY, .7); T.ring(12, 46, 8, 4, RED, 1);
    const g = T.s * 1.7, top = -45 + 90 * level; for (let y = -45; y < top - g * .5; y += g) for (const R of [22, 13]) T.ring(0, y, 0, R, AMBER, .62, 'y', g); if (level > .01) T.disc(0, top, 0, 25, AMBER, .95, 'y', T.s * 1.1);
    return text && [[text, 30, top, 0, 'r']];
  },
  envelope(T) { T.box(0, 0, 0, 96, 62, 8, NAVY, .5); for (const z of [4.4]) { for (const d of [0, 1.8]) T.path([[-47, 30 - d, z], [0, -8 - d, z], [47, 30 - d, z]], NAVY, 1); T.path([[-47, -30, z], [-12, 0, z]], BLUE, .7); T.path([[47, -30, z], [12, 0, z]], BLUE, .7); } T.disc(0, -7, 7, 10, RED, 1, 'z'); },
};

/* as many dots as the field has: the space between them is searched */
function build(name, data, N) {
  let lo = 1.25, hi = 9, words, move; const lay = s => { const T = pen(s); words = OBJECTS[name](T, data); move = T.move; return T.out; };
  for (let k = 0; k < 13; k++) { const m = (lo + hi) / 2; lay(m).length > N ? lo = m : hi = m; }
  const p = lay(hi), r = seeded(7), n = p.length; while (p.length < N) p.push(p[Math.floor(r() * n)]);
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return { p, s: hi, words: words || [], move, pitch: name === 'comb' ? .86 : .26 };
}

/* ---------- drawing ---------- */
function brush(canvas, N) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) { const g = canvas.getContext('2d'); return (V, n, W, H, d) => { canvas.width = W * d; canvas.height = H * d; g.scale(d, d); for (let i = 0; i < n; i++) { const o = i * 7; g.globalAlpha = V[o + 6]; g.fillStyle = `rgb(${V[o + 3] * 255 | 0},${V[o + 4] * 255 | 0},${V[o + 5] * 255 | 0})`; g.beginPath(); g.arc(V[o], V[o + 1], V[o + 2], 0, 7); g.fill(); } }; }
  let on; const setup = () => {
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; }, P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec4 c;uniform vec3 v;varying vec4 k;varying float r;void main(){gl_Position=vec4(p.x/v.x*2.-1.,1.-p.y/v.y*2.,0.,1.);r=p.z*v.z;gl_PointSize=r*2.+2.;k=c;}'));
    gl.attachShader(P, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 k;varying float r;void main(){float d=length(gl_PointCoord-.5)*(r*2.+2.);float a=k.a*clamp(r+.5-d,0.,1.);if(a<.01)discard;gl_FragColor=vec4(k.rgb*a,a);}'));
    gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, N * 28, gl.DYNAMIC_DRAW);
    const a = gl.getAttribLocation(P, 'p'), c = gl.getAttribLocation(P, 'c'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(c); gl.vertexAttribPointer(c, 4, gl.FLOAT, false, 28, 12);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); on = gl.getUniformLocation(P, 'v');
  };
  setup(); canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', setup);
  return (V, n, W, H, d) => { const w = Math.round(W * d), h = Math.round(H * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(on, W, H, d); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V); gl.drawArrays(gl.POINTS, 0, n); };
}

/* scenes: [[name, data], ...]. where() says which two are on and how far between them. place(W, H) gives the middle and the size */
function field(canvas, { scenes, where, place, stream, words: text, N = innerWidth < 700 ? 2600 : 4200 }) {
  const ready = [], made = k => ready[k] ||= build(...scenes[k], N), M = Math.round(N * .2), ALL = N + M, draw = brush(canvas, ALL), rnd = seeded(5), V = new Float32Array(ALL * 7), D = new Float32Array(N), order = Array.from({ length: N }, (_, i) => i);
  const words = canvas.parentNode.insertBefore(Object.assign(document.createElement('div'), { className: 'words' }), canvas.nextSibling); words.setAttribute('aria-hidden', 'true');
  const dots = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, r: 1, c: [0, 0, 0], late: rnd(), bend: rnd() - .5, kx: 0, ky: 0 }));
  let W = 0, H = 0, spot, seen = false, raf = 0, last = 0, pointer = null, turn = [0, 0], labels = [], shown = -1, fresh = true;
  const paint = () => document.documentElement.dataset.theme === 'dark' ? DARK : LIGHT;
  const measure = () => { W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; spot = place(W, H); if (fresh) { fresh = false; const [i, j, f] = where(0), P = made(f > .5 ? j : i).p, pal = paint(), start = calm.matches ? 1 : 0; dots.forEach((o, k) => { const p = P[k], a = o.late * TAU, R = 90 + rnd() * 90; o.x = start ? p[0] : Math.cos(a) * R; o.y = start ? p[1] : Math.sin(a) * R; o.z = start ? p[2] : (rnd() - .5) * 160; o.r = p[4]; o.c = [...pal[p[3]]]; }); } wake(); };
  const speak = k => { shown = k; words.replaceChildren(); labels = made(k).words.map(([t, x, y, z, side], n) => { const el = words.appendChild(document.createElement('span')); el.className = side; el.textContent = t; el.style.setProperty('--n', n); return [el, x, y, z, el.offsetWidth]; }); };
  const put = (go, p, t) => { const q = go(p, t); q[3] = p[3]; q[4] = p[4]; return q; };
  /* the stream: rows of dots that run through the page from side to side, behind the object */
  const thread = Array.from({ length: M }, (_, i) => ({ u: i / M, row: i % 4, q: rnd(), c: rnd(), k: 1 }));
  function flow(t, pal) {
    const run = (stream?.() || 0) * .16 + (calm.matches ? 0 : t * .000012), base = spot.base ?? spot.y + spot.s * 52;
    thread.forEach((o, i) => { const x = (o.u + run) % 1, X = x * (W + 40) - 20, w = Math.sin(x * 7 + run * 9) * 9 + Math.sin(x * 15 - run * 22 + o.row) * 4, v = (N + i) * 7, k = o.c > .94 ? RED : o.c > .86 ? AMBER : o.c > .4 ? BLUE : NAVY, c = pal[k]; V[v] = X; V[v + 1] = base + w + (o.row - 1.5) * (7 + Math.sin(x * 5 + run * 12) * 4); V[v + 2] = k === RED || k === AMBER ? 2.1 : 1.5; V[v + 3] = c[0]; V[v + 4] = c[1]; V[v + 5] = c[2]; const b = text?.(), hid = b && X > b[0] && X < b[2] && V[v + 1] > b[1] && V[v + 1] < b[3]; o.k += ((hid ? 0 : 1) - o.k) * (calm.matches ? 1 : .12); V[v + 6] = (.34 + .4 * o.q) * o.k; }); /* it fades where words stand */
  }
  function frame(t) {
    raf = 0; if (!W) return; const dt = Math.min(50, t - last || 16); last = t; let [i, j, f] = where(t); const quiet = calm.matches; if (quiet) f = Math.round(f);
    const A = made(i).p, B = made(j).p, goA = !quiet && made(i).move, goB = !quiet && made(j).move, pal = paint(), follow = quiet ? 1 : 1 - Math.pow(.0009, dt / 1000), decay = Math.pow(.02, dt / 1000);
    const want = pointer && !quiet ? [clamp((pointer.x - spot.x) / W * 1.6, -.6, .6), clamp((pointer.y - spot.y) / H, -.4, .4)] : [0, 0]; turn = turn.map((v, k) => v + (want[k] - v) * .06);
    const yaw = -.42 + (quiet ? 0 : Math.sin(t * .00042) * .3) + turn[0], pitch = mix(made(i).pitch, made(j).pitch, ease(f)) + turn[1] * .7, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), S = spot.s, base = mix(made(i).s, made(j).s, f) * S * .37, reach = S * 17;
    const project = (x, y, z) => { const X = x * cy + z * sy, Z = z * cy - x * sy, Y = y * cp - Z * sp, q = Z * cp + y * sp, k = 330 / (330 - q); return [spot.x + X * k * S, spot.y - Y * k * S, q, k]; };
    for (let k = 0; k < N; k++) {
      const o = dots[k], p = A[k], w = B[k], a = goA ? put(goA, p, t) : p, b = i === j ? a : goB ? put(goB, w, t) : w, u = i === j ? 0 : ease(clamp(f * 1.6 - o.late * .6)), arc = Math.sin(u * Math.PI) * o.bend * 90;
      o.x += (mix(a[0], b[0], u) + arc * .5 - o.x) * follow; o.y += (mix(a[1], b[1], u) + arc - o.y) * follow; o.z += (mix(a[2], b[2], u) + arc * .8 - o.z) * follow; o.r += (mix(a[4], b[4], u) - o.r) * follow;
      const c = pal[(u > .5 ? b : a)[3]]; for (let q = 0; q < 3; q++) o.c[q] += (c[q] - o.c[q]) * follow;
      let [x, y, z, m] = project(o.x, o.y, o.z);
      if (pointer && !quiet) { const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy) || 1; if (d < reach) { const q = (1 - d / reach) ** 2 * reach * .4; x += dx / d * q; y += dy / d * q; } }
      if (Math.abs(o.kx) + Math.abs(o.ky) > .3) { x += o.kx; y += o.ky; o.kx *= decay; o.ky *= decay; }
      o.X = x; o.Y = y; o.R = Math.max(.55, base * o.r * m); D[k] = z;
    }
    order.sort((a, b) => D[a] - D[b]);
    for (let n = 0; n < N; n++) { const k = order[n], o = dots[k], v = n * 7; V[v] = o.X; V[v + 1] = o.Y; V[v + 2] = o.R; V[v + 3] = o.c[0]; V[v + 4] = o.c[1]; V[v + 5] = o.c[2]; V[v + 6] = clamp(.62 + D[k] / 75, .2, 1); }
    flow(t, pal); draw(V, ALL, W, H, Math.min(devicePixelRatio || 1, 2));
    const at = f > .5 ? j : i, still = f <= .02 || f >= .98; if (at !== shown) speak(at); words.classList.toggle('on', still);
    if (still) labels.forEach(([el, x, y, z, w]) => { const [X, Y] = project(x, y, z), side = el.className, gap = side === 'c' ? -w / 2 : 38; el.style.transform = `translate(${clamp(X + gap, 8, W - w - 8)}px,${Y}px) translateY(-50%)`; });
    if (seen && !quiet) wake();
  }
  function wake() { if (!raf && W) raf = requestAnimationFrame(frame); }
  const box = canvas.parentNode, spotOf = e => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.x, y: e.clientY - b.y }; };
  box.addEventListener('pointermove', e => { pointer = spotOf(e); wake(); }, { passive: true });
  for (const n of ['pointerleave', 'pointercancel']) box.addEventListener(n, () => { pointer = null; wake(); });
  box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') pointer = null; });
  canvas.addEventListener('click', e => { if (calm.matches) return; const p = spotOf(e), R = spot.s * 60; dots.forEach(o => { const dx = o.X - p.x, dy = o.Y - p.y, d = Math.hypot(dx, dy) || 1; if (d < R) { const q = (1 - d / R) * R * (.4 + o.late); o.kx = dx / d * q; o.ky = dy / d * q; } }); wake(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(canvas);
  new ResizeObserver(measure).observe(canvas); new MutationObserver(wake).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  /* the next objects are prepared while nothing else happens */
  const later = window.requestIdleCallback || (f => setTimeout(f, 120)); let next = 0; const prepare = () => { if (next < scenes.length) { made(next++); later(prepare); } }; later(prepare);
  return { wake };
}

return { field, OBJECTS };
})();
