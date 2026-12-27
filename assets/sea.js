/* The animals beside the living cell: octopus, squid, shark, jellyfish and orca. Objects of hexagon-cell.html, made with
   the tools of dots.js */
{
const { OBJECTS, FLOORS, SIGNS, around, seeded, mix, ball, along, travel, colours: { NAVY, BLUE, PALE, RED, AMBER } } = Dots, TAU = Math.PI * 2, { sin, cos, max, min, hypot, exp, abs, round, floor } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, chance = seeded(3), RANDOM = Array.from({ length: 997 }, chance), any = n => RANDOM[abs(floor(n)) % 997];

/* ---------- tools ---------- */
/* a place in the picture: an animal is drawn 100 long around the middle, then turned, scaled and set down */
const set = (x, y, z = 0, S = 1, tip = 0, turn = 0) => { const c = cos(tip), d = sin(tip), e = cos(turn), f = sin(turn), go = (a, b, w) => { const X = a * c - b * d, Y = a * d + b * c; return [x + (X * e + w * f) * S, y + Y * S, z + (w * e - X * f) * S]; }; go.S = S; return go; };
const HERE = set(0, 0);
function rig(T) {
  const F = []; T.move = (q, t) => q[5] ? F[q[5] - 1](q, t) : [q[0], q[1], q[2]];
  const R = {
    /* what draw() lays down follows go(x, y, z, t, dot), which may name a fourth value, a colour */
    live(draw, go) { const from = T.out.length; draw(); F.push((q, t) => go(q[7], q[8], q[9], t, q)); for (let i = from; i < T.out.length; i++) { const q = T.out[i]; q[7] = q[0]; q[8] = q[1]; q[9] = q[2]; q[5] = F.length; const p = go(q[0], q[1], q[2], 0, q); for (let k = 0; k < 3; k++) q[k] = p[k]; } },
    /* a soft tube around a line that moves: way(u, t) is its middle, wide(u) its half width. ink may change with time */
    tube(way, wide, c, { r = .8, gap = T.s, ink, thin = 1 } = {}) {
      let L = 0; for (let i = 0, a = way(0, 0); i < 24; i++) { const b = way((i + 1) / 24, 0); L += hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); a = b; }
      const n = max(3, round(L / gap / thin)), rings = Array.from({ length: n + 1 }, (_, i) => ({ u: i / n, R: wide(i / n), t: -1 }));
      const frame = (g, t) => { if (g.t === t) return g; const a = way(max(0, g.u - .01), t), b = way(min(1, g.u + .01), t), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d) || 1, [x, y, z] = d.map(v => v / l), k = hypot(x, y); g.m = way(g.u, t); g.a = k > .12 ? [y / k, -x / k, 0] : [1, 0, 0]; g.b = [y * g.a[2] - z * g.a[1], z * g.a[0] - x * g.a[2], x * g.a[1] - y * g.a[0]]; g.t = t; return g; };
      const go = (q, t) => { const g = frame(rings[q[7]], t), p = [0, 1, 2].map(k => g.m[k] + (g.a[k] * q[8] + g.b[k] * q[9]) * g.R); if (ink) p[3] = ink(g.u, t, q); return p; }; F.push(go);
      rings.forEach((g, i) => { const m = max(1, round(TAU * g.R / gap)); for (let k = 0; k < m; k++) { const a = (k + i % 2 / 2) / m * TAU, q = [0, 0, 0, typeof c === 'function' ? c(g.u, a) : c, typeof r === 'function' ? r(g.u) : r, F.length, T.part, i, m > 1 ? cos(a) : 0, m > 1 ? sin(a) : 0], p = go(q, 0); for (let k = 0; k < 3; k++) q[k] = p[k]; T.out.push(q); } });
    },
  }; return R;
}
/* a body along x: rings through [x, half height, half depth, middle] */
function body(T, ps, c, r = .75, gap = T.s) {
  for (let i = 1, left = 0; i < ps.length; i++) { const [a, b] = [ps[i - 1], ps[i]], L = hypot(b[0] - a[0], b[1] - a[1]); for (; left <= L; left += gap) { const u = ease(left / L) * .35 + left / L * .65, [x, h, d, m = 0] = [0, 1, 2, 3].map(k => mix(a[k] ?? 0, b[k] ?? 0, k ? u : left / L)), n = max(1, round(TAU * (h + d) / 2 / gap)); for (let k = 0; k < n; k++) { const w = (k + .5) / n * TAU, col = typeof c === 'function' ? c(x, sin(w), w) : c; if (col >= 0) T.dot(x, m + sin(w) * h, cos(w) * d, col, r); } } left -= L; }
}
/* a fin: a strong edge and a faint sheet between four corners */
function fin(T, [a, b, c, d = c], col, r = .55, gap = T.s) {
  const line = (p, q) => { const n = max(1, round(hypot(q[0] - p[0], q[1] - p[1], (q[2] || 0) - (p[2] || 0)) / gap)); for (let i = 0; i <= n; i++) T.dot(mix(p[0], q[0], i / n), mix(p[1], q[1], i / n), mix(p[2] || 0, q[2] || 0, i / n), col, 1); }; line(a, b); line(b, c); if (d !== c) line(c, d); line(d, a);
  const n = max(2, round(max(hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)), hypot(c[0] - d[0], c[1] - d[1])) / gap / 1.3)), m = max(2, round(hypot(d[0] - a[0], d[1] - a[1], (d[2] || 0) - (a[2] || 0)) / gap / 1.3)); for (let i = 1; i < n; i++) for (let k = 1; k < m; k++) T.dot(...[0, 1, 2].map(w => mix(mix(a[w] || 0, b[w] || 0, i / n), mix(d[w] || 0, c[w] || 0, i / n), k / m)), col, r);
}
const egg = (T, x, y, z, a, b, d, c, r = .7, gap = T.s, keep) => { const n = max(5, round(4 * Math.PI * ((a * b + b * d + a * d) / 3) / (gap * gap))); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), w = i * 2.39996, e = [cos(w) * q, v, sin(w) * q]; if (!keep || keep(...e)) T.dot(x + e[0] * a, y + e[1] * b, z + e[2] * d, typeof c === 'function' ? c(...e) : c, r); } };
const curve = (T, f, n, c, r = 1) => { for (let i = 0; i <= n; i++) T.dot(...f(i / n), c, r); };
/* a user, to show how large an animal is */
function person(T, x, y, h, c = NAVY) { const k = h / 17, g = min(T.s * .8, h / 9); egg(T, x, y + 15.4 * k, 0, 1.5 * k, 1.6 * k, 1.5 * k, c, 1, g); for (const q of [-1, 1]) { T.line([x + q * 2 * k, y + 13 * k, 0], [x + q * 1.4 * k, y + 7 * k, 0], c, 1, g); T.line([x + q * 1.4 * k, y + 7 * k, 0], [x + q * 1.6 * k, y, 0], c, 1, g); T.line([x + q * 2.2 * k, y + 13 * k, 0], [x + q * 3.4 * k, y + 7.5 * k, 0], c, .9, g); } T.line([x - 2 * k, y + 13 * k, 0], [x + 2 * k, y + 13 * k, 0], c, 1, g); }
/* a fish, its nose at the right */
function fish(T, c = BLUE, gap = T.s, belly = c) { body(T, [[50, 1, 1], [36, 11, 6], [14, 17, 9], [-14, 12, 6], [-36, 4, 2]], (x, s) => s < -.2 ? belly : c, .8, gap); fin(T, [[-34, 2], [-52, 15], [-46, 0]], c, .6, gap); fin(T, [[-34, -2], [-52, -15], [-46, 0]], c, .6, gap); fin(T, [[14, 16], [-4, 27], [-14, 12]], c, .6, gap); for (const q of [-1, 1]) egg(T, 34, 4, q * 5, 2.6, 2.6, 1.5, NAVY, 1.1, gap * .8); }
const FLAP = (at, k = .11, speed = .004) => (x, y, z, t) => at(x, y, z + sin(t * speed + x * .06) * max(0, 30 - x) ** 1.35 * k, t);
const seal = (T, c, gap = T.s) => { body(T, [[48, 1, 1, 6], [40, 7, 6, 6], [26, 9, 8, 3], [2, 14, 13], [-24, 8, 8, -2], [-42, 2.5, 3, -3]], c, .8, gap); for (const q of [-1, 1]) { fin(T, [[-40, -3, q], [-56, 1, q * 9], [-52, -5, q * 3]], c, .6, gap); fin(T, [[14, -9, q * 9], [0, -21, q * 17], [4, -10, q * 10]], c, .6, gap); } };
/* a stroke that shoots out, holds and comes back, once in every turn */
const strike = (t, time = 5200, off = 0) => { const w = ((t + off) / time) % 1; return w < .35 ? 0 : w < .42 ? ease((w - .35) / .07) : w < .55 ? 1 : 1 - ease((w - .55) / .38); };

/* ---------- the octopus ---------- */
const ARM = u => 5.4 * (1 - u) ** .85 + .75;
/* arms in a circle, each with a wave of its own */
const reach = (i, u, t, long = 1, low = 1) => { const v = clamp((u - .6) / .4), a = (i + .5) / 8 * TAU + sin(t * .0008 + i * 1.7 - u * 3) * .2 * u + v * v * (i % 2 ? .32 : -.32), R = 7 + 41 * u ** .85 * long; return [cos(a) * R, -2 - 27 * low * sin(u * 2.5) + sin(t * .0012 + i * .9 - u * 4) * 4 * u + v * v * 6, sin(a) * R]; };
function octopus(T, G, at, { arms = 1, head = 1, eye = head, c = RED, cup = AMBER, r = .72, gap = T.s, long = 1, low = 1, ink, shape, nerve } = {}) {
  const own = gap / at.S, tint = ink && ((x, y, z, t) => ink(x, y, z, t)), stand = (x, y, z, t) => { const [a, b, d] = shape ? shape(x, y, z, t) : [x, y, z], k = 1 + sin(t * .0016) * .025 * (y > 14), p = at(a * k, b, d * k); if (tint) p[3] = tint(x, y, z, t); return p; };
  T.part = head; G.live(() => { egg(T, 0, 29, -5, 16, 21, 15, c, r, own, (x, y) => y > -.72); egg(T, 0, 9, 1, 11, 9, 10, c, r, own, (x, y) => y < .55 && y > -.75); }, stand);
  T.part = eye; G.live(() => { for (const q of [-1, 1]) { egg(T, q * 9, 15, 7.5, 3.4, 3.2, 3.2, cup, 1, own * .85); T.line([q * 9 - 2, 15, 11], [q * 9 + 2, 15, 11], NAVY, 1.2, own * .7); } }, (x, y, z, t) => { const [a, b, d] = shape ? shape(x, y, z, t) : [x, y, z]; return at(a, b, d); });
  for (let i = 0; i < 8; i++) { T.part = arms; const way = (u, t) => { const p = reach(i, u, t, long, low); return at(...(shape ? shape(...p, t) : p)); }; G.tube(way, u => ARM(u) * at.S, (u, a) => sin(a * 2 + u * 9) > .86 && u < .9 ? cup : c, { r, gap, ink: ink && ((u, t, q) => ink(...reach(i, u, t), t, q)) }); if (nerve) nerve(i, way); }
}
/* the same animal on its way: the body in front, eight arms behind. squeeze(x) is how thin it is at x */
function swimmer(T, G, go, { gap = T.s, own = gap, c = RED, bodyPart = 1, beak } = {}) {
  T.part = bodyPart; G.live(() => { body(T, [[36, .5, .5], [32, 7, 6], [22, 12, 10], [9, 9, 8], [2, 7.5, 7], [-5, 7, 7]], c, .75, own); for (const q of [-1, 1]) egg(T, 3, q * 7, 4, 3, 3, 3, AMBER, 1, own * .85); }, go);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; G.tube((u, t) => go(-4 - 46 * u, cos(a) * (5 + sin(u * 3) * 6) + sin(t * .003 - u * 5 + i) * 3 * u, sin(a) * (5 + sin(u * 3) * 6) + cos(t * .0026 - u * 5 + i * 2) * 3 * u, t), u => (3.6 * (1 - u) ** .8 + .6) * (go.S || 1), (u, b) => sin(b * 2 + u * 9) > .86 ? AMBER : c, { r: .75, gap }); }
  if (beak) { T.part = beak; G.live(() => egg(T, -3, 0, 0, 3.4, 3.4, 3.4, NAVY, 1.25, own * .75), go.hard || go); }
}

/* ---------- the squid: fins at the left, arms at the right ---------- */
const NORMAL = [[-52, .5, .5], [-44, 4, 4], [-28, 7.6, 7], [-8, 9.4, 8.6], [8, 9, 8.4]], GIANT = [[-52, .5, .5], [-46, 5, 5], [-32, 13, 11], [-10, 17, 15], [8, 14, 12]];
function squid(T, G, at, { parts: P, giant, gap = T.s, long = t => 0, tip, clear } = {}) {
  const own = gap / at.S, wide = giant ? 1.35 : 1, wave = (x, y, z, t) => at(x, y + sin(t * .0028 + x * .11) * abs(y) * .1 * (x < 0), z + sin(t * .003 + x * .14) * max(0, abs(y) - 7) * .3);
  T.part = P.body; G.live(() => { if (clear) { for (let k = 0; k < 9; k++) { const w = k / 9 * TAU; curve(T, u => { const q = u * 4, i = min(3, floor(q)), [a, b] = [GIANT[i], GIANT[i + 1]], f = q - i; return [mix(a[0], b[0], f), sin(w) * mix(a[1], b[1], f), cos(w) * mix(a[2], b[2], f)]; }, round(64 / own), BLUE, .55); } for (const x of [-40, -24, -8, 8]) { const R = x < -36 ? 9 : x < -20 ? 14.8 : x < 0 ? 16.8 : 14; const n = round(TAU * R / own); for (let i = 0; i < n; i++) T.dot(x, sin(i / n * TAU) * R, cos(i / n * TAU) * R * .87, BLUE, .8); } egg(T, -12, 0, 0, 15, 4, 4, AMBER, 1, own); } else body(T, giant ? GIANT : NORMAL, (x, s, w) => sin(x * .55) * cos(w * 3) > .72 ? AMBER : giant ? RED : BLUE, .72, own); egg(T, 14, 0, 0, 7 * wide, 6.6 * wide, 6.6 * wide, clear ? BLUE : giant ? RED : BLUE, .7, own, x => abs(x) < .8); }, (x, y, z, t) => { const k = 1 + sin(t * .0022) * .05 * (x < 8); return at(x, y * k, z * k); });
  T.part = P.fins; G.live(() => { for (const q of [-1, 1]) giant ? fin(T, [[-52, q * 1], [-46, q * 25], [-24, q * 27], [-14, q * 14]], NAVY, .55, own) : fin(T, [[-51, q * .5], [-30, q * 23], [-8, q * 9]], NAVY, .55, own); }, wave);
  T.part = P.eyes; G.live(() => { const R = giant ? 7.2 : 3.3; for (const q of [-1, 1]) { egg(T, 14, q * 6.8 * wide, 3.5, R, R, R, giant ? AMBER : NAVY, 1, own * .85); egg(T, 14, q * 6.8 * wide, 3.5 + R * .75, R * .5, R * .5, R * .5, NAVY, 1.15, own * .7); } }, at);
  T.part = P.arms; for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; G.tube((u, t) => { const o = 5 + sin(u * 2.4) * 6 * wide * (1 + strike(t, 5200, -90) * .5); return at(19 + 25 * u, cos(a) * o + sin(t * .0021 + i * 2 - u * 3) * 2.5 * u, sin(a) * o + cos(t * .0018 + i - u * 3) * 2 * u); }, u => (2.5 * wide * (1 - u) + .5) * at.S, giant ? RED : BLUE, { r: .72, gap }); }
  /* two long tentacles with a club at the end; those of the colossal squid carry hooks */
  T.part = P.tentacles; for (const q of [-1, 1]) { const way = (u, t) => { const far = tip ? tip(t) : [48 + 24 * long(t), 0, 0], v = 1 - long(t); return at(mix(19, far[0], u), mix(q * 2, far[1] + q * 4.5, u) + sin(u * 6 + t * .003) * 3.2 * v * sin(u * Math.PI), mix(0, far[2] || 0, u) + cos(u * 5 + t * .002 + q) * 2.5 * v * sin(u * Math.PI)); }; G.tube(way, u => (u > .84 ? 2.1 * wide * sin((u - .84) / .16 * 2.6 + .4) + .5 : 1) * at.S, RED, { r: 1, gap }); if (P.hooks) { T.part = P.hooks; for (let k = 0; k < 6; k++) for (const e of [-1, 1]) { const u = .84 + k * .03; G.live(() => { for (let n = 0; n < 5; n++) T.dot(n, e, k, NAVY, 1.15); }, (n, s, _, t) => { const p = way(u, t), b = n / 4 * 2.2; return [p[0] + sin(b) * 2.6 * at.S, p[1] + s * (2.2 + n * 1.05) * at.S, p[2] + 1.5]; }); } T.part = P.tentacles; } }
}

/* ---------- shark and orca, their nose at the right ---------- */
function shark(T, at, G, { parts: P = {}, gap = T.s, k = .11, spots, open } = {}) {
  const own = gap / at.S, go = FLAP(at, k, .0034), p = n => { T.part = P[n] || P.all || 0; };
  p('skin'); G.live(() => { body(T, [[52, .6, .8, 1], [45, 5, 6, .5], [33, 9, 8.5], [16, 11.5, 10], [-2, 11, 9.5], [-20, 7.4, 6], [-36, 3.4, 2.6, .5], [-45, 2, 1.6, 1]], (x, s, w) => open && cos(w) > .45 && x < 20 && x > -16 ? -1 : spots && s > -.1 && sin(x * 1.1) * cos(w * 5) > .55 ? AMBER : s < -.35 ? PALE : spots ? BLUE : NAVY, .74, own); for (const q of [-1, 1]) { fin(T, [[24, -6, q * 8], [2, -16, q * 29], [10, -7, q * 9]], NAVY, .55, own); fin(T, [[-18, -6, q * 3], [-28, -11, q * 9], [-26, -4, q * 3]], NAVY, .5, own); } fin(T, [[10, 11], [-7, 27], [-6, 10]], NAVY, .6, own); fin(T, [[-26, 6], [-34, 10], [-33, 4]], NAVY, .5, own); }, go);
  p('eyes'); G.live(() => { for (const q of [-1, 1]) egg(T, 41, 3, q * 6.4, 1.7, 1.7, 1.2, AMBER, 1.2, own * .7); }, go);
  p('skin'); G.live(() => { for (const q of [-1, 1]) curve(T, u => [44 - u * 9, -4 - sin(u * 1.4) * 2, q * (3 + u * 4)], max(4, round(11 / own)), RED, 1); }, go);
  p('gills'); G.live(() => { for (const q of [-1, 1]) for (let i = 0; i < 5; i++) curve(T, u => [28 - i * 2.6 - sin(u * 3.1) * 1.2, -5 + u * 10, q * (9.6 - abs(u - .5) * 3)], max(3, round(10 / own)), RED, 1.15); }, go);
  p('tail'); G.live(() => { fin(T, [[-43, 3], [-63, 25], [-52, 2]], P.tail ? RED : NAVY, .65, own); fin(T, [[-43, -1], [-57, -15], [-51, 1]], P.tail ? RED : NAVY, .65, own); }, go);
  return go;
}
function orca(T, at, G, { parts: P = {}, gap = T.s, male, off = 0, k = .009 } = {}) {
  const own = gap / at.S, bend = (x, y, z, t) => at(x, y + sin((t + off) * .0026 + x * .045) * max(0, 24 - x) ** 1.6 * k * 1.3, z), p = n => { T.part = P[n] || P.all || 0; }, tall = male ? 41 : 27;
  p('skin'); G.live(() => { body(T, [[51, 1.5, 2], [46, 6.5, 6.5], [36, 10.5, 10], [20, 13.4, 12.6], [2, 13, 12], [-16, 9.4, 8.6], [-32, 4.8, 3.6], [-44, 2.2, 1.6]], (x, s, w) => s < -.62 + max(0, -x - 8) * .012 && x > -34 || (s < .1 && x < -8 && x > -26 && s < -.05 - (x + 26) * .02) ? -1 : ((x - 33) / 6) ** 2 + ((s - .42) / .24) ** 2 < 1 ? -1 : NAVY, .85, own); for (const q of [-1, 1]) fin(T, [[27, -8, q * 10], [22, -19, q * 21], [10, -20, q * 23], [15, -9, q * 11]], NAVY, .7, own); }, bend);
  p('white'); G.live(() => { body(T, [[49, 3, 3], [46, 6.4, 6.4], [36, 10.4, 10], [20, 13.2, 12.4], [2, 12.8, 11.8], [-16, 9.2, 8.4], [-32, 4.6, 3.4]], (x, s) => s < -.62 + max(0, -x - 8) * .012 || (s < .1 && x < -8 && x > -26 && s < -.05 - (x + 26) * .02) ? PALE : -1, 1.05, own * .95); for (const q of [-1, 1]) egg(T, 33, 4.6, q * 9.4, 5.6, 2.5, 1.4, P.white ? AMBER : PALE, 1.25, own * .75); }, bend);
  p('fin'); G.live(() => fin(T, male ? [[9, 12], [2, tall], [-2, tall], [-7, 11.5]] : [[9, 12], [-3, tall], [-8, tall - 2], [-6, 11.5]], P.fin ? RED : NAVY, .75, own), bend);
  p('hole'); G.live(() => egg(T, 30, 12, 0, 1.7, .8, 1.7, RED, 1.2, own * .7), bend);
  p('tail'); G.live(() => { for (const q of [-1, 1]) fin(T, [[-41, 0, 0], [-56, 0, q * 19], [-50, 0, 0]], P.tail ? RED : NAVY, .75, own); }, bend); return bend;
}

/* ---------- the jellyfish: a bell that closes and opens, thread by thread ---------- */
const PULSE = t => { const w = (t * .00042) % 1; return w < .28 ? ease(w / .28) : 1 - ease((w - .28) / .72); };
function jelly(T, G, at, { parts: P = {}, gap = T.s, threads = 18, long = 60, arms = 4, c = BLUE, net, off = 0 } = {}) {
  const own = gap / at.S, beat = t => PULSE(t + off), bell = (x, y, z, t) => { const k = beat(t), low = clamp((20 - y) / 30), s = 1 - k * .3 * low; return at(x * s, y + k * 5, z * s); }, p = n => { T.part = P[n] || P.all || 0; }, dome = (a, v, R = 1) => { const q = v * 1.75; return [cos(a) * sin(q) * 31 * R, -8 + cos(q) * 30 * R, sin(a) * sin(q) * 31 * R]; };
  p('bell'); G.live(() => { const n = round(22000 / (own * own) / 3.1); for (let i = 0; i < n; i++) { const v = Math.acos(1 - (i + .5) / n * 1.18) / 1.75, a = i * 2.39996; T.dot(...dome(a, v), c, .62); } for (const v of [1, .97]) { const m = round(TAU * 30.5 / own); for (let i = 0; i < m; i++) { const q = dome(i / m * TAU, v); q[1] += sin(i / m * TAU * 8) * 1.5; T.dot(...q, NAVY, 1); } } for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .6, n2 = round(26 / own); for (let k = 0; k < n2; k++) { const b = k / n2 * TAU * .8; T.dot(cos(a) * 11 + cos(b) * 5.5, 9, sin(a) * 11 + sin(b) * 5.5, AMBER, 1); } } }, bell);
  if (net) { T.part = net; G.live(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; curve(T, u => dome(a + sin(u * 14 + i) * .07, .12 + u * .88, 1.015), round(48 / own), RED, .95); } for (const v of [.4, .7, .985]) { const m = round(TAU * 31 * sin(v * 1.75) / own); for (let i = 0; i < m; i++) T.dot(...dome(i / m * TAU, v + sin(i / m * TAU * 9) * .03, 1.015), RED, .95); } }, (x, y, z, t) => { const q = bell(x, y, z, t), w = (t * .00042 + 1) % 1; if (abs(y - 24 + w * 46) < 5) q[3] = AMBER; return q; }); }
  const hang = (a, R, L, i) => (u, t) => { const k = beat(t - u * 700), s = 1 - k * .3; return at(cos(a) * R * s * (1 + u * .12) + sin(t * .0011 + i * 1.3 - u * 5) * 6 * u, -13 - u * L + k * 6 * (1 - u * .5), sin(a) * R * s + cos(t * .0009 + i - u * 4) * 5 * u); };
  p('arms'); for (let i = 0; i < arms; i++) { const a = i / arms * TAU + .5, way = hang(a, 6, long * .72, i); G.tube(way, u => (3.6 * (1 - u) + .6 + sin(u * 34) * .9 * (1 - u)) * at.S, AMBER, { r: .8, gap: gap * 1.05 }); }
  p('threads'); for (let i = 0; i < threads; i++) G.tube(hang(i / threads * TAU, 29, long * (.8 + any(i * 7) * .4), i + 3), () => .1, P.threads ? RED : BLUE, { r: .85, gap: gap * 1.1 });
}

const drift = (ps, time, at, size = 1) => (x, y, z, t) => { const u = (at + t * .001 / time) % 1, p = along(ps, u), k = min(1, u * 9, (1 - u) * 9) * size; return [p[0] + x * k, p[1] + y * k, p[2] + z * k]; };

/* the tools that body.js uses too */
Object.assign(Dots, { rig, set, egg, curve, drift, ease, any });

Object.assign(OBJECTS, {
  /* eight arms with a nerve cord each, and one brain between the eyes */
  octopus(T) {
    const G = rig(T), at = set(0, 6, 0, 1); T.part = 1; G.live(() => { egg(T, 0, 15, 0, 7, 5, 5, AMBER, 1.25, T.s * .8); }, (x, y, z, t) => at(x, y, z + 2));
    octopus(T, G, at, { arms: 3, head: 4, eye: 4, c: BLUE, cup: AMBER, r: .6, gap: T.s * 1.12, nerve: (i, way) => { T.part = 2; G.tube(way, () => .1, RED, { r: 1.35, gap: T.s * .8, ink: (u, t) => abs((t * .0004 + i * .37) % 1 - u) < .09 ? AMBER : RED }); } });
    return [[0, 26, 14], [-42, -6, 18], [38, -30, 20], [18, 52, -4]];
  },
  /* one arm from near: each sucker holds, tastes and answers by itself */
  suckers(T) {
    const G = rig(T), way = (u, t) => { const v = u * 1.02, a = -2.5 + v * 5.2; return [-52 + v * 78 + sin(v * 5) * 5, -16 + sin(a) * 16 * v + v * 20 + sin(t * .0011 - u * 5) * 2.5, cos(u * 4) * 5]; }, wide = u => 13.5 * (1 - u) ** .7 + 2.2;
    T.part = 0; G.tube(way, wide, BLUE, { r: .55, gap: T.s * 1.15 }); T.part = 3; G.tube(way, () => 1.3, RED, { r: 1.05, gap: T.s, ink: (u, t) => abs((t * .00032) % 1.2 - u) < .07 ? AMBER : RED });
    for (let i = 0; i < 15; i++) for (const q of [-1, 1]) { const u = .03 + i * .063 + (q > 0 ? .02 : 0), R = wide(u) * .36, touch = i > 9; T.part = touch ? 2 : 1; G.live(() => { for (const [k, h] of [[1, 0], [.94, 1.3], [.5, -.8]]) { const n = max(5, round(TAU * R * k / T.s / .85)); for (let j = 0; j < n; j++) T.dot(cos(j / n * TAU) * R * k, sin(j / n * TAU) * R * k, h, touch ? AMBER : k < .9 ? RED : NAVY, 1.15); } }, (x, y, z, t) => { const p = way(u, t), k = 1 + sin(t * .0024 + i * 1.7 + q) * .1; return [p[0] + x * k, p[1] + q * wide(u) * .43 + y * k, p[2] + wide(u) * .92 + z]; }); }
    T.part = 2; for (let k = 0; k < 4; k++) { const n = 34 - k * 6; for (let i = 0; i < n; i++) { const a = i / n * Math.PI; T.dot(38 + cos(a) * (15 - k * 3.4), 6 + sin(a) * (17 - k * 2) - 4, 8 - k * 2, k % 2 ? AMBER : NAVY, 1); } } for (let i = 0; i < 9; i++) T.line([38, 0, 9], [38 + cos(i / 8 * Math.PI) * 15, 2 + sin(i / 8 * Math.PI) * 17, 8], NAVY, .8);
    return [[-34, -44, 16], [38, 30, 10], [-14, 25, 4]];
  },
  /* the same animal three times: it changes its colour, its skin and its shape */
  disguise(T) {
    const G = rig(T), gap = T.s * .92, tone = [RED, AMBER, NAVY, BLUE];
    octopus(T, G, set(-37, 4, 0, .5), { arms: 1, head: 1, gap, ink: (x, y, z, t) => tone[floor(((t * .00016 + (y + 30) * .006 + sin(x * .12) * .04) % 1 + 1) % 1 * 4)] });
    octopus(T, G, set(1, 4, 0, .5), { arms: 2, head: 2, gap, c: BLUE, cup: AMBER, shape: (x, y, z, t) => { const k = ease(sin(t * .0008) * 1.4 + .5), h = any(round(x * 3) * 31 + round(y * 3) * 17 + round(z * 2) * 7 + 400); return h > .72 && y > 2 ? [x * (1 + k * .32), y + (y - 18) * k * .3, z * (1 + k * .32)] : [x, y, z]; } });
    const melt = t => ease(sin(t * .0007) * 1.6 + .5); octopus(T, G, set(38, 4, 0, .5), { arms: 3, head: 3, gap, shape: (x, y, z, t) => { const k = melt(t), d = hypot(x, z) || 1, pull = mix(1, min(1, 25 / d), k); return [x * pull * (1 + .25 * k), mix(y, y > 0 ? y * .5 - 16 + sin(x * .5) * 2 : max(-31, y - 6), k), z * pull * (1 + .25 * k)]; }, ink: (x, y, z, t) => melt(t) > .5 ? sin(x * .5 + z * .4) * cos(y * .4) > .1 ? BLUE : NAVY : RED });
    T.part = 0; for (const [x, a, b] of [[21, 7, 5], [55, 8, 7], [-18, 5, 3.5], [-56, 6, 5]]) egg(T, x, -14, 0, a, b * 1.5, a, (p, q, r) => sin(p * 5 + r * 4) > .1 ? BLUE : NAVY, .8, gap * 1.05, (p, q) => q > -.2); T.line([-60, -16, 0], [62, -16, 0], NAVY, .8);
    return [[-37, 37, 0], [1, 37, 0], [38, 37, 0]];
  },
  /* all of it goes through a gap: only the beak is hard */
  squeeze(T) {
    const G = rig(T), W = .5, c = cos(W), d = sin(W), face = (x, y, z) => [x * c + z * d, y, z * c - x * d], move = t => 8 + 33 * sin(t * .00042), thin = x => 1 - .8 * exp(-((x / 10) ** 2)) + .22 * exp(-(((abs(x) - 24) / 13) ** 2));
    const go = (x, y, z, t) => { const X = x + move(t), k = thin(X); return face(X, y * k * 1.15, z * k * 1.15); }; go.hard = (x, y, z, t) => face(x + move(t), y, z);
    T.part = 0; for (const x of [-2, 2]) for (let R = 7; R < 46; R += T.s * 1.35) { const n = round(TAU * R / T.s / 1.35); for (let i = 0; i < n; i++) { const a = i / n * TAU + R; T.dot(...face(x, sin(a) * R, cos(a) * R), sin(R * .4 + a * 3) > .3 ? NAVY : BLUE, .62); } } T.part = 1; for (const x of [-3, -1, 1, 3]) { const n = round(TAU * 6.4 / T.s / .8); for (let i = 0; i < n; i++) T.dot(...face(x, sin(i / n * TAU) * 6.4, cos(i / n * TAU) * 6.4), AMBER, 1.35); }
    /* the arms are drawn along the way of the body, each as thin as the gap lets it be */
    T.part = 3; G.live(() => { body(T, [[36, .5, .5], [32, 7, 6], [22, 12, 10], [9, 9, 8], [2, 7.5, 7], [-5, 7, 7]], RED, .85); for (const q of [-1, 1]) egg(T, 4, q * 7, 4, 3, 3, 3, AMBER, 1.1, T.s * .85); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, n = round(46 / T.s * 1.1); for (let k = 0; k <= n; k++) { const u = k / n, R = 3.4 * (1 - u) ** .8 + .5, m = max(1, round(TAU * R / T.s)); for (let j = 0; j < m; j++) { const b = j / m * TAU; T.dot(-4 - 46 * u, cos(a) * (5 + sin(u * 3) * 6) + cos(b) * R, sin(a) * (5 + sin(u * 3) * 6) + sin(b) * R, j ? RED : AMBER, .85); } } } }, (x, y, z, t) => go(x, y + sin(t * .003 + x * .13) * max(0, -x) * .07, z, t));
    T.part = 2; G.live(() => egg(T, -3, 0, 0, 3.8, 3.6, 3.6, NAVY, 1.5, T.s * .75), go.hard); return [[8, -40, 26], [-2, 14, 22], [34, 26, 0]];
  },
  /* ink that hides it, a jet of water that carries it off, and an arm it can leave behind */
  defence(T) {
    const G = rig(T), at = set(27, 17, 0, .78, .42), go = (x, y, z, t) => at(x + sin(t * .0016) * 5, y, z); go.S = .78; swimmer(T, G, go, { gap: T.s, own: T.s / .78, bodyPart: 2 });
    T.part = 1; G.live(() => { for (let i = 0; i < 9; i++) egg(T, i, 0, 0, 1, 1, 1, i % 3 ? NAVY : BLUE, 1.15, .26); }, (x, y, z, t, q) => { const i = clamp(round(x), 0, 8), w = (t * .00013 + i / 9) % 1, R = 4 + 13 * ease(w * 1.4), a = i * 2.4, p = [-6 - 16 * w + cos(a) * 9 * w, -3 + sin(a) * 15 * w, sin(a * 1.7) * 9], n = any(q[8] * 400 + q[9] * 90 + 500) * .5 + .6; return [p[0] + (x - i) * R * n, p[1] + y * R * n, p[2] + z * R * n]; });
    T.part = 3; G.tube((u, t) => [-52 + u * 38, -40 + sin(u * 6 + t * .005) * 6, 12 + cos(u * 5 + t * .004) * 4], u => 3.4 * (1 - u) ** .7 + .7, (u, a) => sin(a * 2 + u * 9) > .7 ? AMBER : RED, { r: 1 });
    T.part = 0; G.live(() => fish(T, NAVY, T.s / .36, BLUE), (x, y, z, t) => set(-52 + sin(t * .001) * 3, 24, -4, .42, -.1)(x, y, z + sin(t * .006 + x * .07) * max(0, 10 - x) * .16));
    return [[-20, 24, 4], [40, 47, 0], [-30, -53, 12]];
  },
  /* from one dot to a giant, beside a user */
  octosizes(T) {
    const G = rig(T), m = 19; octopus(T, G, set(-17, 6, 0, .86), { arms: 3, head: 3, gap: T.s * 1.1 }); octopus(T, G, set(34, -34, 10, .21), { arms: 2, head: 2, c: NAVY, gap: T.s * .72, r: .85 });
    T.part = 1; T.dot(35, 22, 10, RED, 2.4); T.ring(35, 22, 10, 6, AMBER, 1.1, 'z', T.s * .8); T.line([39.5, 17.5, 10], [45, 12, 10], AMBER, 1.3, T.s * .8); T.part = 0; person(T, 55, -42, 1.72 * m); T.line([20, -42, 0], [62, -42, 0], NAVY, .8);
    return [[35, 34, 10], [34, -16, 10], [-17, 56, 0]];
  },

  /* the squid of every sea: fins, a jet, eight arms and two tentacles that shoot */
  squid(T) {
    const G = rig(T), at = set(-9, 2, 0, .92, .16); squid(T, G, at, { parts: { body: 1, fins: 1, eyes: 0, arms: 3, tentacles: 4 }, long: strike });
    T.part = 2; T.turned(...at(9, -11, 4), [[3.4, 0], [2.6, -5], [2.2, -9]], NAVY, 1.1); for (const a of [0, .2, .4, .6, .8]) G.live(() => egg(T, 0, 0, 0, 2.1, 2.1, 2.1, AMBER, 1.1, T.s * .85), drift([at(9, -20, 4), at(0, -30, 6), at(-16, -40, 8), at(-36, -46, 8)], 3.2, a));
    T.part = 0; G.live(() => { curve(T, u => [cos(u * 3.4) * 5, sin(u * 3.4) * 5, 0], 12, AMBER, 1.5); curve(T, u => [cos(u * 3.4) * 3.6, sin(u * 3.4) * 3.6, 1.5], 9, AMBER, 1.2); for (let i = 0; i < 4; i++) T.line([cos(i * .8) * 3.4, sin(i * .8) * 3.4, 0], [cos(i * .8) * .4, sin(i * .8) * .4 - 2, 0], AMBER, .8); }, (x, y, z, t) => { const w = (t / 5200) % 1, k = w < .42 ? 1 : strike(t), p = at(w < .42 ? 77 : mix(44, 77, k), 0, 0), s = w < .42 ? min(1, w * 8) : ease(k * 2); return [p[0] + x * s, p[1] + y * s + sin(t * .002) * 1.2, p[2] + z * s]; });
    return [[-38, 17, 0], [-18, -42, 8], [18, -14, 12], [40, 30, 4]];
  },
  /* the largest of them, almost clear, with eyes like footballs and hooks that turn */
  colossal(T) {
    const G = rig(T), at = set(-6, 0, 0, .98, .1); squid(T, G, at, { parts: { body: 4, fins: 4, eyes: 1, arms: 3, tentacles: 2, hooks: 2 }, giant: true, clear: true, long: t => .25 + .2 * sin(t * .0008) });
    T.part = 1; G.live(() => { for (const q of [-1, 1]) for (let i = 0; i < 9; i++) T.dot(14 + cos(i / 8 * 3.1) * 8.6, q * 9.2 + sin(i / 8 * 3.1) * q * 8.6, 6, RED, 1.5); }, (x, y, z, t) => at(x, y, z)); T.part = 3; G.live(() => egg(T, 20, 0, 3, 3.4, 3.4, 3.4, NAVY, 1.35, T.s * .75), at);
    return [[8, 34, 8], [50, 26, 4], [34, -28, 8], [-34, -34, 0]];
  },
  /* the way down: light ends, the water turns cold, and it presses from all sides */
  deep(T) {
    const G = rig(T); T.part = 1; G.live(() => { for (let x = -50; x <= 50; x += T.s * 1.5) for (let z = -26; z <= 26; z += T.s * 1.7) T.dot(x, 47, z, BLUE, .8); }, (x, y, z, t) => [x, y + sin(x * .12 + t * .0012) * 2 + cos(z * .15 + t * .001) * 1.4, z]); for (let i = 0; i < 9; i++) { const x = -44 + i * 11, L = 22 + any(i * 11) * 22; for (let y = 0; y < L; y += T.s * (1 + y * .035)) T.dot(x - y * .22, 43 - y, 6, AMBER, 1.25 - y * .016); }
    T.part = 2; for (const [i, y] of [[0, 14], [1, -4], [2, -22]]) { const n = round(TAU * (46 - i * 3) / T.s / 1.2); for (let k = 0; k < n; k++) { const a = k / n * TAU; T.dot(cos(a) * (46 - i * 3), y, sin(a) * 26, i ? NAVY : BLUE, .7); } } G.live(() => { for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI; for (let v = -1; v <= 1; v += .5) T.dot(i + cos(a) * v * .3, sin(a) * v * .3, 0, BLUE, 1); } }, (x, y, z, t) => { const i = round(x), u = (t * .00004 * (1 + any(i)) + any(i * 3)) % 1; return [-44 + i * 11 + (x - i) * 10, 16 - u * 46 + y * 10, 20 + sin(i) * 5]; });
    T.part = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = [cos(a), sin(a) * .8]; G.live(() => { for (let k = 0; k < 6; k++) T.dot(k * 2, 0, 0, RED, 1.2); for (const q of [-1, 1]) for (let k = 1; k < 3; k++) T.dot(k * 1.5, q * k * 1.4, 0, RED, 1.2); }, (x, y, z, t) => { const r = 24 + 5 * sin(t * .0016) + x; return [d[0] * r - d[1] * y * 1.2, -33 + d[1] * r + d[0] * y, 10]; }); }
    squid(T, G, set(-1, -33, 10, .33), { parts: { body: 4, fins: 4, eyes: 4, arms: 4, tentacles: 4 }, giant: true, gap: T.s * .8 }); return [[34, 40, 8], [-46, 4, 10], [40, -42, 10], [-36, -40, 10]];
  },
  /* it waits in the dark, sees a shape against the last light, and shoots two tentacles with hooks */
  hunt(T) {
    const G = rig(T), at = set(-19, -21, 0, .72, .62), back = Math.atan2(1, 1), prey = t => { const w = (t / 7000) % 1, k = strike(t, 7000), out = [33, 36, 4], near = at(48, 0, 0); return w < .42 ? [out[0] + 26 * (1 - ease(w * 3)), out[1], out[2]] : w > .93 ? [...near] : [0, 1, 2].map(i => mix(near[i], out[i], k)); };
    const local = p => { const c = cos(.62), d = sin(.62), x = (p[0] + 19) / .72, y = (p[1] + 21) / .72; return [x * c + y * d, y * c - x * d, p[2] / .72]; };
    squid(T, G, at, { parts: { body: 1, fins: 1, eyes: 2, arms: 1, tentacles: 3, hooks: 3 }, giant: true, long: t => strike(t, 7000), tip: t => { const k = strike(t, 7000), o = local([33, 36, 4]); return [mix(46, o[0] - 6, k), mix(0, o[1], k), mix(0, o[2], k)]; } });
    T.part = 2; const eye = at(14, 9, 8); for (let i = 0; i < 7; i++) { const a = back - .32 + i * .11, n = round(46 / T.s / 1.5); for (let k = 2; k < n; k++) T.dot(eye[0] + cos(a) * k * T.s * 1.5, eye[1] + sin(a) * k * T.s * 1.5, 8, AMBER, 1.1 - k / n * .5); }
    T.part = 4; G.live(() => fish(T, NAVY, T.s / .3, BLUE), (x, y, z, t) => { const p = prey(t), w = (t / 7000) % 1, s = .36 * (w > .86 ? 1 - ease((w - .86) / .08) : min(1, w * 14)); return [p[0] - x * s, p[1] + y * s, p[2] + (z + sin(t * .008 + x * .07) * max(0, 10 - x) * .16) * s]; });
    return [[-46, -8, 0], [2, 23, 8], [16, -10, 6], [36, 49, 4]];
  },

  /* skin like teeth, a tail that drives, gills, and a liver that keeps it afloat */
  shark(T) {
    const G = rig(T), at = set(3, -2, 0, .94, .06); const go = shark(T, at, G, { parts: { skin: 1, eyes: 1, gills: 3, tail: 2 }, open: true });
    T.part = 4; G.live(() => { for (const q of [-1, 1]) egg(T, 2, 1 + q * 2.6, 2, 17, 3.4, 4.6, AMBER, 1.05, T.s); }, go); return [[22, 26, 0], [-51, 34, 0], [24, -20, 16], [-10, -20, 8]];
  },
  /* what it notices: a smell, a movement in the water, a heart that beats under the sand */
  senses(T) {
    const G = rig(T), at = set(-14, 4, 0, .74, -.12), go = shark(T, at, G, { parts: { skin: 0, eyes: 4 } }); T.part = 1; for (let i = 0; i < 7; i++) G.live(() => egg(T, 0, 0, 0, 1.9, 1.9, 1.9, RED, 1.2, T.s * .8), drift([[62, 40, 10], [52, 32, 8], [42, 28, 6], [34, 14, 5], at(51, 1, 3)], 7, i / 7));
    T.part = 2; G.live(() => { for (let i = 0; i < 26; i++) T.dot(50 - any(i * 3) * 13, -3 + any(i * 7) * 8, 4 + any(i) * 2, AMBER, 1.5); }, go); G.live(() => fish(T, BLUE, T.s / .2), (x, y, z) => [46 - x * .22, -40 + y * .16, 8 + z * .22]); for (let k = 0; k < 4; k++) G.live(() => { const n = 26; for (let i = 0; i < n; i++) T.dot(cos(i / n * Math.PI), sin(i / n * Math.PI), 0, AMBER, 1.1); }, (x, y, z, t) => { const R = 8 + ((t * .0005 + k / 4) % 1) * 24; return [46 + x * R, -39 + y * R, 8]; }); T.line([20, -45, 8], [62, -45, 8], NAVY, .9);
    T.part = 3; G.live(() => { for (const q of [-1, 1]) curve(T, u => [34 - u * 74, 2 + sin(u * 3) * 1, q * (9.6 - u * u * 7.5)], round(74 / T.s), RED, 1.5); }, (x, y, z, t) => { const p = go(x, y, z, t); p[3] = abs((t * .0005 % 1.3) * 74 - 40 - x) < 6 ? AMBER : RED; return p; });
    return [[50, 47, 8], [50, -10, 8], [-34, 18, 8], [6, 25, 8]];
  },
  /* rows of teeth on a belt: when one falls out, the next moves forward */
  teeth(T) {
    const G = rig(T), bow = a => [cos(a) * 41, sin(a) * 30], tooth = (c, r) => { const w = 4.6, h = 11, n = round(h / T.s / .8); for (let i = 0; i <= n; i++) { const u = i / n; for (const q of [-1, 1]) T.dot(q * w * (1 - u), u * h, 0, c, r); if (i % 2) T.dot(0, u * h, 0, c, r * .8); } for (let q = -1; q <= 1; q += .4) T.dot(q * w, 0, 0, c, r); };
    for (const up of [1, -1]) { T.part = 3; for (const d of [0, 5]) { const n = round(TAU * .56 * 37 / T.s); for (let i = 0; i <= n; i++) { const a = -.15 + i / n * (Math.PI + .3), [x, z] = bow(a); T.dot(x * 1.08, up * (22 + d) + up * sin(a) * 3, z - 8, AMBER, 1); } }
      for (let row = 0; row < 3; row++) for (let i = 0; i < 11; i++) { const a = .16 + i / 10 * (Math.PI - .32), [x, z] = bow(a); T.part = row ? 2 : 1; G.live(() => tooth(row ? row > 1 ? BLUE : NAVY : RED, row ? .85 : 1.2), (p, q, _, t) => { const s = ease(((t * .00012 + i * .37) % 1 - .82) / .18), v = row - s, k = v < 0 ? max(0, 1 + v * 1.2) : 1, lay = clamp(v) * 1.25, y = up * (21 + sin(a) * 3 - q * cos(lay) * k * (1 - v * .1)) - (v < 0 ? up * -v * 14 : 0), out = 1 - max(0, v) * .13 - q * sin(lay) * .012; return [x * out + p * sin(a) * k, y, z * out - 8 + p * cos(a) * k * -1]; }); } }
    return [[6, 3, 24], [-30, -44, 8], [40, 38, 0]];
  },
  /* the great white comes up from the dark, under a shape against the light */
  rise(T) {
    const G = rig(T), up = t => 6 * sin(t * .001), at = set(-6, -17, 0, .74, 1.12), go = (x, y, z, t) => { const p = at(x, y, z); p[0] += up(t) * .4; p[1] += up(t); return p; }; go.S = .74;
    shark(T, go, G, { parts: { all: 1 } }); T.part = 2; G.live(() => seal(T, BLUE, T.s / .34), (x, y, z, t) => set(23, 41 + sin(t * .0013) * 1.4, 4, .37, .08)(x, y, z + sin(t * .004 + x * .06) * max(0, -x) * .2));
    T.part = 0; G.live(() => { for (let x = -52; x <= 54; x += T.s * 1.4) for (const z of [-22, -11, 0, 11, 22]) T.dot(x, 49, z, BLUE, .8); }, (x, y, z, t) => [x, y + sin(x * .13 + t * .0014) * 1.8 + cos(z * .2) * 1, z]); for (let i = 0; i < 8; i++) { const x = -44 + i * 13; for (let y = 0; y < 20; y += T.s * 1.5) T.dot(x - y * .2, 45 - y, 2, AMBER, 1.1 - y * .03); }
    T.part = 3; for (let i = 0; i < 9; i++) G.live(() => egg(T, 0, 0, 0, 1.7 + any(i) * 1.6, 1.7 + any(i) * 1.6, 1.7, AMBER, 1.1, T.s * .85), drift([[-14 + i * 4, -10, 12], [-24 + i * 4, -28, 12], [-36 + i * 5, -50, 10]], 3 + any(i * 5) * 2, any(i * 13)));
    return [[-28, 4, 8], [36, 30, 6], [14, -40, 12]];
  },
  sharksizes(T) {
    const G = rig(T), m = 7.6; shark(T, set(-2, 20, 0, 12 * m / 113), G, { parts: { all: 3 }, spots: true, k: .09 }); shark(T, set(-20, -23, 6, 4.6 * m / 113), G, { parts: { all: 2 }, gap: T.s * .8 });
    T.part = 1; T.line([24.2, -16, 8], [25.8, -16, 8], RED, 1.8, .8); T.ring(25, -16, 8, 6, AMBER, 1.1, 'z', T.s * .8); T.line([29.5, -20.5, 8], [35, -26, 8], AMBER, 1.3, T.s * .8); T.part = 0; person(T, 47, -34, 1.75 * m); T.line([36, -34, 0], [56, -34, 0], NAVY, .9, T.s * .8); return [[25, -4, 8], [-20, -39, 6], [-6, 40, 0]];
  },

  /* no brain and no heart: a bell, a net of nerves, arms that eat and threads that sting */
  jelly(T) { const G = rig(T); jelly(T, G, set(0, 19, 0, .98), { parts: { bell: 1, arms: 3, threads: 4 }, net: 2, long: 52, threads: 22, gap: T.s * 1.02 }); return [[0, 52, 0], [-34, 26, 12], [10, -32, 14], [-32, -40, 6]]; },
  /* a stinging cell: a coil under pressure that shoots a barbed thread */
  sting(T) {
    const G = rig(T), wound = u => { const a = u * 34, R = 9 - 3 * sin(u * 3); return [cos(a) * R, -32 + u * 26, sin(a) * R]; }, out = u => [sin(u * 7) * 1.6, 2 + (1 - u) * 50, cos(u * 7) * 1.6], shot = t => { const w = (t * .00021) % 1; return w < .4 ? 0 : w < .44 ? (w - .4) / .04 : w < .8 ? 1 : 1 - ease((w - .8) / .2); };
    T.part = 0; egg(T, 0, -20, 0, 25, 27, 25, BLUE, .55, T.s * 1.25, (x, y, z) => y < .84 && x * .4 + z * .9 < .55); T.part = 2; egg(T, 0, -20, 0, 14, 19, 14, NAVY, .7, T.s, (x, y, z) => y < .9 && x * .4 + z * .9 < .62);
    G.live(() => { const n = round(240 / T.s); for (let i = 0; i <= n; i++) T.dot(i / n, 0, 0, RED, 1.25); }, (u, y, z, t) => { const k = shot(t), a = wound(u), b = out(u); return [0, 1, 2].map(i => mix(a[i], b[i], k)); });
    T.part = 3; for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + i; G.live(() => { for (let n = 0; n < 5; n++) T.dot(n, 0, 0, AMBER, 1.35); }, (n, y, z, t) => { const s = shot(t), R = (1.5 + n * 1.7) * mix(.35, 1, s); return [cos(a) * R, mix(-8 - i * 3, 46 - i * 6, s) - n * 1.2 * s, sin(a) * R]; }); }
    T.part = 1; G.live(() => curve(T, u => [15 + u * 7, 4 + u * 17, 8], 12, RED, 1.5), (x, y, z, t) => [x - (x - 15) * (.4 * sin(t * .002) + (shot(t) > .5 ? .8 : 0)), y, z]); T.part = 0; G.live(() => fish(T, BLUE, T.s / .22), (x, y, z, t) => [38 + x * .26 + sin(t * .001) * 3, 32 + y * .26, z * .26]);
    return [[34, 14, 8], [-30, -26, 12], [-16, 40, 6]];
  },
  /* the life of a jellyfish goes round: it starts on a rock and ends in the open sea */
  life(T) {
    const G = rig(T), A = [Math.PI / 2, 0, -Math.PI / 2, Math.PI], R = 34; T.part = 0; for (let i = 0; i < 4; i++) { const a0 = Math.PI / 2 - i * Math.PI / 2 - .52, a1 = a0 - .62; curve(T, u => [cos(mix(a0, a1, u)) * R, sin(mix(a0, a1, u)) * R, 0], 14, NAVY, 1.1); const e = [cos(a1) * R, sin(a1) * R]; for (const q of [-1, 1]) curve(T, u => [e[0] + (cos(a1) * q * 3 - sin(a1) * -3.4 * -1) * u, e[1] + (sin(a1) * q * 3 + cos(a1) * -3.4 * -1) * u, 0], 3, NAVY, 1.1); }
    jelly(T, G, set(0, 40, 0, .4), { parts: { all: 1 }, long: 34, threads: 12, gap: T.s * .85 });
    T.part = 2; for (let i = 0; i < 5; i++) G.live(() => egg(T, 0, 0, 0, 4.4, 2.6, 2.6, i % 2 ? RED : AMBER, 1.05, T.s * .85), (x, y, z, t) => { const a = t * .0006 + i / 5 * TAU; return [40 + cos(a) * 9 + x, sin(a * 1.3) * 9 + y, sin(a) * 6 + z]; });
    T.part = 3; egg(T, 0, -47, 0, 13, 4, 9, NAVY, .8, T.s, (x, y) => y > -.3); T.turned(0, -43, 0, [[2, 0], [3.4, 8], [6.4, 13], [5.4, 14]], AMBER, 1); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; G.tube((u, t) => [cos(a) * (6 + u * 8), -29 + u * 8 + sin(t * .002 + i + u * 3) * 2 * u, sin(a) * (6 + u * 8)], () => .1, RED, { r: 1, gap: T.s * .9 }); }
    T.part = 4; for (let i = 0; i < 6; i++) G.live(() => { const n = round(TAU * (5 + i) / T.s); for (const h of [0, 2]) for (let k = 0; k < n; k++) { const a = k / n * TAU, w = (5 + i * .9) * (1 + .14 * cos(a * 8)); T.dot(cos(a) * w, h, sin(a) * w, i % 2 ? BLUE : RED, 1); } }, (x, y, z, t) => { const w = i === 5 ? (t * .00016) % 1 : 0, k = 1 + sin(t * .002 + i) * .05; return [-40 + x * k, -14 + i * 4.6 + y + w * 22, z * k]; }); T.turned(-40, -20, 0, [[7, 0], [4, 5]], NAVY, .9);
    return [[22, 47, 0], [44, -17, 0], [24, -40, 0], [-42, 25, 0]];
  },
  jellysizes(T) {
    const G = rig(T); jelly(T, G, set(-15, 25, 0, .72), { parts: { all: 3 }, c: RED, long: 104, threads: 26, gap: T.s * 1.05 }); jelly(T, G, set(26, 0, 8, .125), { parts: { all: 2 }, long: 26, threads: 10, gap: T.s * .62 }); T.part = 1; T.dot(27, 33, 8, RED, 2.1); T.ring(27, 33, 8, 6, AMBER, 1.1, 'z', T.s * .8); T.line([31.5, 28.5, 8], [37, 23, 8], AMBER, 1.3, T.s * .8); T.part = 0; person(T, 47, -46, 1.75 * 20); T.line([34, -46, 0], [58, -46, 0], NAVY, .9); return [[27, 46, 8], [26, 13, 8], [-15, 55, 0]];
  },

  /* the largest dolphin: a coat in two tones, a tall fin, a hole to breathe and a tail that beats up and down */
  orca(T) { const G = rig(T); orca(T, set(3, -5, 0, .96, .05), G, { parts: { skin: 0, white: 1, fin: 2, hole: 3, tail: 4 }, male: true }); T.part = 3; for (let i = 0; i < 6; i++) G.live(() => egg(T, 0, 0, 0, 1.7, 1.7, 1.7, i % 2 ? AMBER : BLUE, 1.05, T.s * .85), drift([[32, 9, 0], [32 + i, 24, 0], [30 + (i - 2.5) * 5, 42, 0]], 3.4, i / 6)); return [[30, -25, 14], [-2, 45, 0], [42, 34, 0], [-48, 20, 0]]; },
  /* a family that stays together, led by the oldest mother */
  pod(T) { const G = rig(T), g = T.s * .95; orca(T, set(13, 20, 4, .56, .04), G, { parts: { all: 1 }, gap: g }); orca(T, set(-19, -4, 10, .5, .02), G, { parts: { all: 2 }, off: 900, gap: g }); orca(T, set(27, -9, 14, .27, .06), G, { parts: { all: 3 }, off: 400, gap: g * .8 }); orca(T, set(12, -34, 0, .62, .02), G, { parts: { all: 4 }, off: 1500, male: true, gap: g }); return [[16, 47, 4], [-44, 9, 10], [46, 2, 14], [36, -48, 0]]; },
  /* clicks go out from the forehead, and the echo comes back through the jaw */
  sonar(T) {
    const G = rig(T), at = set(-24, -4, 0, .62, .02), go = orca(T, at, G, { parts: { all: 0 } }); T.part = 3; G.live(() => { for (const q of [-1, 1]) curve(T, u => [48 - u * 20, -6 - u * 2, q * (4 + u * 6)], round(24 / T.s), AMBER, 1.6); egg(T, 25, -3, 9, 2.6, 2.6, 2, RED, 1.2, T.s * .8); }, go); T.part = 0; G.live(() => fish(T, BLUE, T.s / .22), (x, y, z, t) => [47 - x * .22, 10 + y * .24 + sin(t * .0012) * 1.5, z * .24]);
    const arc = (part, c, from, to, lean, k0) => { T.part = part; for (let k = 0; k < 4; k++) G.live(() => { for (let i = -7; i <= 7; i++) T.dot(cos(i * .085), sin(i * .085), 0, c, 1.25); }, (x, y, z, t) => { const u = (t * .0003 + k / 4 + k0) % 1, R = 8 + u * 38, s = min(1, u * 8, (1 - u) * 8); return lean > 0 ? [from[0] + x * R * s, from[1] + y * R * s, 6] : [to[0] - x * R * s, to[1] + y * R * s, 6]; }); }; arc(1, RED, [6, 6], 0, 1, 0); arc(2, AMBER, 0, [46, -10], -1, .5);
    return [[22, 34, 6], [28, -34, 6], [-4, -24, 8]];
  },
  /* side by side they make a wave that washes a seal off the ice */
  wave(T) {
    const G = rig(T), g = T.s * .9, hill = (x, t) => 11 * exp(-(((x + 2 - 6 * sin(t * .0008)) / 13) ** 2)); for (let i = 0; i < 3; i++) orca(T, set(-29 - i * 2, -17 + i * 3, 26 - i * 24, .42, .1), G, { parts: { all: 1 }, off: i * 260, gap: g });
    T.part = 2; G.live(() => { for (let x = -56; x <= 58; x += T.s * 1.25) for (let z = -28; z <= 28; z += T.s * 1.6) if (x < 16 || z > 24 || z < -24) T.dot(x, 6, z, BLUE, .85); }, (x, y, z, t) => { const h = hill(x, t); return [x, y + h + sin(x * .15 + t * .0015) * .8, z, h > 6 ? RED : h > 2 ? AMBER : BLUE]; });
    const tip = t => .05 + .09 * max(0, sin(t * .0008 - .4)); const floe = (x, y, z, t) => set(36, 8, 0, 1, tip(t))(x, y, z); T.part = 3; G.live(() => { for (let x = -20; x <= 20; x += T.s * 1.4) for (let z = -20; z <= 20; z += T.s * 1.4) if (hypot(x / 21, z / 21) < 1.02) { T.dot(x, 3, z, PALE, .9); } const n = round(TAU * 20 / T.s); for (let i = 0; i < n; i++) for (const h of [3, 0, -4]) T.dot(cos(i / n * TAU) * 20, h, sin(i / n * TAU) * 20, NAVY, .85); }, floe); G.live(() => seal(T, RED, T.s / .3), (x, y, z, t) => floe(2 + x * .3 + max(0, sin(t * .0008 - .4)) * 5, 8 + y * .3, z * .3, t));
    return [[-30, -36, 20], [-6, 34, 8], [37, 29, 8]];
  },
  orcasizes(T) { const G = rig(T), m = 10.4 / 106; orca(T, set(-3, 21, 0, 8 * m * 1.02), G, { parts: { all: 3 }, male: true }); orca(T, set(-12, -13, 6, 6 * m * 1.02), G, { parts: { all: 2 }, off: 700, gap: T.s * .95 }); const at = set(-24, -41, 8, 3 * m); T.part = 1; G.live(() => { body(T, [[56, 1, 1], [47, 3, 3], [42, 8, 8], [20, 13, 12], [-10, 10, 9], [-42, 2.5, 2]], (x, s) => s < -.4 ? PALE : BLUE, 1, T.s / at.S * .75); fin(T, [[6, 12], [-9, 25], [-10, 10]], BLUE, .8, T.s / at.S * .75); for (const q of [-1, 1]) fin(T, [[-40, 0, 0], [-54, 0, q * 15], [-49, 0, 0]], BLUE, .8, T.s / at.S * .75); }, (x, y, z, t) => at(x, y + sin(t * .004 + x * .05) * max(0, 20 - x) ** 1.5 * .012, z)); T.part = 0; person(T, 42, -47, 1.75 * 10.4); T.line([30, -47, 0], [54, -47, 0], NAVY, .9, T.s * .8); return [[4, -41, 8], [-12, -29, 8], [22, 47, 0]]; },
});

/* around them: the open sea, and a sandy floor for the octopus */
const SEA = ['octopus', 'suckers', 'disguise', 'squeeze', 'defence', 'octosizes', 'squid', 'colossal', 'deep', 'hunt', 'shark', 'senses', 'teeth', 'rise', 'sharksizes', 'jelly', 'sting', 'life', 'jellysizes', 'orca', 'pod', 'sonar', 'wave', 'orcasizes'];
const swell = (x, z, d, t) => { const h = sin(x * 5 + t * .6) * .5 + sin(z * 6 - t * .7 + x * 2) * .5; return [h * .42, h > .62 ? AMBER : h > 0 ? BLUE : NAVY, .55 + h * .3]; }, sand = (x, z, d, t) => { const h = sin(x * 16 + sin(z * 7) * 1.4 + t * .12); return [h * .16 + sin(x * 3) * .14, h > .82 ? AMBER : BLUE, .6 + h * .2]; };
SEA.forEach((k, i) => { FLOORS[k] = i < 6 ? sand : swell; }); 
const arc = (n, a, b, r, x = 0, y = 0) => Array.from({ length: n }, (_, i) => { const w = mix(a, b, i / (n - 1)); return [x + cos(w) * r, y + sin(w) * r]; }), little = [[...arc(9, 2.5, -2.5, .62, .1).map(([x, y]) => [x * 1.1, y * .75]), [-.9, .45], [-.9, -.45], [-.42, .28]]], cup = [around(12, .85), around(8, .4)], crest = [arc(9, Math.PI, 0, .45, -.45, .2), arc(9, Math.PI, 0, .45, .45, .2)], bell = [arc(9, Math.PI, TAU, .7, 0, 0), [[-.7, 0], [.7, 0]], [[-.4, 0], [-.5, .9]], [[0, 0], [.1, .95]], [[.4, 0], [.3, .9]]], dorsal = [[[-.9, .6], [.1, -.8], [.35, .6], [-.9, .6]]];
SEA.forEach((k, i) => { SIGNS[k] = i < 6 ? cup : i < 10 ? little : i < 15 ? dorsal : i < 19 ? bell : i === 21 ? [arc(7, -.7, .7, .4, -.7), arc(7, -.7, .7, .9, -.7), arc(7, -.7, .7, 1.4, -.7)] : crest; });
}
