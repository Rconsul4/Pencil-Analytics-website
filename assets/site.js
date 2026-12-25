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
    $$('a', menu).forEach(a => a.getAttribute('href') === '#' + name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    menuMark.back(); scrollTo(0, 0);
  };
  addEventListener('hashchange', go); go();
}

/* the ecosystem: six departments, each handing its result to the next */
const eco = $('#eco');
if (eco) {
  const D = [
    ['Pricing', 'Sets the price, the floor and the room to move.', 'Cost, market prices, customer terms', 'Is this price right for this customer, today?', 'M-9 1V-8h9l10 10-9 9zM-4-3h.01'],
    ['Sales', 'Takes the price to the customer and brings the market back.', 'Price limits, volumes, forecasts', 'Can we say yes while we are still in the room?', 'M-10-2v6h4l9 5V-9l-9 5h-4zM7-3a5 5 0 0 1 0 8'],
    ['Supply', 'Turns the sales plan into stock, neither short nor stuck.', 'Forecasts, stock cover, lead times', 'What do we hold too much of, and what will run out?', 'M-10-5 0-10l10 5v10L0 10l-10-5zM-10-5 0 0l10-5M0 0v10'],
    ['Finance', 'Shows where margin, cash and the P&L will land.', 'Sales, cost, stock, payment terms', 'If we continue like this, how do we close the year?', 'M-10-10v20h20M-5 4V0M1 4v-9M7 4v-6'],
    ['Risk', 'Tests the plan against what could go wrong.', 'Margin, exposure, claims, contracts', 'How large a hit can we take, and from where?', 'M0-10l9 3v6c0 6-4 9-9 11-5-2-9-5-9-11v-6zM-4 0l3 3 5-6'],
    ['Leadership', 'Sets targets and limits once, so daily decisions can move.', 'One set of numbers, open decisions', 'Are we on track, and what needs us now?', 'M-8 10V-10M-8-9H8L4-4l4 5H-8'],
  ];
  const C = [310, 280], at = i => { const a = (-120 + i * 60) * Math.PI / 180; return [C[0] + 168 * Math.cos(a), C[1] + 168 * Math.sin(a)]; };
  const hex = r => 'M' + [0, 1, 2, 3, 4, 5].map(k => { const a = (k * 60 - 90) * Math.PI / 180; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join('L') + 'z';
  const svg = $('svg', eco), card = $('.flow', eco);
  svg.innerHTML = D.map((d, i) => { const [a, b] = at(i), [c, e] = at((i + 1) % 6); return `<line class="link" x1="${a}" y1="${b}" x2="${c}" y2="${e}"/>`; }).join('')
    + `<g transform="translate(${C})" aria-hidden="true"><path d="${hex(82)}" fill="#fff"/><g transform="translate(-23 -44) scale(1.05)"><rect x="2" y="20" width="11" height="28" rx="2" fill="#0e2b57"/><rect x="16.5" y="10" width="11" height="38" rx="2" fill="#f9393e"/><rect x="31" y="0" width="11" height="48" rx="2" fill="#fea52f"/><path d="M2 51h40L30 67H14z" fill="#f0cf96"/><path d="M14 67h16l-8 11z" fill="#0e2b57"/></g></g>`
    + D.map((d, i) => `<g class="cell" role="button" tabindex="0" aria-label="${d[0]}" transform="translate(${at(i).map(n => n.toFixed(1))})"><g class="g"><path class="h" d="${hex(79)}"/><path class="ic" transform="translate(0 -18) scale(1.45)" d="${d[4]}"/><text y="30">${d[0]}</text></g></g>`).join('');
  const cells = $$('.cell', svg), links = $$('.link', svg);
  let now = -1, timer;
  const pick = i => {
    if (i === now) return; now = i;
    const n = (i + 1) % 6, d = D[i];
    cells.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('next', k === n); c.setAttribute('aria-pressed', k === i); });
    links.forEach((l, k) => l.classList.toggle('on', k === i));
    card.innerHTML = `<h2>${d[0]}</h2><p>${d[1].replace('&', '&amp;')}</p><dl><div><dt>Reads</dt><dd>${d[2]}</dd></div><div><dt>Answers</dt><dd>${d[3]}</dd></div></dl><button class="to"><span>Hands on to ${D[n][0]}</span><span aria-hidden="true">→</span></button>`;
    $('.to', card).onclick = () => { stop(); pick(n); $('.to', card).focus({ preventScroll: true }); };
    /* the card hangs level with its department */
    const room = Math.max(0, svg.clientHeight - card.offsetHeight);
    card.style.setProperty('--y', room * (at(i)[1] - 134) / 291 + 'px');
    card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
  };
  const stop = () => { clearInterval(timer); card.setAttribute('aria-live', 'polite'); };
  cells.forEach((c, i) => {
    let wait;
    c.onclick = () => { stop(); pick(i); };
    c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stop(); pick(i); } };
    c.onpointerenter = e => { if (e.pointerType === 'mouse') wait = setTimeout(() => { stop(); pick(i); }, 120); };
    c.onpointerleave = () => clearTimeout(wait);
  });
  pick(0);
  /* it walks round once by itself, until someone touches it */
  if (!calm.matches) { card.removeAttribute('aria-live'); let left = 6; timer = setInterval(() => { if (eco.offsetParent && !document.hidden) { pick((now + 1) % 6); if (!--left) stop(); } }, 4200); }
  eco.addEventListener('pointerdown', stop); eco.addEventListener('focusin', stop);
}

/* same average, different products */
const avg = $('#avg');
if (avg) {
  const G = [['Drinks', [21, 22, 22, 23, 23, 23, 24, 24, 24, 24, 24, 24, 25, 25, 25, 26, 26, 27]],
    ['Snacks', [5, 7, 8, 9, 10, 11, 12, 13, 33, 35, 35, 36, 36, 36, 37, 36, 36, 37]],
    ['Care', [10, 12, 14, 16, 18, 19, 20, 22, 23, 24, 25, 27, 28, 30, 32, 34, 37, 41]]];
  const FLOOR = 15, MAX = 44; let mode = 0;
  const say = ['Every group earns 24%. Nothing to see here.', 'Drinks sit together, snacks split in two, care spreads wide.', ''];
  const below = G.map(g => g[1].filter(v => v < FLOOR).length);
  say[2] = `${below[1]} of ${G[1][1].length} snacks and ${below[2]} of ${G[2][1].length} care products sell below the 15% floor.`;
  avg.innerHTML = '<g class="ax-g"></g>' + G.map(() => '<rect rx="4"/>').join('') + G.map(g => g[1].map(() => '<circle/>').join('')).join('')
    + '<g class="fl"><line stroke-width="2" stroke-dasharray="6 5"/><text>Floor 15%</text></g>' + G.map(() => '<text class="v" text-anchor="middle"></text><text class="n" text-anchor="middle"></text>').join('');
  const draw = () => {
    const w = avg.clientWidth, h = avg.clientHeight; if (!w) return;
    const L = 40, B = 30, T = 22, y = v => h - B - v / MAX * (h - B - T), step = (w - L) / 3, r = Math.min(7, step / 16);
    $('.ax-g', avg).innerHTML = [0, 20, 40].map(v => `<line class="ax" x1="${L}" x2="${w}" y1="${y(v)}" y2="${y(v)}" opacity="${v ? .45 : 1}"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}%</text>`).join('');
    const rects = $$('rect', avg), cs = $$('circle', avg), vs = $$('.v', avg), ns = $$('.n', avg); let k = 0;
    G.forEach((g, i) => {
      const x = L + step * (i + .5), bw = Math.min(110, step * .56), m = g[1].reduce((a, b) => a + b) / g[1].length, seen = {};
      Object.assign(rects[i].style, { x: x - bw / 2 + 'px', width: bw + 'px', y: (mode ? y(m) - 1 : y(m)) + 'px', height: (mode ? 3 : y(0) - y(m)) + 'px', fill: 'var(--navy)', opacity: mode === 2 ? .25 : 1 });
      g[1].forEach(v => {
        const row = Math.round(v / 2), n = seen[row] = (seen[row] || 0) + 1, off = (n % 2 ? 1 : -1) * Math.floor(n / 2) * r * 2.3;
        Object.assign(cs[k].style, { cx: x + (mode ? off : 0) + 'px', cy: y(mode ? v : m) + 'px', r: (mode ? r : 0) + 'px', fill: mode === 2 ? (v < FLOOR ? 'var(--red)' : 'var(--dot)') : 'var(--navy)' }); k++;
      });
      vs[i].textContent = mode === 2 ? `${below[i]} below` : mode ? '' : Math.round(m) + '%';
      vs[i].setAttribute('x', x); vs[i].setAttribute('y', mode === 2 ? 14 : y(m) - 10); vs[i].style.fill = mode === 2 && below[i] ? 'var(--red)' : '';
      ns[i].textContent = g[0]; ns[i].setAttribute('x', x); ns[i].setAttribute('y', h - 6);
    });
    const f = $('.fl', avg), l = $('line', f); f.style.opacity = mode === 2 ? 1 : 0;
    l.setAttribute('x1', L); l.setAttribute('x2', w); l.setAttribute('y1', y(FLOOR)); l.setAttribute('y2', y(FLOOR)); l.style.stroke = 'var(--red)';
    $('text', f).setAttribute('x', w); $('text', f).setAttribute('y', y(FLOOR) - 7); $('text', f).setAttribute('text-anchor', 'end');
    $('#avgsay').textContent = say[mode];
  };
  new ResizeObserver(draw).observe(avg);
  choice('#avgseg', i => { mode = i; draw(); });
}

/* services */
const services = $('#services');
if (services) {
  services.innerHTML = [
    ['Pricing and margin', 'Is each price right, and what does changing it do?', ['Price structure from cost to net price', 'Floors, discounts, rebates and customer terms in one place', 'Price, volume and mix effect'], ['A price structure with clear limits', 'A margin view by product, customer and channel', 'A list of prices to correct first']],
    ['Portfolio performance', 'What should we push, hold, reduce or renegotiate?', ['Product and customer classes, and how they move', 'Shifts between tiers, and from large customers to smaller ones', 'Growth that is earned, apart from growth that is discounted'], ['A portfolio map with a decision per group', 'Trackers that flag a distortion early', 'A regular review with your team']],
    ['Commercial finance', 'Where will margin and cash land?', ['Forecasts joined to actuals', 'Profit bridges and P&L simulation', 'Cash flow, credit and payment terms'], ['A landing view for the month and year', 'A bridge that explains each gap', 'A cash view by customer and term']],
    ['Deals and approvals', 'Can sales answer quickly and stay inside the mandate?', ['Pricing requests with limits set in advance', 'Contract clauses given a weight and simulated', 'Who may approve what, and the route when limits are crossed'], ['A request form and its approval route', 'The most, the least and the recommended position per deal', 'A record of each decision and its reason']],
    ['Promotions and stock', 'Did the promotion pay, and is the stock earning?', ['Promotion plan against result', 'Aged stock and availability', 'Return on stock (GMROI)'], ['A promotion review that says repeat, adjust or stop', 'A stock action list', 'The cash tied up, by product group']],
    ['Actuarial support', 'Is the risk priced and reserved?', ['Pricing and underwriting tools', 'Claims development and reserving support', 'Loss ratio, frequency and severity by segment'], ['A working calculator for underwriters', 'A portfolio pack for management', 'A view of adequacy by segment']],
    ['Models and simulation', 'How much can we trust the forecast, and what if it is wrong?', ['Weighting each team’s forecast against the market’s, with credibility theory', 'Price sensitivity and segmentation', 'Scenarios on cost, price and demand'], ['Models in R or Python your team can read', 'Parameters you can adjust', 'Tests of each model against what happened']],
    ['Decision systems', 'Can we stop doing this by hand?', ['One set of definitions over files, ERP and Power BI', 'Dashboards people can type into, not only look at', 'Tools built in-house, without waiting for a new system'], ['Dashboards and tools your team owns', 'Written definitions of every measure', 'Training and handover']],
  ].map((s, i) => `<details name="s"${i ? '' : ' open'}><summary><b>${s[0]}</b><span>${s[1]}</span></summary><div class="more"><div><h3>What we work on</h3><ul>${s[2].map(x => `<li>${x}</li>`).join('')}</ul></div><div><h3>What you receive</h3><ul>${s[3].map(x => `<li>${x}</li>`).join('')}</ul></div></div></details>`).join('').replaceAll('P&L', 'P&amp;L');
}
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

/* price, cost and volume bridge */
const bridge = $('#bridge');
if (bridge) {
  const ids = ['#s-price', '#s-cost', '#s-ela'].map(i => $(i)), sign = (n, d = 0) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d);
  bridge.innerHTML = '<line class="ax"/>' + '<rect rx="3"/><text class="v" text-anchor="middle"></text><text class="n" text-anchor="middle"></text>'.repeat(5);
  const draw = () => {
    const [p, c, e] = ids.map(i => +i.value), S = 1000, K = 760, base = S - K;
    $('output[for=s-price]').textContent = sign(p) + '%'; $('output[for=s-cost]').textContent = sign(c) + '%'; $('output[for=s-ela]').textContent = e.toFixed(1);
    const vol = Math.max(-1, -e * p / 100), price = S * p / 100, cost = -K * c / 100, unit = base + price + cost, volume = unit * vol, end = unit + volume;
    const w = bridge.clientWidth, h = bridge.clientHeight; if (!w) return;
    const bars = [['Today', 0, base], ['Price', base, base + price], ['Cost', base + price, unit], ['Volume', unit, end], ['After', 0, end]];
    const hi = Math.max(260, ...bars.flatMap(b => [b[1], b[2]])), lo = Math.min(0, ...bars.flatMap(b => [b[1], b[2]])), y = v => 26 + (hi - v) / (hi - lo) * (h - 64), step = w / 5, bw = Math.min(92, step * .7);
    const R = $$('rect', bridge), V = $$('.v', bridge), N = $$('.n', bridge), ax = $('line', bridge);
    ax.setAttribute('x2', w); ax.setAttribute('y1', y(0)); ax.setAttribute('y2', y(0));
    bars.forEach(([name, a, b], i) => {
      const x = step * (i + .5), top = Math.min(y(a), y(b)), end5 = i === 0 || i === 4;
      Object.assign(R[i].style, { x: x - bw / 2 + 'px', width: bw + 'px', y: top + 'px', height: Math.max(2, Math.abs(y(a) - y(b))) + 'px', fill: end5 ? 'var(--navy)' : b < a ? 'var(--red)' : 'var(--amber)' });
      V[i].textContent = end5 ? Math.round(b) : sign(Math.round(b - a)); V[i].setAttribute('x', x); V[i].setAttribute('y', top - 8);
      N[i].textContent = name; N[i].setAttribute('x', x); N[i].setAttribute('y', h - 6);
    });
    const diff = Math.round(end) - base;
    $('#bridgesay').textContent = diff === 0 ? 'Gross profit stays where it is.' : `Gross profit ${diff > 0 ? 'rises' : 'falls'} by ${Math.abs(diff)}, while volume ${vol < 0 ? 'falls' : vol > 0 ? 'rises' : 'does not move'}${vol ? ` ${Math.abs(vol * 100).toFixed(1)}%` : ''}.`;
  };
  ids.forEach(i => i.oninput = draw); new ResizeObserver(draw).observe(bridge); draw();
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
    $('#trisay').textContent = on ? `About ${fmt(extra)} of claims are still to come. A price set on today’s totals would miss them.` : 'The empty cells are claims that have not arrived.';
    $('#tribtn').textContent = on ? 'Clear the projection' : 'Project the claims';
  };
  $('#tribtn').onclick = () => { on = !on; draw(); }; draw();
}

/* cost pass-through */
const lag = $('#lag');
if (lag) {
  const cost = [60, 60, 61, 64, 68, 72, 75, 77, 78, 78, 78, 78], M = 20, s = $('#s-lag');
  const draw = () => {
    const n = +s.value, price = cost.map((_, i) => cost[Math.max(0, i - n)] + M), lost = cost.reduce((t, c, i) => t + M - (price[i] - c), 0);
    $('output[for=s-lag]').textContent = n === 0 ? 'None' : n;
    $('#lagsay').textContent = lost ? `The delay costs ${(lost / (M * 12) * 100).toFixed(0)}% of the year’s margin.` : 'Price follows at once, and the margin holds.';
    const w = lag.clientWidth, h = lag.clientHeight; if (!w) return;
    const L = 34, x = i => L + i * (w - L - 8) / 11, y = v => 20 + (102 - v) / 52 * (h - 52), pts = a => a.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const full = cost.map(c => c + M);
    lag.innerHTML = [60, 80, 100].map(v => `<line class="ax" opacity=".45" x1="${L}" x2="${w}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join('')
      + `<polygon points="${pts(full)} ${price.map((v, i) => `${x(i)},${y(v)}`).reverse().join(' ')}" fill="var(--red)" opacity=".28"/>`
      + `<polyline points="${pts(cost)}" fill="none" stroke="var(--dot)" stroke-width="3"/><polyline points="${pts(price)}" fill="none" stroke="var(--navy)" stroke-width="4" stroke-linejoin="round"/>`
      + `<text class="v" x="${x(0)}" y="${y(80) - 12}">Price</text><text class="v" x="${x(0)}" y="${y(60) - 12}">Cost</text>${lost ? `<text x="${x(3.4)}" y="${y(100)}" text-anchor="middle" style="fill:var(--red);font-weight:700">Margin lost</text>` : ''}`
      + [0, 3, 6, 9, 11].map(i => `<text x="${x(i)}" y="${h - 6}" text-anchor="middle">${['Jan', '', '', 'Apr', '', '', 'Jul', '', '', 'Oct', '', 'Dec'][i]}</text>`).join('');
  };
  s.oninput = draw; new ResizeObserver(draw).observe(lag); draw();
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
    ['A note beside the number', 0, '<p style="font-size:16px">“Volume will return in March. The customer moved the order after the holiday.”</p><p class="note">Sales, on the January forecast</p>'],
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
  const box = $('.chips'), T = ['Pricing', 'Portfolio', 'Cash flow and forecasts', 'Approvals', 'Insurance', 'Dashboards', 'A group of companies'], A = 'pencilanalytics@outlook.com';
  box.innerHTML = T.map(t => `<button aria-pressed="false">${t}</button>`).join('');
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    const on = $$('[aria-pressed=true]', box).map(x => x.textContent);
    $('#write').href = `mailto:${A}` + (on.length ? `?subject=${encodeURIComponent('We would like to talk about: ' + on.join(', '))}` : '');
  };
  $('#copy').onclick = () => navigator.clipboard.writeText(A).then(() => { $('#copy').textContent = 'Copied'; }, () => { $('#copy').textContent = 'Select the address above'; });
}
}
