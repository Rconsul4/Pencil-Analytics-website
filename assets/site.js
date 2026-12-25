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

/* one scroll from start to end: the dots go from object to object and the words follow */
const story = $('#story'), steps = $$('.step', story), way = $('.way', story), links = $$('a', menu), LAST = steps.length - 1, BAR = 68;
const wide = matchMedia('(min-width:821px)');
let pos = 0, at = -1, dots, words;
/* where the words of the part on screen stand, so no dots run through them */
const place = () => { const s = $('.scene', story).getBoundingClientRect(), k = [...steps[at].children].map(e => e.getBoundingClientRect()), shift = new DOMMatrix(getComputedStyle(steps[at]).transform).f; words = [Math.min(...k.map(r => r.left)) - 14, Math.min(...k.map(r => r.top)) - s.top - shift - 14, Math.max(...k.map(r => r.right)) + 14, Math.max(...k.map(r => r.bottom)) - s.top - shift + 8]; };
const length = () => innerHeight * (wide.matches ? .95 : .85);
const measure = () => { story.style.height = innerHeight - BAR + LAST * length() + 'px'; at = -1; read(); };
const lead = (k, jump) => scrollTo({ top: story.offsetTop + k * length() + 1, behavior: jump || calm.matches ? 'instant' : 'smooth' });
function read() {
  pos = Math.min(LAST, Math.max(0, (BAR - story.getBoundingClientRect().top) / length())); dots?.wake(); way.style.setProperty('--at', pos / LAST);
  const i = Math.round(pos); if (i === at) return; at = i;
  steps.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('gone', k < i); });
  const next = steps[i + 1]; $('button', way).style.visibility = next ? '' : 'hidden'; if (next) $('span', way).textContent = next.dataset.name;
  let here; links.forEach(a => { if (steps.findIndex(s => '#' + s.id === a.getAttribute('href')) <= i) here = a; }); links.forEach(a => a === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); menuMark.back(); place(); setTimeout(place, 900);
}
$('button', way).onclick = () => lead(at + 1);
/* a link to a part of the page scrolls there */
const partOf = hash => steps.findIndex(s => s.id && '#' + s.id === hash);
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), k = a ? partOf(a.getAttribute('href')) : -1; if (k < 0) return; e.preventDefault(); try { history.replaceState(null, '', a.getAttribute('href')); } catch (x) { /* a page inside another page */ } lead(k); });
addEventListener('hashchange', () => { const k = partOf(location.hash); if (k >= 0) lead(k, true); });
addEventListener('scroll', read, { passive: true }); addEventListener('resize', measure); measure();
if (partOf(location.hash) > 0) requestAnimationFrame(() => lead(partOf(location.hash), true));

const names = s => s.dataset.words ? s.dataset.words.split(', ') : undefined;
dots = Dots.field($('canvas', story), {
  scenes: steps.map(s => [s.dataset.dots, names(s) && { names: names(s), name: names(s)[0] }]), stream: () => pos, words: () => words,
  where: () => { const i = Math.min(LAST - 1, Math.floor(pos)); return [i, i + 1, Math.min(1, Math.max(0, (pos - i - .22) / .56))]; },
  place: (W, H) => wide.matches ? { x: W * .68, y: (H - 70) / 2, s: Math.min(W * .46 / 100, (H - 110) / 114) } : { x: W / 2, y: H * .24, s: Math.min(W / 122, H * .43 / 112) },
});

$('#copy').onclick = () => { const b = $('#copy'); navigator.clipboard.writeText('pencilanalytics@outlook.com').then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Select the address above'; }); };
}
