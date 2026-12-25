/* The world of the front page: six departments on a honeycomb and the pencil that connects them.
   A place is white clay until the pencil's line reaches it; then it gets its colours.
   The same objects are drawn once as pictures for the other pages (source/stills.cjs). */
import * as T from 'three';

const NAVY = 0x17365d, DEEP = 0x0e2747, RED = 0xe8323a, AMBER = 0xfea52f, WHITE = 0xffffff, WOOD = 0xf0cf96, PALE = 0xdbe5ef, SKY = 0x8fb4dc, CLAY = new T.Color(0xe9eef3);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = x => x * x * (3 - 2 * x);

/* ---------- small parts ---------- */
const mat = (c, o = {}) => { const m = new T.MeshStandardMaterial({ color: c, roughness: .72, metalness: 0, ...o }); m.userData.full = new T.Color(c); return m; };
const mesh = (g, c, x = 0, y = 0, z = 0, o) => { const m = new T.Mesh(g, c.isMaterial ? c : mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
function rounded(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
const slab = (shape, d, b = .04) => { const g = new T.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 16 }); g.translate(0, 0, -d / 2 + b); return g; };
const box = (w, h, d, c, x, y, z, r = .07) => mesh(slab(rounded(w, h, r), d, Math.min(.04, d / 3)), c, x, y, z);
const cyl = (r1, r2, h, c, x, y, z, n = 40) => mesh(new T.CylinderGeometry(r1, r2, h, n), c, x, y, z);
function print(text, w, h, ink, size = 150, bold = 700) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w);
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true }));
  m.write = (t, c = ink) => { const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${bold} ${size}px "Schibsted Grotesk",Arial,sans-serif`; x.fillText(t, cv.width / 2, cv.height / 2 + size * .04); tex.needsUpdate = true; };
  m.write(text); return m;
}
const group = (...a) => { const g = new T.Group(); a.forEach(x => g.add(x)); return g; };
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

/* ---------- the objects: each stands on y = 0 and looks to +z ---------- */
export const OBJECTS = {
  /* pricing: a price tag on its string */
  tag() {
    const s = new T.Shape(); s.moveTo(-1.05, 0); s.lineTo(1.05, 0); s.quadraticCurveTo(1.2, 0, 1.2, .15); s.lineTo(1.2, 2.2); s.lineTo(.55, 3.05); s.quadraticCurveTo(.45, 3.15, .3, 3.15); s.lineTo(-.3, 3.15); s.quadraticCurveTo(-.45, 3.15, -.55, 3.05); s.lineTo(-1.2, 2.2); s.lineTo(-1.2, .15); s.quadraticCurveTo(-1.2, 0, -1.05, 0);
    const hole = new T.Path(); hole.absarc(0, 2.55, .2, 0, Math.PI * 2, true); s.holes.push(hole);
    const body = mesh(slab(s, .26), RED), ring = mesh(new T.TorusGeometry(.24, .055, 12, 36), WHITE, 0, 2.55, .13);
    const number = print('94', 2, 1.3, '#fff', 250); number.position.set(0, 1.12, .145);
    const loop = new T.CatmullRomCurve3([[0, 2.55, .2], [.35, 3.3, .25], [.2, 4.1, 0], [-.25, 4.05, -.1], [-.3, 3.2, -.25], [0, 2.55, -.2]].map(p => new T.Vector3(...p)));
    const string = mesh(new T.TubeGeometry(loop, 40, .04, 8), DEEP);
    const g = group(body, ring, number, string); g.position.y = .12; g.rotation.x = -.1;
    const out = group(g); out.number = number; out.live = (k, t) => { g.rotation.z = Math.sin(t * 1.6) * .045 * k; }; return out;
  },
  /* sales: a shop with an awning */
  shop() {
    const g = group(box(3.3, 2.3, 2, WHITE, 0, 1.15, 0), box(3.5, .2, 2.2, NAVY, 0, 2.38, 0), box(1.35, 1.15, .1, SKY, -.72, 1, 1.02), box(.85, 1.5, .1, NAVY, .92, .78, 1.02), mesh(new T.SphereGeometry(.05, 12, 12), AMBER, .64, .76, 1.1), box(1.5, .1, .28, WOOD, -.72, .4, 1.1));
    for (let i = 0; i < 7; i++) {
      const c = i % 2 ? WHITE : RED, x = -1.5 + i * .5, p = box(.5, .95, .07, c, x, 1.93, 1.32, .01); p.rotation.x = -1.05; g.add(p);
      const e = cyl(.25, .25, .07, c, x, 1.68, 1.72); e.rotation.x = Math.PI / 2; g.add(e);
    }
    const sign = box(1.9, .62, .16, RED, 0, 2.86, .55), name = print('SHOP', 1.7, .5, '#fff', 118); name.position.set(0, 2.86, .64); g.add(sign, name);
    [[-1.05, AMBER], [-.72, RED], [-.4, NAVY]].forEach(([x, c]) => g.add(cyl(.1, .1, .34, c, x, .62, 1.12)));
    return g;
  },
  /* supply: a truck being loaded */
  truck() {
    const wheel = (x, z) => { const w = group(cyl(.33, .33, .24, DEEP, 0, 0, 0), cyl(.15, .15, .26, PALE, 0, 0, 0)); w.rotation.x = Math.PI / 2; w.position.set(x, .33, z); return w; };
    const wheels = [wheel(-1.15, .62), wheel(-.35, .62), wheel(1.25, .62), wheel(-1.15, -.62), wheel(1.25, -.62)];
    const cab = new T.Shape(); cab.moveTo(0, 0); cab.lineTo(1.05, 0); cab.lineTo(1.05, .72); cab.lineTo(.72, 1.42); cab.lineTo(0, 1.42);
    const front = mesh(slab(cab, 1.4), RED, .86, .42, 0), glass = new T.Shape(); glass.moveTo(.2, .78); glass.lineTo(.92, .78); glass.lineTo(.66, 1.28); glass.lineTo(.2, 1.28);
    const body = group(box(3.5, .16, 1.2, DEEP, .1, .42, 0), box(2.35, 1.62, 1.5, WHITE, -.42, 1.33, 0), front, mesh(slab(glass, .06, .01), SKY, .86, .42, .72), box(2.36, .16, 1.52, NAVY, -.42, .85, 0, .02), mesh(new T.SphereGeometry(.08, 12, 12), AMBER, 1.92, .68, .5));
    const g = group(body, ...wheels), out = group(g);
    out.live = (k, t) => { body.position.y = Math.sin(t * 9) * .012 * k; g.position.x = Math.sin(t * .7) * .12 * k; wheels.forEach(w => { w.rotation.y = -g.position.x * 3; }); }; return out;
  },
  /* stock: boxes on a rack */
  rack() {
    const g = new T.Group();
    [-1.6, 1.6].forEach(x => [-.5, .5].forEach(z => g.add(box(.12, 3, .12, NAVY, x, 1.5, z, .02))));
    [.35, 1.35, 2.35].forEach(y => g.add(box(3.3, .1, 1.15, NAVY, 0, y, 0, .02)));
    [[-1.05, .8, .8, WOOD], [-.15, .7, .8, AMBER], [.85, .9, .95, WOOD], [-1, .9, .8, RED], [.05, .75, .7, WOOD], [1, .65, .75, WOOD], [-.95, .6, .6, WOOD], [.3, 1, .7, WOOD]].forEach(([x, w, h, c], i) => { const y = [.4, .4, .4, 1.4, 1.4, 1.4, 2.4, 2.4][i]; g.add(box(w, h * .85, .85, c, x, y + h * .425, 0, .03), box(.12, h * .86, .87, WHITE, x, y + h * .425, 0, .01)); });
    return g;
  },
  /* finance: stacks of coins */
  coins() {
    const g = new T.Group(), all = [];
    [[-1.05, .1, 5], [.02, -.15, 9], [1.08, .15, 13]].forEach(([x, z, n], s) => { for (let i = 0; i < n; i++) { const c = group(cyl(.5, .5, .17, AMBER, 0, 0, 0, 48), cyl(.37, .37, .185, 0xffbd5c, 0, 0, 0, 48)); c.position.set(x + Math.sin(i * 7 + s) * .035, .1 + i * .19, z + Math.cos(i * 5) * .035); c.userData.y = c.position.y; c.userData.n = i + s * 3; all.push(c); g.add(c); } });
    const lone = group(cyl(.5, .5, .17, AMBER, 0, 0, 0, 48), cyl(.37, .37, .185, 0xffbd5c, 0, 0, 0, 48)); lone.position.set(-.35, .5, 1.05); lone.rotation.set(Math.PI / 2, 0, -.25); g.add(lone);
    g.live = (k) => all.forEach(c => { const d = clamp(k * 2.4 - c.userData.n * .08); c.position.y = c.userData.y + (1 - ease(d)) * 3; c.visible = d > 0 || k === 0; if (k === 0) c.position.y = c.userData.y; }); return g;
  },
  /* risk: an umbrella over a house */
  umbrella() {
    const dome = new T.Group(), n = 8;
    for (let i = 0; i < n; i++) dome.add(mesh(new T.SphereGeometry(1.75, 10, 12, i * Math.PI * 2 / n, Math.PI * 2 / n, 0, Math.PI * .42), i % 2 ? WHITE : NAVY, 0, 0, 0, { side: T.DoubleSide }));
    dome.scale.y = .72; dome.position.y = 2.1;
    const stem = cyl(.045, .045, 3.4, DEEP, 0, 1.75, 0), top = cyl(.02, .06, .3, DEEP, 0, 3.5, 0);
    const um = group(dome, stem, top); um.position.set(.12, 0, -.1); um.rotation.z = -.1;
    const roof = new T.Shape(); roof.moveTo(-.68, 0); roof.lineTo(.68, 0); roof.lineTo(0, .58);
    const house = group(box(1.1, .82, .95, WHITE, 0, .41, 0, .02), mesh(slab(roof, 1.1, .02), RED, 0, .82, 0), box(.26, .46, .05, NAVY, -.2, .24, .49, .01), box(.26, .24, .05, AMBER, .24, .46, .49, .01)); house.position.set(-.1, 0, .35);
    const rain = new T.Group(); for (let i = 0; i < 26; i++) { const d = cyl(.02, .02, .26, SKY, Math.sin(i * 12.9) * 2.1, 0, Math.cos(i * 7.7) * 1.7, 6); d.castShadow = false; d.userData.p = (i * .37) % 1; d.userData.r = Math.hypot(d.position.x, d.position.z); rain.add(d); }
    const g = group(um, house, rain);
    g.live = (k, t) => { dome.scale.set(.25 + .75 * ease(k), .72 + (1 - ease(k)) * .5, .25 + .75 * ease(k)); rain.visible = k > .5; rain.children.forEach(d => { const f = (d.userData.p + t * .55) % 1, stop = d.userData.r < 1.6 ? 3 : 0; d.position.y = 5 - f * 5; d.visible = d.position.y > stop; }); };
    g.still = () => { rain.visible = false; }; return g;
  },
  /* management: a stamp and the paper it signs */
  stamp() {
    const paper = box(2.5, 2.9, .08, WHITE, 0, .06, .35, .06); paper.rotation.x = -Math.PI / 2; paper.rotation.z = .08;
    const lines = [0, 1, 2, 3].map(i => { const l = box(i === 3 ? 1 : 1.8, .1, .02, PALE, i === 3 ? -.4 : 0, .115, -.65 + i * .3, .03); l.rotation.x = -Math.PI / 2; return l; });
    const mark = print('YES', 1.5, .8, '#d2262c', 210, 800); mark.rotation.set(-Math.PI / 2, 0, .12); mark.position.set(.15, .13, 1.05);
    const tool = group(box(1.45, .3, .95, DEEP, 0, .15, 0, .05), cyl(.16, .3, .55, RED, 0, .55, 0), cyl(.18, .16, .5, RED, 0, 1.05, 0), mesh(new T.SphereGeometry(.4, 32, 24), RED, 0, 1.55, 0));
    const g = group(paper, ...lines, mark, tool); g.mark = mark;
    const pose = d => { tool.position.set(.15 + d * .35, .12 + d * .95, 1.05 - d * .75); tool.rotation.z = -d * .2; };
    pose(1); mark.visible = false;
    g.live = k => { const press = k < .55 ? 1 - ease(k / .55) : ease((k - .55) / .45); pose(press); mark.visible = k > .55; }; g.still = () => { pose(1); mark.visible = true; }; return g;
  },
  /* product portfolio: different products on three steps */
  products() {
    const g = group(box(1.15, .9, 1.2, NAVY, -1.2, .45, 0, .04), box(1.15, 1.45, 1.2, RED, 0, .725, 0, .04), box(1.15, .5, 1.2, AMBER, 1.2, .25, 0, .04));
    const pts = [[0, 0], [.3, 0], [.32, .1], [.32, .75], [.13, 1.05], [.13, 1.3], [0, 1.3]].map(p => new T.Vector2(...p));
    g.add(mesh(new T.LatheGeometry(pts, 32), SKY, 0, 1.45, 0), cyl(.15, .15, .14, DEEP, 0, 2.8, 0), cyl(.325, .325, .34, WHITE, 0, 1.85, 0));
    g.add(cyl(.3, .3, .85, RED, -1.2, 1.33, 0), cyl(.305, .305, .3, WHITE, -1.2, 1.33, 0), cyl(.26, .3, .06, PALE, -1.2, 1.78, 0), box(.72, .95, .4, NAVY, 1.2, .98, 0, .03), box(.73, .3, .41, WHITE, 1.2, 1.05, 0, .01)); return g;
  },
  /* promotions: a sale sign */
  sale() {
    const s = new T.Shape(); for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16, r = i % 2 ? 1.18 : 1.36; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    const t = print('−20%', 2.1, .9, '#fff', 185); t.position.set(0, 2.15, .15);
    return group(mesh(slab(s, .24), RED, 0, 2.15, 0), t, box(.16, 1.2, .12, NAVY, 0, .55, -.02, .02), cyl(.75, .85, .14, NAVY, 0, .07, 0));
  },
  /* forecasts: a telescope */
  telescope() {
    const tube = group(cyl(.36, .36, 1.5, NAVY, 0, 0, 0), cyl(.44, .44, .3, AMBER, 0, .85, 0), cyl(.27, .27, .9, WHITE, 0, -1.1, 0), cyl(.32, .32, .16, AMBER, 0, -1.6, 0), cyl(.36, .36, .02, SKY, 0, 1.01, 0)); tube.rotation.z = -1.08; tube.position.y = 2.45;
    const g = group(tube, mesh(new T.SphereGeometry(.2, 20, 16), RED, 0, 2.05, 0));
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + .5, l = cyl(.06, .08, 2.2, RED, 0, 0, 0, 12), e = new T.Vector3(Math.cos(a) * .95, 0, Math.sin(a) * .95), top = new T.Vector3(0, 2.05, 0); l.position.copy(e).add(top).multiplyScalar(.5); l.scale.y = e.distanceTo(top) / 2.2; l.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), top.clone().sub(e).normalize()); g.add(l); }
    return g;
  },
  /* dashboards: a screen with panels */
  screen() {
    const g = group(box(3.4, 2.2, .18, DEEP, 0, 2.05, 0, .12), box(3.14, 1.94, .04, WHITE, 0, 2.05, .1, .05), box(.4, .8, .16, NAVY, 0, .6, -.05, .02), box(1.5, .12, .9, NAVY, 0, .06, 0, .04));
    [[-.98, 2.5, .95, .82, RED], [.52, 2.5, 1.85, .82, SKY], [-.52, 1.55, 1.85, .78, NAVY], [.98, 1.55, .95, .78, AMBER]].forEach(([x, y, w, h, c]) => g.add(box(w, h, .1, c, x, y, .16, .06))); return g;
  },
  /* oil and gas: barrels and a pump */
  barrels() {
    const barrel = (c, x, z) => { const b = group(cyl(.52, .52, 1.4, c, 0, .7, 0)); [.05, .48, .92, 1.36].forEach(y => { const r = mesh(new T.TorusGeometry(.52, .035, 10, 40), c, 0, y, 0); r.rotation.x = Math.PI / 2; b.add(r); }); b.add(cyl(.1, .1, .05, WHITE, .22, 1.42, .1)); b.position.set(x, 0, z); return b; };
    const drop = mesh(new T.LatheGeometry([[0, 0], [.2, .04], [.3, .2], [.27, .4], [.12, .68], [0, .92]].map(p => new T.Vector2(...p)), 32), DEEP, 0, 0, 0, { roughness: .25 }); drop.position.set(-.02, 3, 0);
    const up = barrel(AMBER, 0, 0); up.position.y = 1.44; return group(barrel(NAVY, -.6, 0), barrel(RED, .6, 0), up, drop);
  },
  /* contact: an envelope */
  envelope() {
    const flap = new T.Shape(); flap.moveTo(-1.62, 1.05); flap.lineTo(1.62, 1.05); flap.lineTo(.12, -.18); flap.quadraticCurveTo(0, -.28, -.12, -.18);
    const e = group(box(3.4, 2.2, .2, WHITE, 0, 0, 0, .1), mesh(slab(flap, .08, .02), PALE, 0, 0, .13), cyl(.32, .32, .1, RED, 0, -.12, .2)); e.children[2].rotation.x = Math.PI / 2;
    e.position.y = 1.35; e.rotation.set(-.12, 0, .07); return group(e);
  },
  /* the logo: a pencil whose body is three bars */
  pencil() {
    const bars = [[-.42, 1.25, NAVY], [0, 1.75, RED], [.42, 2.3, AMBER]].map(([x, h, c]) => { const b = cyl(.225, .225, h, c, x, 1.32 + h / 2, 0, 6); b.rotation.y = Math.PI / 6; return b; });
    const cone = cyl(.66, .2, .86, WOOD, 0, .82, 0, 6), tip = cyl(.2, .01, .4, DEEP, 0, .2, 0, 6); cone.scale.z = tip.scale.z = .5; cone.rotation.y = tip.rotation.y = Math.PI / 6;
    return group(...bars, cone, tip);
  },
};

/* ---------- shared set-up ---------- */
export function lights(scene, size = 14) {
  scene.add(new T.HemisphereLight(0xffffff, 0xc4d4e4, 1.95));
  const sun = new T.DirectionalLight(0xffffff, 1.45); sun.position.set(-1, 17, 13); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 50 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
  scene.add(sun, sun.target); return sun;
}
export function renderer(canvas, alpha = true) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: false }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.setPixelRatio(Math.min(devicePixelRatio, 2)); return r;
}
export const VIEW = new T.Vector3(1, .86, 1).normalize();
export { T };

/* ---------- the honeycomb ---------- */
const ORDER = ['tag', 'shop', 'truck', 'coins', 'umbrella', 'stamp'], TURN = Math.PI / 4;
export function world(canvas) {
  const gl = renderer(canvas), scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 120);
  const sun = lights(scene), R = 3.42, D = 6.02;
  /* clockwise as seen by the camera, the first one at the back left */
  const spot = i => { const a = (-165 + i * 60) * Math.PI / 180 + Math.PI / 12 * 0; return new T.Vector3(D * Math.cos(a + Math.PI / 12), 0, D * Math.sin(a + Math.PI / 12)); };
  const front = new T.Vector3(1, 0, 1).normalize(), right = new T.Vector3(1, 0, -1).normalize();
  const hexTile = (p, top) => { const g = group(cyl(R, R, .5, top, 0, -.25, 0, 6), cyl(R * .995, R * .9, .5, DEEP, 0, -.75, 0, 6)); g.position.copy(p); scene.add(g); return g; };
  const places = ORDER.map((name, i) => {
    const p = spot(i), tile = hexTile(p, 0xf7fafc), o = OBJECTS[name](), s = { coins: 1.12, umbrella: .86, stamp: 1.1 }[name] || 1.08, deep = { umbrella: .5, stamp: -1.2 }[name] ?? -.7;
    o.scale.setScalar(s); at(o, front.x * deep - right.x * .35, 0, front.z * deep - right.z * .35, TURN); tile.add(o);
    const mats = new Set(); tile.traverse(m => m.material?.userData?.full && mats.add(m.material));
    const basic = []; tile.traverse(m => m.material?.isMeshBasicMaterial && basic.push(m));
    return { p, tile, o, mats: [...mats], basic, k: 0, was: -1 };
  });
  const mid = hexTile(new T.Vector3(), 0xf7fafc), logo = OBJECTS.pencil();
  /* the line: in front of each object, then into the middle */
  const nodes = places.map(x => x.p.clone().addScaledVector(front, 1.55).addScaledVector(right, 1.5)), start = nodes[0].clone().addScaledVector(right, -4.4).addScaledVector(front, .2);
  const curve = new T.CatmullRomCurve3([start, ...nodes, new T.Vector3(.4, 0, .4)], false, 'centripetal'), LEN = 720;
  const line = mesh(new T.TubeGeometry(curve, LEN, .085, 8), new T.MeshStandardMaterial({ color: RED, roughness: .6 })); line.position.y = .03; line.castShadow = false; scene.add(line);
  const arc = [0]; { let last = curve.getPoint(0); for (let i = 1; i <= LEN; i++) { const q = curve.getPoint(i / LEN); arc.push(arc[i - 1] + q.distanceTo(last)); last = q; } }
  const where = d => { const x = d * LEN, i = Math.min(LEN - 1, Math.floor(x)); return (arc[i] + (arc[i + 1] - arc[i]) * (x - i)) / arc[LEN]; };
  const stop = nodes.map((_, i) => where((i + 1) / 7)); /* how much of the line lies before each place */
  logo.scale.setScalar(1.05); scene.add(logo);

  const target = new T.Vector3(), want = { at: 0 }, now = { at: 0 }; let w = 1, h = 1, wide = true, seen = true, last = 0, dirty = true;
  const size = () => { const r = canvas.getBoundingClientRect(); if (!r.width) return; w = r.width; h = r.height; wide = w > 820; gl.setSize(w, h, false); dirty = true; };
  new ResizeObserver(size).observe(canvas); size();
  /* views: 0 all, 1 to 6 one place, 7 all */
  const view = i => (i <= 0 || i >= 7) ? { p: new T.Vector3(0, 0, 0), s: wide ? 19.5 : 23, all: 1 } : { p: places[i - 1].p.clone().addScaledVector(front, -.2).setY(1.1), s: wide ? 9.4 : 11, all: 0 };
  const marks = [];
  function draw(ms) {
    requestAnimationFrame(draw); if (!seen) return;
    const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t;
    now.at += (want.at - now.at) * (1 - Math.exp(-dt * 6)); if (Math.abs(want.at - now.at) < .0004) now.at = want.at;
    const v = now.at, i = Math.floor(v), f = ease(clamp((v - i - .12) / .76)), a = view(i), b = view(i + 1);
    target.lerpVectors(a.p, b.p, f); const sz = a.s + (b.s - a.s) * f + Math.sin(f * Math.PI) * (a.all || b.all ? 0 : 2.2), all = a.all + (b.all - a.all) * f;
    /* the object stands right of the words on a wide screen, above them on a phone */
    const asp = w / h, half = wide ? sz / 2 : sz / 2 / Math.min(asp, .62) * .62, H = wide ? half : half * 1.15, W = H * asp, dx = wide ? -W * (.36 - .02 * all) : 0, dy = wide ? 0 : -H * (all ? .3 : .3);
    cam.left = -W + dx; cam.right = W + dx; cam.top = H + dy; cam.bottom = -H + dy; cam.position.copy(target).addScaledVector(VIEW, 50); cam.lookAt(target); cam.updateProjectionMatrix();
    /* the pencil's place: at view n it has just reached department n */
    const path = [0.02, ...stop, 1], g = clamp(v, 0, 7), j = Math.min(6, Math.floor(g)), done = path[j] + (path[j + 1] - path[j]) * ease(clamp((g - j) / .8));
    line.geometry.setDrawRange(0, Math.floor(done * LEN) * 8 * 6);
    const q = curve.getPointAt(clamp(done)), moving = Math.abs(want.at - now.at) > .01; logo.position.copy(q); logo.position.y = .06 + (moving ? 0 : 0);
    const fin = clamp((g - 6.45) / .5); logo.rotation.set(0, TURN, 0); logo.rotateZ(-.34 * (1 - ease(fin))); logo.rotateX(-.12 * (1 - ease(fin))); logo.scale.setScalar(1.05 + .35 * ease(fin));
    places.forEach((x, n) => {
      const k = clamp((done - stop[n] + .035) / .035), e = x.k += (k - x.k) * (1 - Math.exp(-dt * 5)); x.o.live?.(e < .002 ? 0 : e, t); x.tile.position.y = -.0;
      if (Math.abs(e - x.was) > .002) { x.was = e; x.mats.forEach(m => m.color.lerpColors(CLAY, m.userData.full, ease(clamp(e * 1.3)))); x.basic.forEach(m => { m.material.opacity = ease(e); }); }
    });
    gl.render(scene, cam);
    marks.forEach(([el, n]) => { const p = (n < 6 ? places[n].p.clone().addScaledVector(front, 2.1) : new T.Vector3(2, 0, 2)).setY(.2).project(cam); el.style.transform = `translate(-50%,-50%) translate(${(p.x + 1) / 2 * w}px,${(1 - p.y) / 2 * h}px)`; });
  }
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(canvas);
  requestAnimationFrame(draw); sun.target.position.set(0, 0, 0);
  return {
    go: (x, jump) => { want.at = clamp(x, 0, 7); if (jump) now.at = want.at; },
    pin: (el, n) => marks.push([el, n]),
    answer: (price, yes) => { places[0].o.number.write(price); places[5].o.mark.write(yes ? 'YES' : 'NO'); places[5].k = 0; },
    hit: (x, y) => { const c = canvas.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((x - c.x) / c.width * 2 - 1, 1 - (y - c.y) / c.height * 2), cam); const h = ray.intersectObjects(places.map(p => p.tile), true)[0]; if (!h) return -1; return places.findIndex(p => { let o = h.object; while (o) { if (o === p.tile) return true; o = o.parent; } }); },
  };
}

/* one object as a picture, for source/stills.cjs */
export function still(canvas, name, zoom = 1) {
  const gl = renderer(canvas), scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 100); lights(scene, 6); gl.setPixelRatio(1); gl.setSize(canvas.width, canvas.height, false);
  const g = new T.Group(); g.add(OBJECTS[name]()); g.children[0].still?.(); g.children[0].rotation.y = TURN - .22; scene.add(g);
  const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .16 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  cam.position.copy(VIEW).multiplyScalar(40); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const b = new T.Box3(), v = new T.Vector3(); g.updateMatrixWorld(true);
  g.traverseVisible(m => { const p = m.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse)); });
  const c = b.getCenter(new T.Vector3()), s = Math.max(b.max.x - b.min.x, b.max.y - b.min.y) / 2 * 1.16 / zoom;
  Object.assign(cam, { left: c.x - s, right: c.x + s, top: c.y + s, bottom: c.y - s }); cam.updateProjectionMatrix(); scene.add(floor);
  gl.render(scene, cam);
  /* the shadow fades out before the edge of the picture */
  const out = document.createElement('canvas'), n = out.width = out.height = canvas.width, x = out.getContext('2d'), side = (...a) => { const f = x.createLinearGradient(...a); f.addColorStop(0, '#0000'); f.addColorStop(1, '#000'); x.fillStyle = f; x.fillRect(0, 0, n, n); };
  x.drawImage(canvas, 0, 0); x.globalCompositeOperation = 'destination-in'; const e = n * .06; side(0, 0, e, 0); side(n, 0, n - e, 0); side(0, n, 0, n - e); side(0, 0, 0, e); return out.toDataURL('image/webp', .88);
}
