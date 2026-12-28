/* Pencil Analytics website: the movement. Plain JavaScript, nothing to install. Every part starts only where its element exists. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const root = document.documentElement, back = root.dir === 'rtl'; /* Arabic runs from right to left */
/* the words that this file writes. All others are in the page */
const SAY = {
  en: { insight: 'Business insight', why: 'Why it matters', how: 'How it works', raise: 'Explain each part', lower: 'Lower the boxes and make the picture larger', larger: 'Larger picture', all: 'All chapters', of: (name, n, all) => `${name}, ${n} of ${all}`, chapters: 'Chapters', sections: 'Sections of this chapter', timeline: 'Timeline', tabs: 'Subjects', jump: 'Jump to any part', shut: 'Close', on: 'Go on: ', next: 'Next: ', copied: 'Copied', select: 'Select the address above', map: 'Back to the map', to: n => 'Back to ' + n, more: n => 'More in ' + n, down: 'Scroll for details' },
  ar: { insight: 'الخلاصة', why: 'لماذا يهم', how: 'كيف يعمل', raise: 'شرح كل جزء', lower: 'إنزال المربعات وتكبير الصورة', larger: 'تكبير الصورة', all: 'كل الفصول', of: (name, n, all) => `${name}، ${n} من ${all}`, chapters: 'الفصول', sections: 'أقسام هذا الفصل', timeline: 'المسار الزمني', tabs: 'المواضيع', jump: 'الانتقال إلى أي جزء', shut: 'إغلاق', on: 'المتابعة: ', next: 'التالي: ', copied: 'تم النسخ', select: 'العنوان مكتوب في الأعلى', map: 'العودة إلى الخريطة', to: n => 'العودة إلى ' + n, more: n => 'المزيد في ' + n, down: 'مرّر للتفاصيل' },
}[root.lang];

/* light and dark: a circle that opens from the logo */
$('#brand').onclick = () => {
  const flip = () => {
    const dark = root.dataset.theme !== 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.paTheme = dark ? 'dark' : 'light'; } catch (e) { /* private window: not remembered */ }
  };
  if (!document.startViewTransition || calm.matches) return flip();
  const b = $('#brand svg').getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  document.startViewTransition(flip).ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`] },
    { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
};

/* a mark that slides under the chosen one, and under the one pointed at in the menu */
function slide(box, current) {
  const mark = document.createElement('span');
  mark.className = 'mark';
  box.prepend(mark);
  const to = (el, glide = true) => { mark.style.transition = glide ? '' : 'none'; mark.hidden = !el; if (el) { mark.style.width = el.offsetWidth + 'px'; mark.style.transform = `translateX(${el.offsetLeft}px)`; } };
  const back = () => to(current());
  const place = new ResizeObserver(() => to(current(), false));
  [box, ...box.children].forEach(el => place.observe(el));
  return { to, back };
}
const menu = $('#menu'), open = $('#open');
const menuMark = slide(menu, () => $('[aria-current]', menu));
$$('a', menu).forEach(a => a.onpointerenter = () => menuMark.to(a));
menu.onpointerleave = menuMark.back;
const show = on => { menu.classList.toggle('show', on); open.setAttribute('aria-expanded', on); };
open.onclick = () => show(!menu.classList.contains('show'));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('show')) { show(false); open.focus(); } });
document.addEventListener('click', e => { if (!e.target.closest('.top') || e.target.closest('#menu a')) show(false); });

/* one scroll from start to end: the dots go from object to object and the words follow */
const story = $('#story'), scene = $('.scene', story), steps = $$('.step', story), way = $('.way', story), links = $$('a', menu), LAST = steps.length - 1, BAR = 68;
const wide = matchMedia('(min-width:821px)');
/* the home page has a grand map: every subject opens from it and leads back to it. The page of the cell has none */
const MAP = steps.findIndex(s => s.dataset.dots === 'atlas'), isHub = k => steps[k]?.classList.contains('hub');
steps.forEach(s => { const h = $('h1,h2', s), text = h.textContent; h.setAttribute('aria-label', text); h.innerHTML = text.split(' ').map((w, n) => `<i aria-hidden="true" style="--n:${n}">${w}</i>`).join(' '); });
const parts = steps.map(s => $$('.parts li', s).map(li => ({ name: $('b', li).textContent, line: $('span', li).textContent, more: $('p', li).textContent, did: li.dataset.did || li.dataset.short, tools: li.dataset.tools?.split(', ') || [], why: li.dataset.why })));
/* the boxes that explain a part: how it works or what was done, with its tools, and why it matters */
const box = (cls, title, text, tools = []) => { const el = document.createElement('div'); el.className = 'box' + cls; const h = el.appendChild(document.createElement('b')); h.textContent = title; tools.forEach(t => { el.appendChild(document.createElement('small')).textContent = t; }); el.appendChild(document.createElement('span')).textContent = text; return el; };
const INSIGHT = SAY.insight, WHY = SAY.why, chosen = steps.map(() => 0);
/* they stand under the picture, all of them, also in a short window. On a phone the parts take turns, until a user chooses one */
const broad = matchMedia('(min-width:821px) and (min-height:600px),(min-width:700px) and (min-height:900px)'), boxes = steps.map((s, k) => {
  if (!parts[k][0]?.why) return; const row = s.appendChild(document.createElement('div')); row.className = 'boxes';
  parts[k].forEach((p, n) => { const col = row.appendChild(document.createElement('div')); col.className = 'col'; col.append(box('', s.dataset.did || p.name, p.did, p.tools), box(' why', s.dataset.did ? INSIGHT : WHY, p.why)); col.onpointerenter = e => { if (e.pointerType === 'mouse') { clearInterval(turns); dots.show(n + 1); } }; col.onpointerleave = () => dots.later(); col.onclick = e => { e.stopPropagation(); card.open(n); }; });
  row.style.setProperty('--cols', parts[k].length); row.classList.toggle('many', parts[k].length > 5); $$('.box:not(.why) b', row).forEach((b, n) => { b.dataset.part = parts[k][n].name; });
  const lever = (home, cls, on) => { const b = home.appendChild(document.createElement('button')); b.className = cls; b.innerHTML = '<span></span><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 9l5-5 5 5"/></svg>'; b.onclick = e => { e.stopPropagation(); raise(on); }; return b; };
  lever(s, 'raise', true).firstChild.textContent = SAY.raise; const down = lever(row, 'lower', false); down.title = SAY.larger; down.setAttribute('aria-label', SAY.lower); return row;
});
const boxed = k => !boxes[k]?.offsetHeight ? 0 : broad.matches ? -1 : chosen[k] + 1, choosePart = (k, n) => { chosen[k] = n; if (boxes[k]) $$('.col', boxes[k]).forEach((c, i) => c.classList.toggle('chosen', i === n)); };
boxes.forEach((b, k) => b && choosePart(k, 0));
/* the boxes are up from the part marked data-boxes on. A small button raises or lowers them, and then every part follows that choice */
const FROM = steps.findIndex(s => s.dataset.boxes), stand = on => boxes.forEach((b, k) => b && !isHub(k) && steps[k].classList.toggle('boxed', on ?? k >= FROM)); stand();
const raise = on => {
  const own = [...steps[at].children].filter(e => e !== boxes[at] && e.offsetHeight), from = own.map(e => e.getBoundingClientRect()), glide = 'cubic-bezier(.2,.7,.3,1)';
  card.close(); stand(on); dots.refit(); place(); takeTurns();
  if (!calm.matches) {
    own.forEach((e, n) => { const to = e.getBoundingClientRect(); if (to.width) e.animate([{ transform: `translate(${from[n].left - to.left}px,${from[n].top - to.top}px)` }, { transform: 'none' }], { duration: 520, easing: glide }); });
    if (on) $$('.col', boxes[at]).forEach((c, n) => c.animate([{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: broad.matches ? n * 45 : 0, easing: glide, fill: 'backwards' }));
  }
  $(on ? '.lower' : '.raise', steps[at]).focus({ preventScroll: true });
};
let turns = 0, byItself = false; const takeTurns = () => { clearInterval(turns); if (calm.matches || !boxes[at]) return; turns = setInterval(() => { if (document.hidden || gliding || boxed(at) < 1 || scene.classList.contains('reading')) return; byItself = true; choosePart(at, (chosen[at] + 1) % parts[at].length); dots.show(chosen[at] + 1); byItself = false; }, 4000); };
const partOf = hash => /^#at-\d+$/.test(hash) ? Math.min(LAST, +hash.slice(4)) : steps.findIndex(s => s.id && '#' + s.id === hash);
const small = $('.small', story); /* only on the page of the cell */
let pos = 0, at = -1, dots, words, leap = null, slip = 0; /* leap: a press on the menu or the timeline, the dots go straight from the picture on screen to the one that was asked for */
/* the timeline: the chapters of the story, under each picture on a wide page and in full at the end of the page. The page of the cell has none */
const chapters = steps.flatMap((s, k) => s.dataset.chapter ? [{ name: s.dataset.chapter, from: k }] : []); chapters.forEach((c, n) => { c.to = (chapters[n + 1]?.from ?? steps.length) - 1; });
/* the page of the cell holds several subjects, each with a tab over the picture. The timeline shows the one on screen */
const panels = steps.flatMap((s, k) => s.dataset.panel ? [{ name: s.dataset.panel, from: k }] : []); panels.forEach((p, n) => { p.to = (panels[n + 1]?.from ?? steps.length) - 1; p.chapters = chapters.filter(c => c.from >= p.from && c.from <= p.to); });
/* a subject is a short page of its own: only its parts can be scrolled, and beyond its last part, or before its first, stands the map */
/* a subject with many topics opens on a view of all of them. Each topic, of one or two parts, leads back to that view */
panels.forEach(p => { if (p.from === 0 || !isHub(p.from)) return; p.topics = []; for (let k = p.from + 1; k <= p.to; k++) if (!('more' in steps[k].dataset)) p.topics.push(k); });
const zones = MAP >= 0 ? panels.flatMap(p => p.topics ? [{ from: p.from, to: p.from, home: MAP, topics: p.topics }, ...p.topics.map((k, n) => ({ from: k, to: (p.topics[n + 1] ?? p.to + 1) - 1, home: p.from }))] : [{ from: p.from, to: p.to, home: MAP }]) : [{ from: 0, to: LAST }], seen = new Set(), zoneOf = k => zones.find(z => k >= z.from && k <= z.to) || zones[0]; let zone = zones[0], home;
const next = (k, d) => { const z = zoneOf(k); if (k > LAST) return d < 0 ? z.to : k; const n = k + d; return n >= z.from && n <= z.to ? n : z !== zones[0] ? d > 0 && z.topics?.find(t => !seen.has(t)) || z.home : n < z.from ? z.from : LAST + 1; };
const panel = k => panels.find(p => k >= p.from && k <= p.to) || { from: 0, to: LAST, chapters }; let tabs, tabbed;
const over = (k = at) => tabs?.offsetHeight ? tabs.offsetHeight + 8 : home && !wide.matches && (innerWidth < 600 || isHub(k)) && zoneOf(k) !== zones[0] ? innerHeight < 650 ? 40 : 46 : 0; /* the room that the tabs take from the picture */
const roomy = matchMedia('(min-width:821px) and (min-height:600px)'), foot = () => chapters.length && roomy.matches ? 40 : 0;
const key = (box, text, k, cls = '') => { const b = box.appendChild(document.createElement('button')); b.textContent = text; b.className = cls; b.onclick = () => lead(k); return b; };
let subs, picker, pick, inside = -1; const choose = on => { if (picker) { picker.classList.toggle('show', on); pick.setAttribute('aria-expanded', on); } };
/* the sections of the chapter on screen: in a row on a wide page, in a list that opens on a small one */
const sections = i => {
  const n = chapters.findIndex(c => i >= c.from && i <= c.to), c = chapters[n]; if (!c) return; const list = panel(i).topics || Array.from({ length: c.to - c.from + 1 }, (_, k) => c.from + k), here = list.filter(k => k <= i).length - 1;
  if (n !== inside) {
    inside = n; subs.replaceChildren(); picker.innerHTML = `<h3>${c.name}</h3><div></div>`; c.subs = [];
    for (const k of list) c.subs.push([list.length > 1 && key(subs, steps[k].dataset.short || steps[k].dataset.name, k), key(picker.lastChild, steps[k].dataset.name, k)]);
    if (panels.length) { const row = picker.appendChild(document.createElement('div')); row.className = 'others'; panels.forEach(p => key(row, p.name, p.from)); } zoneOf(i) === zones[0] ? key(picker, SAY.all, steps.length, 'chapters') : key(picker, SAY.map, MAP, 'chapters');
  }
  c.subs.forEach((pair, k) => pair.forEach(b => b && (k === here ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')))); pick.textContent = here >= 0 && list.length > 1 ? SAY.of(c.name, here + 1, list.length) : c.name;
};
if (chapters.length) {
  story.classList.add('lined'); const line = way.appendChild(document.createElement('nav')); line.className = 'line'; line.setAttribute('aria-label', SAY.chapters); chapters.forEach(c => { c.key = key(line, c.name, c.from); });
  subs = way.insertBefore(document.createElement('nav'), line); subs.className = 'subs'; subs.setAttribute('aria-label', SAY.sections);
  picker = scene.appendChild(document.createElement('nav')); picker.className = 'picker'; picker.setAttribute('aria-label', SAY.sections); picker.onclick = e => e.stopPropagation();
  pick = key(way, '', 0, 'all'); pick.setAttribute('aria-expanded', 'false'); pick.onclick = e => { e.stopPropagation(); choose(!picker.classList.contains('show')); if (picker.classList.contains('show')) card.close(); };
  document.addEventListener('click', () => choose(false)); document.addEventListener('keydown', e => { if (e.key === 'Escape' && picker.classList.contains('show')) { choose(false); pick.focus(); } });
  const end = document.createElement('nav'); end.className = 'times'; end.setAttribute('aria-label', SAY.timeline); $('footer').prepend(end); end.innerHTML = `<h2>${SAY.jump}</h2><ol></ol>`;
  (panels.length ? panels.map(p => p.chapters.length > 1 ? { ...p, own: p.chapters.map(c => c.from) } : p) : chapters).forEach(c => { const li = $('ol', end).appendChild(document.createElement('li')); key(li, c.name, c.from, 'chapter'); if (c.own) c.own.forEach(k => key(li, steps[k].dataset.chapter, k)); else if (c.to > c.from) for (let k = c.from; k <= c.to; k++) key(li, steps[k].dataset.name, k); });
  if (panels.length && MAP < 0) { tabs = scene.appendChild(document.createElement('nav')); tabs.className = 'tabs'; tabs.setAttribute('aria-label', SAY.tabs); panels.forEach(p => { p.key = key(tabs, p.name, p.from); }); }
}
/* the map and the view of a subject on a wide page: the pictures stand in a row, each over its name and one line, and a press opens it */
if (MAP >= 0) {
  const roomyMap = matchMedia('(min-width:821px) and (min-height:600px)'), hubs = steps.map((_, k) => k).filter(isHub), lay = () => hubs.forEach(k => steps[k].classList.toggle('boxed', roomyMap.matches));
  hubs.forEach(k => {
    const plan = boxes[k] = steps[k].appendChild(document.createElement('div')), topics = panels.find(p => p.from === k)?.topics; plan.className = 'boxes plan'; plan.style.setProperty('--cols', parts[k].length);
    $$('.parts li', steps[k]).forEach((li, n) => { const p = parts[k][n], to = p.to = topics ? topics[n] : partOf('#' + li.dataset.to), col = plan.appendChild(document.createElement('div')), own = topics ? [to] : panels.find(q => q.from === to).topics || [to]; col.className = 'col'; col.appendChild(document.createElement('p')).textContent = p.line; Object.defineProperties(p, { done: { get: () => own.every(t => seen.has(t)) }, hint: { get: () => parts[k].find(q => !q.done) === p } }); col.onpointerenter = e => { if (e.pointerType === 'mouse') dots.show(n + 1); }; col.onpointerleave = () => dots.later(); col.onclick = () => lead(to); });
    if (topics) Dots.OBJECTS[steps[k].dataset.dots] = Dots.gather(topics.map(t => steps[t].dataset.dots)); if (topics) for (const set of [Dots.FLOORS, Dots.SIGNS]) set[steps[k].dataset.dots] = set[steps[topics[0]].dataset.dots];
  });
  roomyMap.addEventListener('change', lay); lay(); panels.slice(1).forEach(p => { for (let k = p.from; k <= p.to; k++) steps[k].classList.add('deep'); });
  home = key(scene, '', MAP, 'back'); home.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H3M7 4L3 8l4 4"/></svg><span></span>'; home.onclick = () => lead(zoneOf(at).home); home.hidden = true;
}
/* where the words of the part on screen stand, so no dots run through them */
const place = () => { const top = scene.getBoundingClientRect().top, shift = new DOMMatrix(getComputedStyle(steps[at]).transform).f, all = [...steps[at].children].map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width), around = k => k.length && [Math.min(...k.map(r => r.left)) - 14, Math.min(...k.map(r => r.top)) - top - shift - 14, Math.max(...k.map(r => r.right)) + 14, Math.max(...k.map(r => r.bottom)) - top - shift + 8], own = b => all.filter(([e]) => e.classList.contains('boxes') === b).map(([, r]) => r); words = [around(own(false)), around(own(true))].filter(Boolean); };
const length = () => innerHeight * (wide.matches ? .95 : .85);
/* the places where the page stands still: one for each object, and the end of the page */
const END = LAST + 1, stop = k => k > LAST ? root.scrollHeight - innerHeight : story.offsetTop - BAR + (k - zone.from) * length(), near = () => zone === zones[0] && scrollY > (stop(zone.to) + stop(END)) / 2 ? END : Math.min(zone.to, Math.max(zone.from, zone.from + Math.round((scrollY - stop(zone.from)) / length())));
const tall = () => { story.style.height = innerHeight - BAR + (zone.to - zone.from) * length() + 'px'; $('footer').hidden = zone !== zones[0]; }, enter = k => { zone = zoneOf(k); tall(); };
const drift = () => leap ? leap.drift + Math.sign(leap.to - leap.from) * leap.f : pos + slip; /* the stream runs on by one part, however far a leap goes */
const measure = () => { const k = near(), first = at < 0; tall(); at = -1; if (!first && !gliding && k) scrollTo({ top: stop(k), behavior: 'instant' }); read(); };
const word = [...$('button', way).childNodes].find(n => n.nodeType === 3 && n.data.trim()), NEXT = word.data; let asking = 0;
/* the words for a step that leads back, or to the second part of a topic */
const saying = (to, from) => to === MAP ? SAY.map : isHub(to) ? SAY.more(steps[to].dataset.name) : to === from + 1 && 'more' in steps[to].dataset ? SAY.down : '';
function read() {
  pos = leap ? leap.f < .5 ? leap.from : leap.to : Math.min(zone.to, Math.max(zone.from, zone.from + (scrollY - stop(zone.from)) / length())); dots?.wake(); { const p = MAP < 0 ? panel(Math.round(pos)) : zone; way.style.setProperty('--at', Math.min(1, Math.max(0, (pos - p.from) / (p.to - p.from || 1)))); }
  const i = Math.round(pos); if (i === at) return; const first = at < 0; if (!first) card.close(); at = i;
  steps.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('gone', k < i); });
  const z = zoneOf(i), deep = z !== zones[0], onward = $('button', way); if (MAP >= 0 && deep) seen.add(z.topics ? -1 : z.from);
  const on = next(i, 1), said = deep && saying(on, i); onward.style.visibility = on > LAST ? 'hidden' : ''; way.classList.toggle('last', !!said); if (on <= LAST) { word.data = said ? '' : NEXT; $('span', way).textContent = said || steps[on].dataset.short || steps[on].dataset.name; }
  if (home) { home.hidden = !deep; if (deep) home.lastChild.textContent = z.home === MAP ? SAY.map : SAY.to(steps[z.home].dataset.name); }
  if (MAP >= 0) { clearTimeout(asking); way.classList.remove('ask'); if (i !== MAP) asking = setTimeout(() => way.classList.add('ask'), 3000); }
  scene.classList.toggle('mapped', isHub(i)); const own = panel(i); if (panels.length && own !== tabbed) {
    tabbed = own; way.classList.toggle('alone', own.chapters.length < 2); small?.classList.toggle('away', own !== panels[0]); chapters.forEach(c => { c.key.hidden = !own.chapters.includes(c); });
    if (tabs) panels.forEach(p => p === own ? p.key.setAttribute('aria-current', 'true') : p.key.removeAttribute('aria-current')); const b = own.key; tabs?.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - tabs.clientWidth / 2, behavior: first || calm.matches ? 'instant' : 'smooth' });
  }
  chapters.forEach(c => { const on = i >= c.from && i <= c.to; c.key.style.setProperty('--f', i > c.to ? 1 : on ? (i - c.from + 1) / (c.to - c.from + 1) : 0); on ? c.key.setAttribute('aria-current', 'true') : c.key.removeAttribute('aria-current'); });
  sections(i); if (boxes[i]) choosePart(i, 0); takeTurns();
  let here = MAP >= 0 && links.find(a => partOf(a.getAttribute('href')) === MAP); links.forEach(a => { const k = partOf(a.getAttribute('href')); if (k >= 0 && k <= i && panel(k) === panel(i)) here = a; }); if (here) links.forEach(a => a === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); menuMark.back(); place(); setTimeout(place, 900);
}

/* one gesture, one object: a wheel, a trackpad, a finger or a key moves exactly one object on, however hard it was,
   and the next gesture counts once that object stands */
let gliding = 0, rush = false, then = -1, goal = 0, arrived = 0, tidying = 0, finger = null, touching = false;
const lead = (k, jump) => {
  goal = k = Math.min(END, Math.max(0, k)); card.close(); choose(false); const now = jump || calm.matches;
  if (gliding && !now) { rush = true; then = k; return; } /* pressed while the dots still move: they finish soon, then go on */
  cancelAnimationFrame(gliding); gliding = 0; leap = null; rush = false; then = -1;
  const cross = k <= LAST && zoneOf(k) !== zone, here = near(), from = scrollY, far = cross ? 0 : stop(k) - from; if (cross && !jump) keepWay(k); const land = () => { gliding = 0; rush = false; arrived = performance.now(); const next = then; then = -1; if (next >= 0 && next !== k) lead(next); };
  if (now || !cross && Math.abs(far) < 2) { if (cross) enter(k); scrollTo({ top: stop(k), behavior: 'instant' }); if (cross) read(); return land(); }
  const time = cross || Math.abs(k - here) > 1 ? 1150 : 940; let u = 0, last = 0;
  /* the scene stands still inside the story, so only the way to or from the foot of the page has to be scrolled */
  const [top, low] = here === END ? [from, stop(zone.to)] : k === END ? [stop(zone.to), stop(END)] : [from, from];
  if (time > 940) leap = { from: Math.min(zone.to, here), to: k === END ? zone.to : k, f: 0, drift: pos + slip };
  const go = t => {
    u = Math.min(1, u + (last ? Math.min(50, t - last) : 0) / time * (rush ? 2.5 : 1)); last = t; const e = u * u * (3 - 2 * u);
    if (!leap) scrollTo({ top: from + far * e, behavior: 'instant' });
    else if (u < 1) { leap.f = u; if (top !== low) scrollTo({ top: top + (low - top) * e, behavior: 'instant' }); read(); }
    else { leap.f = 1; const on = drift(), to = leap.to; leap = null; slip = on - to; if (cross) enter(k); scrollTo({ top: stop(k), behavior: 'instant' }); read(); }
    if (u < 1) gliding = requestAnimationFrame(go); else land();
  };
  gliding = requestAnimationFrame(go);
};
const forming = () => gliding || performance.now() < arrived + 350, step = d => forming() || lead(next(near(), d)), held = () => (window.visualViewport?.scale ?? 1) < 1.02;
const own = e => { const c = e.target.closest?.('.detail,.picker,.menu.show'); return c && c.scrollHeight > c.clientHeight + 2; };
let lastT = 0, lastD = 0, sum = 0;
addEventListener('wheel', e => {
  if (!held() || own(e) || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault();
  const d = e.deltaY * [1, 33, innerHeight][e.deltaMode], size = Math.abs(d), pause = e.timeStamp - lastT > 170, grew = size > lastD * 1.5 + 8; lastT = e.timeStamp; lastD = size;
  if (forming()) return;
  if (pause || grew) sum = 0; else if (!sum && !(performance.now() > arrived + 900 && size >= 60)) return; /* a trackpad runs on after the hand has left it */
  if (sum * d < 0) sum = 0; sum += d; if (Math.abs(sum) >= 10) { sum = 0; step(Math.sign(d)); }
}, { passive: false });
addEventListener('touchstart', e => { touching = true; finger = e.touches.length === 1 && held() && !own(e) && !e.target.closest?.('.tabs') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
addEventListener('touchmove', e => {
  if (!finger || e.touches.length > 1) return; if (e.cancelable) e.preventDefault(); const dx = e.touches[0].clientX - finger[0], dy = e.touches[0].clientY - finger[1];
  if (Math.abs(dy) > 22 && Math.abs(dy) > Math.abs(dx)) { finger = [0, NaN]; step(-Math.sign(dy)); }
}, { passive: false });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { if (!e.touches.length) { touching = false; finger = null; tidy(); } });
addEventListener('keydown', e => {
  if (!held() || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.key === ' ' && e.target.closest?.('button,a')) return;
  const by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key], to = e.key === 'Home' ? zone.from : e.key === 'End' ? zone.to : by && next(gliding ? goal : near(), by);
  if (to === undefined) return; e.preventDefault(); if (!e.repeat || !forming()) lead(to);
});
/* a dragged scroll bar may stop between two objects: go on to the nearest one */
const tidy = () => { clearTimeout(tidying); tidying = setTimeout(() => { if (held() && !touching && !gliding && Math.abs(scrollY - stop(near())) > 3) lead(near()); }, 260); };
$('button', way).onclick = () => lead(next(at, 1));
let popped = false;
/* the back button of the browser leads from a subject to the map as well */
const keepWay = k => { if (popped) return popped = false; try { k === MAP || zoneOf(k) === zones[0] ? history.replaceState({ at: k }, '') : history.pushState({ at: k }, ''); } catch (x) { /* a page inside another page */ } };
if (MAP >= 0) addEventListener('popstate', e => { if (location.hash) return; const k = Math.min(LAST, e.state?.at ?? MAP); popped = zoneOf(k) !== zone; lead(k); });
/* the other language opens at the same part */
const tongue = $('.tongue'); if (tongue) tongue.addEventListener('click', () => { tongue.hash = at > 0 ? '#at-' + at : ''; });
/* a link to a part of the page scrolls there */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), k = a ? partOf(a.getAttribute('href')) : -1; if (k < 0) return; e.preventDefault(); lead(k); });
addEventListener('hashchange', () => { const k = partOf(location.hash); if (k >= 0) lead(k, true); });

/* the details of a part. Its button goes to the next part, then on to the next object; scrolling closes it */
const card = (() => {
  const el = scene.appendChild(document.createElement('div')); let on = -1, last;
  el.className = 'detail'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'part');
  el.innerHTML = `<button class="shut" aria-label="${SAY.shut}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button><p class="of"></p><h3 id="part" tabindex="-1"></h3><div class="more"></div><button class="next"><span></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg></button>`;
  const [shut, of, name, more, onward] = el.children;
  const close = refocus => { if (on < 0) return; on = -1; el.classList.remove('show', 'turn'); scene.classList.remove('reading'); dots.keep(0); if (refocus === true) dots.label(last)?.focus({ preventScroll: true }); };
  const open = (n, keys) => {
    if (on === n) return close(); const all = parts[at], turn = on >= 0, to = next(at, 1), after = to <= LAST && { name: zoneOf(at) !== zones[0] && saying(to, at) || SAY.on + steps[to].dataset.name }; on = last = n;
    of.textContent = SAY.of(steps[at].dataset.name, n + 1, all.length); name.textContent = all[n].name; const p = all[n], did = steps[at].dataset.did; clearInterval(turns); choosePart(at, n);
    p.why ? more.replaceChildren(box('', did || SAY.how, p.more, p.tools), box(' why', did ? INSIGHT : WHY, p.why)) : more.textContent = p.more;
    const final = n === all.length - 1; onward.hidden = final && !after; onward.classList.toggle('down', final); onward.firstChild.textContent = final ? after && after.name : SAY.next + all[n + 1].name;
    onward.onclick = e => { e.stopPropagation(); final ? lead(to) : open(n + 1, e.detail === 0); };
    dots.keep(n + 1); el.classList.remove('turn'); if (turn) { void el.offsetWidth; el.classList.add('turn'); } el.classList.add('show'); scene.classList.add('reading'); el.scrollTop = 0; if (keys) name.focus({ preventScroll: true });
  };
  shut.onclick = () => close(true); el.onclick = e => e.stopPropagation(); document.addEventListener('click', () => close()); document.addEventListener('keydown', e => e.key === 'Escape' && close(true));
  return { open, close };
})();

addEventListener('scroll', () => { read(); tidy(); }, { passive: true }); addEventListener('resize', measure); measure();
/* the site opens on the home part, also after a reload. Only an address that names a part, such as #contact, opens there, once */
try { history.scrollRestoration = 'manual'; } catch (x) { /* a page inside another page */ }
const asked = partOf(location.hash); requestAnimationFrame(() => lead(Math.max(0, asked), true));
if (location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch (x) { /* a page inside another page */ }
/* the picture stands beside the words, and its labels keep to its side */
const beside = W => back ? { x: W * .31, left: 6, right: W * .548 } : { x: W * .69, left: W * .452 };
dots = Dots.field($('canvas', story), {
  high: () => 22 + over(), first: panels.map(p => p.from),
  corner: () => small?.offsetWidth && small.offsetTop < 80 && [small.offsetLeft, small.offsetTop + small.offsetHeight, small.offsetLeft + small.offsetWidth],
  scenes: steps.map(s => s.dataset.dots), parts, fine: +story.dataset.fine || 1, opened: (n, keys) => { clearInterval(turns); if (boxed(at) > 0 && chosen[at] !== n) { choosePart(at, n); dots.show(n + 1); } else isHub(at) ? lead(parts[at][n].to) : card.open(n, keys); }, boxed,
  lifted: n => { const row = boxes[at]; if (!row) return; if (n && boxed(at) > 0 && chosen[at] !== n - 1) { choosePart(at, n - 1); if (!byItself) clearInterval(turns); } $$('.col', row).forEach((c, k) => c.classList.toggle('lit', k === n - 1)); }, stream: drift, words: () => words,
  where: () => { if (leap) return [leap.from, leap.to, leap.f]; const i = Math.min(LAST - 1, Math.floor(pos)); return [i, i + 1, Math.min(1, Math.max(0, (pos - i - .22) / .56))]; },
  place: (W, H, k) => {
    if (boxes[k]?.offsetHeight && wide.matches && broad.matches && !steps[k].dataset.did && !isHub(k)) { const free = steps[k].offsetTop + boxes[k].offsetTop - 6; return { ...beside(W), y: free * .465, s: Math.min(W * .45 / 100, (free - 42) / 134) }; }
    if (boxes[k]?.offsetHeight && wide.matches && broad.matches) { const s = steps[k], top = Math.max(...[...s.children].filter(e => e !== boxes[k]).map(e => e.offsetTop + e.offsetHeight)) + s.offsetTop + 14, S = Math.min(isHub(k) ? 6 : 5, (s.offsetTop + boxes[k].offsetTop - top - 18) / 79); return { x: s.offsetLeft + steps[k].parentNode.offsetLeft + s.offsetWidth / 2, y: top + S * 32 + Math.max(0, (s.offsetTop + boxes[k].offsetTop - top - 18 - S * 79) / (isHub(k) ? 1 : 2)), s: S, left: 6, row: s.offsetWidth / 2 / S, low: isHub(k) }; }
    if (isHub(k) && wide.matches) { const top = k === MAP ? 8 : 48, free = steps[k].offsetTop - 26 - top, S = free / 72; return { x: W / 2, y: top + S * 24, s: S, left: 6, row: W * .46 / S, low: true }; } /* a phone on its side */
    if (boxes[k] && !wide.matches) { const T = over(k), top = steps[k].offsetTop - 6; return { x: W / 2, y: T + (top - T) * .47, s: Math.min(W / 122, (top - T - 18) / 146), left: 6, stacked: true }; }
    const T = over(k); return wide.matches ? { ...beside(W), y: (H - 70 - foot() + T) / 2, s: Math.min(W * .45 / 100, (H - 120 - foot() - T * .6) / 118) } : { x: W / 2, y: T ? T + (H * .47 - T) / 2 : H * .245, s: Math.min(W / 122, (H * .42 - T * .8) / 114), left: 6, stacked: true };
  },
});

if ($('#copy')) $('#copy').onclick = () => { const b = $('#copy'); navigator.clipboard.writeText('pencilanalytics@outlook.com').then(() => { b.textContent = SAY.copied; }, () => { b.textContent = SAY.select; }); };
}
