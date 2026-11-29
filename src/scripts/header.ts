import { dictionaries } from '../data/i18n';
import { currentLang } from './lang';

/** Mobile menu, active link while scrolling, hide-on-scroll-down header. */
export function initHeader() {
  const header = document.querySelector<HTMLElement>('.header');
  const btn = document.querySelector<HTMLButtonElement>('.menu-btn');
  const menu = document.getElementById('menu');
  if (!header || !btn || !menu) return;

  // --- menu
  const setMenu = (open: boolean) => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', dictionaries[currentLang()][open ? 'nav.closeMenu' : 'nav.openMenu']);
  };
  btn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  menu.querySelectorAll('.links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  // --- active link
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.links a'));
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => {
          if (l.getAttribute('href') === '#' + e.target.id) l.setAttribute('aria-current', 'page');
          else l.removeAttribute('aria-current');
        });
      }),
    { rootMargin: '-45% 0px -50% 0px' },
  );
  document.querySelectorAll('main section').forEach((s) => io.observe(s));

  // --- hides after a longer scroll down, shows after a scroll up
  const HIDE_AFTER = 220; // px of scrolling down before it hides
  const SHOW_AFTER = 90; // px of scrolling up before it comes back
  const TOP_ZONE = 160; // always visible this close to the top
  let last = window.scrollY;
  let acc = 0;
  let ticking = false;

  function update() {
    const y = window.scrollY;
    const d = y - last;
    last = y;
    if (document.body.classList.contains('menu-open') || y < TOP_ZONE) {
      header!.classList.remove('is-hidden');
      acc = 0;
      ticking = false;
      return;
    }
    if (d * acc < 0) acc = 0; // direction changed: start counting again
    acc += d;
    if (acc > HIDE_AFTER) {
      header!.classList.add('is-hidden');
      acc = 0;
    } else if (acc < -SHOW_AFTER) {
      header!.classList.remove('is-hidden');
      acc = 0;
    }
    ticking = false;
  }
  addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
}
