/* Pencil Analytics website: the movement. Plain JavaScript, nothing to install. Every part starts only where its element exists. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const root = document.documentElement;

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

function choice(id, pick) {
  const box = $(id); if (!box) return;
  const bs = $$('button', box), m = slide(box, () => $('[aria-pressed=true]', box));
  bs.forEach((b, i) => b.onclick = () => { bs.forEach(o => o.setAttribute('aria-pressed', o === b)); m.back(); pick(i); });
  pick(bs.findIndex(b => b.getAttribute('aria-pressed') === 'true'));
}

/* the whole site in one file (the draft): the pages are shown by the address after # */
const pages = $$('main[data-page]');
if (pages.length) {
  const go = () => {
    const name = pages.some(p => p.dataset.page === location.hash.slice(1)) ? location.hash.slice(1) : 'index';
    pages.forEach(p => p.hidden = p.dataset.page !== name);
    $$('a', menu).forEach(a => a.getAttribute('href') === '#' + $('main:not([hidden])').dataset.menu ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    menuMark.back(); scrollTo(0, 0);
  };
  addEventListener('hashchange', go); go();
}

/* the front page: scrolling leads one request through six departments. Every figure is worked out here from the example */
const follow = $('#follow');
if (follow) {
  const X = { price: 100, cost: 80, usual: 1000, floor: 92, stock: 1600, limit: 150000 };
  const ASK = [[3, 100], [6, 500], [10, 800]]; /* discount in %, extra units the customer then buys */
  const n = v => Math.round(v).toLocaleString('en-US'), steps = $$('.step', follow), stops = $$('.stops button', follow), put = (k, text, bad) => { const el = $(`[data-say=${k}]`, follow); el.textContent = text; el.classList.toggle('bad', !!bad); };
  let world, price = '94', yes = true, at = -1;
  const ask = k => {
    const [off, extra] = ASK[k], p = X.price * (1 - off / 100), units = X.usual + extra, left = X.stock - units, now = (X.price - X.cost) * X.usual, then = (p - X.cost) * units, owed = p * units;
    const why = [p < X.floor && 'the price is under your floor', left < 0 && 'the stock runs out', then < now && 'the profit falls', owed > X.limit && 'the customer passes the credit limit'].filter(Boolean);
    put('pricing', `The price drops to ${n(p)}. Your floor is ${X.floor}.`, p < X.floor);
    put('sales', `The customer orders ${n(units)} units. The usual order is ${n(X.usual)}.`);
    put('supply', left < 0 ? `You have ${n(X.stock)} units. ${n(-left)} are missing.` : `You have ${n(X.stock)} units, enough for the order.`, left < 0);
    put('finance', then < now ? `Profit falls from ${n(now)} to ${n(then)}.` : `Profit rises from ${n(now)} to ${n(then)}.`, then < now);
    put('risk', `The customer would owe ${n(owed)}. The credit limit is ${n(X.limit)}.`, owed > X.limit);
    yes = !why.length; put('management', yes ? 'Yes. The order earns more and passes no limit.' : `No: ${why.length > 1 ? why.slice(0, -1).join(', ') + ' and ' + why.at(-1) : why[0]}.`, !yes);
    price = n(p); world?.answer(price, yes);
  };
  choice('#askseg', ask);
  const length = () => (follow.offsetHeight - innerHeight + 68) / 7;
  const read = () => {
    if (!follow.offsetHeight) return;
    const v = Math.min(7, Math.max(0, (68 - follow.getBoundingClientRect().top) / length())), i = Math.round(v);
    world?.go(calm.matches ? i : v, calm.matches);
    if (i !== at) { at = i; steps.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('gone', k < i); }); stops.forEach((b, k) => k === i - 1 ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
  };
  const lead = i => scrollTo({ top: scrollY + follow.getBoundingClientRect().top - 68 + i * length() + 1, behavior: calm.matches ? 'auto' : 'smooth' });
  stops.forEach((b, i) => b.onclick = () => lead(i + 1));
  $$('[data-lead]', follow).forEach(b => b.onclick = () => lead(+b.dataset.lead));
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); new ResizeObserver(read).observe(follow);
  const start = () => {
    const c = $('canvas', follow);
    try { world = PA.world(c); } catch (e) { c.remove(); $('.poster', follow).hidden = false; return; }
    world.answer(price, yes); at = -1; read();
    c.onclick = e => { const i = world.hit(e.clientX, e.clientY); if (i >= 0) lead(i + 1); };
    c.onpointermove = e => { if (e.pointerType === 'mouse') c.style.cursor = world.hit(e.clientX, e.clientY) >= 0 ? 'pointer' : ''; };
  };
  read();
  if (window.PA) start(); else { const s = document.createElement('script'); s.src = 'assets/world.js'; s.onload = start; s.onerror = () => { $('.poster', follow).hidden = false; }; document.head.append(s); }
}

/* services: point at a word, see the thing */
const shelf = $('.shelf');
if (shelf) {
  const as = $$('a', shelf), box = $('.thing', shelf); box.innerHTML = as.map(a => `<img alt="" src="${$('img', a).getAttribute('src')}">`).join('');
  const pick = i => [as, [...box.children]].forEach(l => l.forEach((x, k) => x.classList.toggle('on', k === i)));
  as.forEach((a, i) => { a.onpointerenter = a.onfocus = () => pick(i); }); pick(0);
}

/* a service opened from another page */
const openService = id => { const d = document.getElementById(id); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView({ block: 'center' }); } };
if (!pages.length) openService(location.hash.slice(1));
$$('[data-open]').forEach(a => a.addEventListener('click', () => { if (pages.length) setTimeout(() => openService(a.dataset.open), 60); }));

/* the words of three kinds of company */
if ($('#lang')) {
  const W = [
    ['Pricing and portfolio performance', 'A pricing lever in the value creation plan', 'Group commercial excellence', 'Revenue growth management'],
    ['Visibility', 'Portfolio monitoring and a board-ready KPI pack', 'One consolidated view of group performance', 'Margin by market, channel, customer and product'],
    ['Optimisation', 'EBITDA margin through price, mix and cost pass-through', 'Better margin in each operating company', 'Price, mix, promotions and trade terms'],
    ['Synergy', 'One playbook across portfolio companies', 'Shared services across the group', 'A pricing centre of excellence, run locally'],
    ['Governance', 'Controls from day one of the 100-day plan', 'Delegation of authority', 'Approval workflows and leakage control'],
    ['Cost changes', 'Margin at risk', 'A stress test of each company’s margin', 'Inflation recovery'],
    ['Hexagon', 'A toolkit that repeats in each company', 'One platform for the operating companies', 'One source of truth for decisions'],
  ];
  choice('#langseg', i => { $('#lang').innerHTML = W.map(r => `<div><dt>${r[0]}</dt><dd>${r[i + 1]}</dd></div>`).join(''); });
}

/* profit as two piles of coins: every coin is 10 */
const piles = $('#piles');
if (piles) {
  const ids = ['#s-price', '#s-cost', '#s-ela'].map(i => $(i)), sign = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), MAX = 48;
  const coin = i => { const y = 352 - (i % 16) * 20.5, x = 100 + (Math.floor(i / 16) - 1) * 66 + Math.sin(i * 5) * 2; return `<g data-i="${i}"><path d="M${x - 31} ${y}v13a31 11 0 0 0 62 0v-13" fill="#d8871b"/><ellipse cx="${x}" cy="${y}" rx="31" ry="11" fill="#fea52f"/><ellipse cx="${x}" cy="${y}" rx="22" ry="7.5" fill="#ffc163"/></g>`; };
  /* the middle pile fills first, then left, then right */
  const all = Array.from({ length: MAX }, (_, i) => coin(i < 16 ? i + 16 : i < 32 ? i - 16 : i)).join('');
  $$('svg', piles).forEach(s => { s.innerHTML = all; });
  const fill = (el, v) => { $('b', el).textContent = Math.round(v); $$('g', el).forEach((g, i) => { const on = i < Math.round(v / 10); g.style.opacity = +on; g.style.transform = on ? '' : 'translateY(-60px)'; }); };
  const draw = () => {
    const [p, c, e] = ids.map(i => +i.value), S = 1000, K = 760, was = S - K, vol = Math.max(-1, -e * p / 100), now = (S * (1 + p / 100) - K * (1 + c / 100)) * (1 + vol);
    $('output[for=s-price]').textContent = sign(p) + '%'; $('output[for=s-cost]').textContent = sign(c) + '%'; $('output[for=s-ela]').textContent = e.toFixed(1) + '%';
    const [a, b] = $$('.pile', piles); fill(a, was); fill(b, now); $('b', b).style.color = now < was ? 'var(--red)' : '';
    const d = Math.round(now) - was, sold = Math.abs(vol * 100).toFixed(1);
    $('#pilesay').textContent = (d ? `Profit ${d > 0 ? 'rises' : 'falls'} by ${Math.abs(d)}` : 'Profit stays the same') + (vol ? `, and you sell ${sold}% ${vol < 0 ? 'less' : 'more'}.` : '.');
  };
  ids.forEach(i => i.oninput = draw); draw();
}

/* chain ladder */
const tri = $('#tri');
if (tri) {
  const T = [[2021, 420, 630, 720, 756], [2022, 460, 700, 795], [2023, 500, 745], [2024, 540]].map(r => [r[0], r.slice(1)]);
  const F = [0, 1, 2].map(j => { const rows = T.filter(r => r[1].length > j + 1); return rows.reduce((s, r) => s + r[1][j + 1], 0) / rows.reduce((s, r) => s + r[1][j], 0); });
  let on = false; const fmt = n => Math.round(n).toLocaleString('en-US');
  const draw = () => {
    let extra = 0;
    tri.innerHTML = '<thead><tr><th scope="col">Claims from</th>' + [1, 2, 3, 4].map(n => `<th scope="col">Year ${n}</th>`).join('') + '</tr></thead><tbody>' + T.map(([yr, v], i) => {
      const full = [...v]; while (full.length < 4) full.push(full.at(-1) * F[full.length - 1]);
      extra += full[3] - v.at(-1);
      return `<tr><th scope="row">${yr}</th>` + full.map((n, j) => j < v.length ? `<td>${fmt(n)}</td>` : on ? `<td class="new" style="animation-delay:${(i + j - 4) * 220}ms">${fmt(n)}</td>` : '<td class="empty">not yet</td>').join('') + '</tr>';
    }).join('') + '</tbody>';
    $('#trisay').textContent = on ? `Estimate: ${fmt(extra)} in claims still to come from 2022, 2023 and 2024.` : 'Empty cells: not known yet.';
    $('#tribtn').textContent = on ? 'Clear' : 'Estimate';
  };
  $('#tribtn').onclick = () => { on = !on; draw(); }; draw();
}

/* a late price: the margin left in each month, as the oil left in a barrel */
const months = $('#months');
if (months) {
  const cost = [60, 60, 61, 64, 68, 72, 75, 77, 78, 78, 78, 78], M = 20, s = $('#s-lag');
  months.innerHTML = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').map((m, i) => `<div><svg viewBox="0 0 80 104" aria-hidden="true"><clipPath id="b${i}"><rect x="6" y="6" width="68" height="92" rx="9"/></clipPath><rect x="6" y="6" width="68" height="92" rx="9" fill="var(--surface)"/><g clip-path="url(#b${i})"><rect class="oil" x="0" y="6" width="80" height="96" fill="var(--amber)"/></g><g fill="none" stroke="var(--navy)" stroke-width="4"><rect x="6" y="6" width="68" height="92" rx="9"/><path d="M3 36h74M3 68h74"/></g></svg>${m}</div>`).join('');
  const oil = $$('.oil', months);
  const draw = () => {
    const d = +s.value, left = cost.map((c, i) => Math.max(0, (cost[Math.max(0, i - d)] + M - c) / M)), lost = 1 - left.reduce((a, b) => a + b) / 12;
    oil.forEach((o, i) => { o.style.transform = `translateY(${(1 - left[i]) * 92}px)`; });
    $('output[for=s-lag]').textContent = d || 'None'; $('#lagsay').textContent = lost ? `You lose ${Math.round(lost * 100)}% of the year’s margin.` : 'You keep the full margin.';
  };
  s.oninput = draw; draw();
}

/* the board: panels that are dragged, widened or moved with the arrow keys */
const board = $('#board');
if (board) {
  const bars = a => a.map(([n, v, t, c]) => `<div class="bar"><span>${n}</span><i class="${c || ''}" style="width:${v}%"></i><b>${t}</b></div>`).join('');
  const P = [
    ['Margin by product group', 1, bars([['Drinks', 72, '24%'], ['Snacks', 60, '20%'], ['Care', 93, '31%'], ['Home', 39, '13%', 'r']])],
    ['Waiting for approval', 0, '<div><div class="appr"><span>Dune Trading, 4% off</span><b>Within limit</b></div><div class="appr"><span>Palm Stores, 9% off</span><b>Director</b></div><div class="appr"><span>Coast Market, 60 days</span><b>Finance</b></div></div>'],
    ['What moved gross profit', 0, bars([['Price', 78, '+39'], ['Volume', 44, '+22', 'a'], ['Mix', 22, '−11', 'r'], ['Cost', 50, '−25', 'r']])],
    ['Where the year will land', 1, '<svg viewBox="0 0 400 150" preserveAspectRatio="none" role="img" aria-label="Sales so far and the likely range to December"><path d="M220 70L400 12V74z" fill="var(--navy)" opacity=".18"/><path d="M0 128L45 118 90 121 135 98 180 92 220 70" fill="none" stroke="var(--navy)" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M220 70L400 40" stroke="var(--navy)" stroke-width="3" stroke-dasharray="7 6" vector-effect="non-scaling-stroke"/><path d="M0 34H400" stroke="var(--red)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><span class="note">Red line: target. Shaded: likely range.</span>'],
    ['Payment terms', 1, bars([['0 to 30 days', 80, '52%'], ['31 to 60', 46, '30%'], ['Over 60', 28, '18%', 'r']])],
    ['A note beside the number', 0, '<p style="font-size:16px">“The customer moved the January order to March.”</p><p class="note">Sales, on the January forecast</p>'],
  ];
  board.innerHTML = P.map(([t, wide, b]) => `<article class="tile${wide ? ' wide' : ''}"><header><button class="grip" aria-label="Move ${t}"><svg style="width:18px;height:18px" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">${[4, 9, 14].map(y => `<circle cx="6" cy="${y}" r="1.7"/><circle cx="12" cy="${y}" r="1.7"/>`).join('')}</svg></button><h3>${t}</h3><button class="size" aria-label="Wider or narrower: ${t}"><svg style="width:20px;height:20px" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l-4 4 4 4M14 6l4 4-4 4M2 10h16"/></svg></button></header><div class="b">${b}</div></article>`).join('');
  const tiles = () => $$('.tile', board), say = t => { $('#moved').textContent = t; };
  /* change the order, then let everything glide from where it was */
  const glide = (change, but) => {
    const was = new Map(tiles().map(t => [t, t.getBoundingClientRect()])); change();
    if (calm.matches) return;
    tiles().forEach(t => { if (t === but) return; const a = was.get(t), b = t.getBoundingClientRect(); if (a.x !== b.x || a.y !== b.y) t.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.3,1)' }); });
  };
  const name = t => $('h3', t).textContent, place = t => say(`${name(t)}: place ${tiles().indexOf(t) + 1} of ${P.length}`);
  tiles().forEach(t => {
    const grip = $('.grip', t); let held = null;
    $('.size', t).onclick = () => { glide(() => t.classList.toggle('wide')); say(`${name(t)} is ${t.classList.contains('wide') ? 'wider' : 'narrower'}`); };
    grip.onkeydown = e => {
      const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault();
      const o = d < 0 ? t.previousElementSibling : t.nextElementSibling; if (!o) return;
      glide(() => d < 0 ? o.before(t) : o.after(t)); grip.focus(); place(t);
    };
    const follow = () => { t.style.transform = ''; const b = t.getBoundingClientRect(); t.style.transform = `translate(${held.px - held.dx - b.x}px,${held.py - held.dy - b.y}px) scale(1.02)`; };
    grip.onpointerdown = e => {
      if (e.button) return; const b = t.getBoundingClientRect(); t.getAnimations().forEach(a => a.cancel());
      held = { dx: e.clientX - b.x, dy: e.clientY - b.y, px: e.clientX, py: e.clientY, busy: 0, order: tiles() }; grip.setPointerCapture(e.pointerId); t.classList.add('held');
    };
    grip.onpointermove = e => {
      if (!held) return; held.px = e.clientX; held.py = e.clientY; follow();
      if (e.timeStamp < held.busy) return;
      held.busy = e.timeStamp + 90;
      /* try every place, take the one whose slot lies nearest to the panel in the hand. CSS order only: the panel itself stays in the document, so the finger keeps hold of it */
      const rest = held.order.filter(x => x !== t), c = t.getBoundingClientRect(), mid = r => [r.x + r.width / 2, r.y + r.height / 2], [cx, cy] = mid(c), hold = t.style.transform;
      t.style.transform = '';
      const lay = i => [...rest.slice(0, i), t, ...rest.slice(i)], put = o => o.forEach((x, k) => x.style.order = k);
      const far = held.order.map((_, i) => { put(lay(i)); const [x, y] = mid(t.getBoundingClientRect()); return Math.hypot(x - cx, y - cy); });
      const was = held.order.indexOf(t); let best = far.indexOf(Math.min(...far));
      if (far[was] - far[best] < 24) best = was;
      put(held.order); t.style.transform = hold;
      if (best !== was) { held.order = lay(best); glide(() => put(held.order), t); follow(); }
    };
    const drop = () => {
      if (!held) return; const o = held.order, at = o.indexOf(t); held = null;
      o.slice(0, at).forEach(x => t.before(x)); o.slice(at + 1).reverse().forEach(x => t.after(x)); o.forEach(x => x.style.order = '');
      const from = t.style.transform; t.style.transform = ''; t.classList.remove('held'); place(t);
      if (!calm.matches) t.animate([{ transform: from }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,1.25,.4,1)' });
    };
    grip.onpointerup = grip.onpointercancel = drop;
  });
  const stage = $('#stage'); let chosen = 2;
  const fit = () => { const w = stage.parentElement.clientWidth; if (!w) return; const want = [360, 760, 1240][chosen], real = Math.min(want, w); board.dataset.w = real < 560 ? 'phone' : real < 1000 ? 'tablet' : 'desktop'; stage.style.width = real + 'px'; };
  new ResizeObserver(fit).observe(stage.parentElement);
  choice('#wseg', i => { chosen = i; glide(fit); });
}

/* reach out */
if ($('#reach')) {
  const box = $('.chips'), T = ['Pricing', 'Product portfolio', 'Finance', 'Approvals', 'Promotions', 'Stock', 'Insurance', 'Forecasts', 'Dashboards', 'Hexagon System'], A = 'pencilanalytics@outlook.com';
  box.innerHTML = T.map(t => `<button aria-pressed="false">${t}</button>`).join('');
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    const on = $$('[aria-pressed=true]', box).map(x => x.textContent);
    $('#write').href = `mailto:${A}` + (on.length ? `?subject=${encodeURIComponent('Pencil Analytics: ' + on.join(', '))}` : '');
  };
  $('#copy').onclick = () => navigator.clipboard.writeText(A).then(() => { $('#copy').textContent = 'Copied'; }, () => { $('#copy').textContent = 'Select the address above'; });
}
}
