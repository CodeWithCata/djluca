/**
 * Scroll motion: smooth wheel scrolling, scroll-linked reveals / exits / parallax, magnetic buttons.
 * Everything here is optional polish. With "reduce motion" on, none of it runs.
 * On phones and touch devices the scroll-linked part (reveals, exits, parallax) is off: reading the position of ~30 elements and
 * restyling them on every scroll frame is what made scrolling laggy there. Everything just sits in its normal place.
 * Phones get their own version without per-frame JavaScript: one-time reveals (scripts/reveal.ts) and CSS scroll-driven parallax (styles/mobile.css).
 */
// Strength knobs. 1 = the original subtle motion; raise them for more, lower them for less.
const DEPTH = 1.7; // parallax: multiplies every `speed` below (how much layers drift against the scroll)
const TRAVEL = 1.4; // enter / exit: multiplies how far things slide, so arrivals and departures are easier to see

type Item = {
  el: HTMLElement;
  fx: string;
  d: number;
  speed: number;
  hx: number;
  par: string;
  off: number;
  ex: number;
  tilt: number;
  max: number;
  key?: string;
  after?: (it: Item, cy: number) => void;
};

type Opts = {
  fx?: string;
  d?: number;
  stagger?: boolean;
  speed?: number;
  hx?: number;
  par?: string;
  ex?: number | ((i: number) => number);
  tilt?: number;
  max?: number;
  after?: Item['after'];
};

export function initMotion() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const root = document.documentElement;
  const $$ = (q: string) => Array.from(document.querySelectorAll<HTMLElement>(q));
  const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);
  const smooth = (t: number) => t * t * (3 - 2 * t); // eases in AND out: exits start and finish softly
  const depth = (s: number) => Math.max(-0.42, Math.min(0.42, s * DEPTH));
  let vh = innerHeight;
  let queued = false;
  let on = false; // scroll-linked effects running

  // 1. smooth wheel scrolling (mouse and trackpad). Touch, keyboard and links stay native.
  if (FINE) {
    let cur = scrollY;
    let tgt = scrollY;
    let active = false;
    let last = 0;
    const maxY = () => root.scrollHeight - innerHeight;
    const tick = (now: number) => {
      const dt = Math.min(now - (last || now), 100);
      last = now;
      cur += (tgt - cur) * (1 - Math.exp(-dt / 170)); // same feel at any frame rate; 170 = glide time in ms, bigger = floatier
      if (Math.abs(tgt - cur) < 0.3) {
        cur = tgt;
        active = false;
        last = 0;
      }
      scrollTo({ top: cur, left: 0, behavior: 'instant' });
      if (active) requestAnimationFrame(tick);
    };
    addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey || e.defaultPrevented || document.body.classList.contains('menu-open')) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        e.preventDefault();
        let d = e.deltaY;
        if (e.deltaMode === 1) d *= 34;
        else if (e.deltaMode === 2) d *= innerHeight;
        if (!active) {
          cur = scrollY;
          tgt = scrollY;
          active = true;
          requestAnimationFrame(tick);
        }
        tgt = clamp(tgt + d, 0, maxY());
      },
      { passive: false },
    );
    addEventListener(
      'scroll',
      () => {
        if (!active) cur = tgt = scrollY;
      },
      { passive: true },
    );
  }

  // 2. scroll-linked reveals, exits and parallax
  const items: Item[] = [];
  function add(sel: string, o: Opts) {
    $$(sel).forEach((el, i) =>
      items.push({
        el,
        fx: o.fx || '',
        d: (o.d == null ? 0 : o.d) + (o.stagger ? i : 0),
        speed: depth(o.speed || 0),
        hx: o.hx || 0,
        par: o.par || '',
        off: 0,
        after: o.after,
        ex: (typeof o.ex === 'function' ? o.ex(i) : o.ex) || 0,
        tilt: o.tilt || 0,
        max: o.max || 0,
      }),
    );
  }

  const wall = document.querySelector<HTMLElement>('.wall');

  function build() {
    items.length = 0;
    add('.wall-area', {
      fx: 'scale',
      after: (_it, cy) => wall?.style.setProperty('--sx', (clamp((cy - vh / 2) / vh, -1, 1) * 9).toFixed(2) + 'deg'),
    });
    add('.wall-ui', { fx: 'up', d: 1 });
    add('.gtitle', { hx: innerWidth < 900 ? 0.14 : 0.3 });
    // About: the photo slides in from the left, the text arrives line by line
    add('.about-photo', { fx: 'left', speed: 0.07, ex: -60 });
    add('.about-text .eyebrow', { fx: 'up' });
    add('.about-title', { fx: 'up', d: 1 });
    add('.about-text p', { fx: 'up', d: 2, stagger: true });
    add('.sig', { fx: 'up', d: 4 });
    add('.disc.d1', { speed: 0.16 });
    add('.disc.d2', { speed: -0.1 });
    add('.disc.d3', { speed: 0.2 });
    add('.disc.d4', { speed: -0.14 });
    // Studio: the vinyl backdrop lags behind the scroll (depth), the heading and the whole gramophone stage rise in and out
    add('.st-bg-img', { speed: -0.055, max: 88 });
    add('.st-copy', { fx: 'up' });
    add('.gp', { fx: 'scale', d: 1 });
    // Events: the light beams and sound waves drift at different speeds behind the cards
    add('.events .sec-title', { fx: 'up' });
    add('.events .wv-a', { speed: 0.12 });
    add('.events .wv-c', { speed: -0.1 });
    add('.events .b1', { speed: 0.1 });
    add('.events .b2', { speed: -0.08 });
    add('.ev', { fx: 'up', d: 1, stagger: innerWidth > 760, ex: (i) => (innerWidth > 760 ? (i - 1.5) * 22 : 0) });
    add('.faq .sec-title', { fx: 'up' });
    add('.faq details', { fx: 'up', d: 1, ex: (i) => (i % 2 ? 1 : -1) * 26 });
    add('.q.q1', { par: 'py', speed: 0.22 });
    add('.q.q2', { par: 'py', speed: -0.16 });
    add('.q.q3', { par: 'py', speed: 0.3 });
    add('.q.q4', { par: 'py', speed: -0.24 });
    // TikTok: heading, text and button arrive in turn; the three phones drift at different speeds
    add('.tt-copy .sec-title', { fx: 'up' });
    add('.tt-copy p', { fx: 'up', d: 1 });
    add('.tt-btn', { fx: 'up', d: 2 });
    add('.tt-phones', { fx: 'scale', d: 1, tilt: 3 });
    add('.tt-ph:nth-child(1)', { par: 'py', speed: 0.1 });
    add('.tt-ph:nth-child(2)', { par: 'py', speed: -0.06 });
    add('.tt-ph:nth-child(3)', { par: 'py', speed: 0.16 });
    add('.cta', { fx: 'scale' }); // full-width sheet: no tilt, a rotated full-bleed block would show gaps at the sides
    add('.cta > div:first-child', { speed: 0.04 });
    add('.cta-actions', { speed: -0.06 });
  }

  function frame() {
    if (!on) {
      queued = false;
      return;
    }
    vh = innerHeight;
    const room = root.scrollHeight - vh - scrollY; // scrolling still left on the page (read before any write)
    const n = items.length;
    const R: DOMRect[] = new Array(n);
    const H: number[] = new Array(n);
    // read everything first (no layout thrashing) ...
    for (let k = 0; k < n; k++) {
      R[k] = items[k].el.getBoundingClientRect();
      H[k] = items[k].el.offsetHeight || R[k].height;
    }
    // ... then write
    for (let k = 0; k < n; k++) {
      const it = items[k];
      const el = it.el;
      const r = R[k];
      const h = H[k];
      const cy = r.top + r.height / 2 - it.off; // where its centre is without our own movement
      const top = cy - h / 2;
      const bot = cy + h / 2;
      let e = 1;
      let o = 0;
      let tx = 0;
      let ty = 0;
      let sc = 1;
      let op = 1;
      let rot = 0;
      if (it.fx) {
        e = ease(clamp((vh * 0.96 - top) / (vh * 0.34) - it.d * 0.15)); // enter: slides in, fades up
        // exit: begins once the bottom edge is above ~40% of the screen and finishes as it leaves, eased at both ends.
        // `reach` is where the bottom edge ends up when the page is scrolled all the way down; things that never get
        // that far up (the last section) keep their resting look instead of fading at the end of the page.
        const reach = bot - room;
        const can = clamp((vh * 0.3 - reach) / (vh * 0.15));
        o = smooth(clamp((vh * 0.42 - bot) / (vh * 0.5))) * can;
        const q = 1 - e;
        if (it.fx === 'left') {
          tx = -q * 90 * TRAVEL;
          ty = q * 30 * TRAVEL;
        } else if (it.fx === 'scale') {
          ty = q * 70 * TRAVEL;
          sc = 0.92 + 0.08 * e;
        } else {
          ty = q * 64 * TRAVEL;
        }
        ty -= o * 52 * TRAVEL;
        sc -= o * (it.fx === 'scale' ? 0.07 : 0.06);
        tx += it.ex * o;
        rot = it.tilt * o;
        op = clamp(e * (1 - o));
      }
      if (it.speed) {
        let drift = (cy - vh / 2) * it.speed;
        if (it.max) drift = clamp(drift, -it.max, it.max);
        ty += drift;
      }
      if (it.hx) tx += (cy - vh / 2) * it.hx;
      // only touch the element when something actually changed (fewer style recalculations per scroll frame)
      const key = tx.toFixed(1) + '|' + ty.toFixed(1) + '|' + sc.toFixed(3) + '|' + op.toFixed(3) + '|' + rot.toFixed(2);
      if (key !== it.key) {
        it.key = key;
        if (it.par === 'py') {
          el.style.setProperty('--py', ty.toFixed(1) + 'px');
        } else if (it.fx || it.speed || it.hx) {
          el.style.translate = tx.toFixed(1) + 'px ' + ty.toFixed(1) + 'px';
          if (it.fx) {
            el.style.opacity = op.toFixed(3);
            el.style.scale = sc.toFixed(4);
            if (it.tilt) el.style.rotate = rot.toFixed(2) + 'deg';
          }
        }
      }
      it.off = ty;
      it.after?.(it, cy);
    }
    queued = false;
  }

  function schedule() {
    if (on && !queued) {
      queued = true;
      requestAnimationFrame(frame);
    }
  }
  const onClick = () => {
    setTimeout(schedule, 60);
    setTimeout(schedule, 500);
  };
  const reset = () => {
    items.forEach(({ el }) => {
      el.style.translate = '';
      el.style.opacity = '';
      el.style.scale = '';
      el.style.rotate = '';
      el.style.removeProperty('--py');
    });
    wall?.style.removeProperty('--sx');
    items.length = 0;
  };
  const start = () => {
    if (on) return;
    on = true;
    build();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    document.addEventListener('click', onClick);
    document.addEventListener('toggle', schedule, true);
    frame();
  };
  const stop = () => {
    if (!on) return;
    on = false;
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
    document.removeEventListener('click', onClick);
    document.removeEventListener('toggle', schedule, true);
    reset();
  };
  addEventListener('load', schedule);
  document.fonts?.ready.then(schedule);

  // follows the screen: also correct after rotating a phone or resizing a desktop window
  const light = matchMedia('(max-width: 720px), (hover: none) and (pointer: coarse)');
  const sync = () => (light.matches ? stop() : start());
  light.addEventListener('change', sync);
  sync();

  // 3. buttons lean toward the cursor (desktop only; the hero buttons already animate on scroll)
  if (FINE) {
    $$('.btn, .wall-btn').forEach((b) => {
      if (b.closest('.hero')) return;
      b.classList.add('mag');
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate =
          ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', () => {
        b.style.translate = '';
      });
    });
  }
}
