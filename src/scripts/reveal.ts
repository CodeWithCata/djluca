/**
 * Phones and touch devices: one-time entrance reveals.
 *
 * Each block fades and slides in ONCE, the first time it comes into view. There is no work while scrolling:
 * an IntersectionObserver adds `.is-in` a single time and the CSS in styles/mobile.css plays a short opacity + translate animation
 * (compositor only). Desktop does not use this: motion.ts already drives its scroll-linked reveals there.
 *
 * Safe by construction:
 *  - nothing is hidden until this script has run, so with no JavaScript, no IntersectionObserver or "reduce motion" the page is just static
 *  - uses the same "light" media query as motion.ts / hero.ts, and follows it live (rotating a tablet, resizing a window)
 */
const LIGHT = '(max-width: 720px), (hover: none) and (pointer: coarse)';

type Group = {
  sel: string;
  /** slide in from the left instead of rising */
  from?: 'left';
  /** seconds before the reveal starts */
  delay?: number;
  /** extra seconds per element within the group (for blocks that arrive together) */
  step?: number;
};

// The gallery wall is left out on purpose: fading a 3D scene made of five shadowed photos is the most expensive thing on the page to animate.
const GROUPS: Group[] = [
  { sel: '.wall-ui', delay: 0.1 },
  { sel: '.about-photo', from: 'left' },
  { sel: '.about-text .eyebrow' },
  { sel: '.about-title', delay: 0.08 },
  { sel: '.about-text p', delay: 0.16, step: 0.08 },
  { sel: '.events .sec-title' },
  { sel: '.ev' },
  // FAQ is left out on purpose: its title and questions are simply there (no reveal on phones)
  { sel: '.tt-copy .sec-title' },
  { sel: '.tt-copy p', delay: 0.08 },
  { sel: '.tt-btn', delay: 0.16 },
  { sel: '.tt-phones', delay: 0.1 },
  { sel: '.cta' },
];

export function initReveal() {
  if (!('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const light = matchMedia(LIGHT);
  let io: IntersectionObserver | null = null;
  let armed: HTMLElement[] = [];

  function start() {
    if (io) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).classList.add('is-in');
          observer.unobserve(e.target); // once only
        }
      },
      // fires a little before the block is fully on screen, and works for blocks taller than the screen
      { rootMargin: '0px 0px -10% 0px' },
    );
    io = observer;
    for (const g of GROUPS) {
      document.querySelectorAll<HTMLElement>(g.sel).forEach((el, i) => {
        el.classList.add('rv');
        if (g.from === 'left') el.classList.add('rv-l');
        const d = (g.delay ?? 0) + (g.step ?? 0) * i;
        if (d) el.style.setProperty('--rd', d.toFixed(2) + 's');
        armed.push(el);
        observer.observe(el);
      });
    }
  }

  // back on a desktop-sized screen: hand everything back to motion.ts (its inline styles must not meet our classes)
  function stop() {
    io?.disconnect();
    io = null;
    armed.forEach((el) => {
      el.classList.remove('rv', 'rv-l', 'is-in');
      el.style.removeProperty('--rd');
    });
    armed = [];
  }

  const sync = () => (light.matches ? start() : stop());
  light.addEventListener('change', sync);
  sync();
}
