import { dictionaries, type Key } from '../data/i18n';
import { currentLang } from './lang';

/**
 * The gramophone (Studio section).
 *  - pick a record: it flies from the shelf onto the platter (a FLIP transform from the shelf slot to the platter anchor),
 *    starts spinning, the tonearm swings down, the screen switches on and the mix plays
 *  - tap the screen to pause (the arm lifts and the record stops), tap it again to resume
 *  - tap the record on the platter, or pick the other one, and it goes back to the shelf
 *  - desktop: the gramophone is centred; when the record lands it makes room and the screen slides in beside it
 *  - phones: the screen is a modal popover (native <dialog>, blurred page behind). It opens when the record lands;
 *    the X, Escape, a tap outside or the system back gesture close it and take the record off the platter
 *  - when the video ends the record goes back to the shelf; playback also pauses when the section scrolls out of view
 *  - nothing is downloaded before the first record is chosen (preload="none")
 */

// the platter is an ellipse with ry/rx = 31/110, so a record tilted by acos(31/110) lies flat on it
const TILT = 'rotateX(73.6deg)';
const TIMING = { fly: 950, land: 1500 }; // ms after the record leaves the shelf: arm + spin start, screen + video start

type Item = { disc: HTMLButtonElement; slot: HTMLElement; src: string; poster: string; key: Key };

export function initGramophone() {
  const root = document.querySelector<HTMLElement>('[data-gp]');
  if (!root) return;
  const q = <T extends Element>(sel: string) => root.querySelector<T>(sel)!;

  const machine = q<HTMLElement>('.gp-machine');
  const anchor = q<HTMLElement>('.gp-anchor');
  const arm = q<SVGElement>('.gp-arm');
  const player = q<HTMLDialogElement>('.gp-screen');
  const closeBtn = q<HTMLButtonElement>('.gp-close');
  const tv = q<HTMLElement>('.gp-tv');
  const video = q<HTMLVideoElement>('.gp-video');
  const pp = q<HTMLButtonElement>('.gp-pp');

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 860px)');
  const dict = () => dictionaries[currentLang()];

  const items: Item[] = Array.from(root.querySelectorAll<HTMLElement>('.gp-item')).map((el) => {
    const disc = el.querySelector<HTMLButtonElement>('.gp-disc')!;
    return {
      disc,
      slot: el.querySelector<HTMLElement>('.gp-slot')!,
      src: disc.dataset.src!,
      poster: disc.dataset.poster!,
      key: disc.dataset.title as Key,
    };
  });

  let current: Item | null = null;
  let timers: number[] = [];
  let priming = false;

  const wait = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, reduce ? 0 : ms));
  const clearTimers = () => {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  };

  const labels = () => {
    const d = dict();
    items.forEach((it) => {
      const on = current === it;
      it.disc.setAttribute('aria-label', `${on ? d['studio.eject'] : d['studio.insert']}: ${d[it.key]}`);
      it.disc.setAttribute('aria-pressed', String(on));
    });
    pp.setAttribute('aria-label', `${video.paused ? d['studio.play'] : d['studio.pause']}${current ? `: ${d[current.key]}` : ''}`);
    closeBtn.setAttribute('aria-label', d['studio.close']);
    player.setAttribute('aria-label', current ? d[current.key] : d['studio.screen']);
  };

  /** the screen appears: beside the gramophone on desktop, as a modal popover (blurred, scroll-locked page) on phones */
  const openPopover = () => {
    root.classList.add('is-live');
    if (!phone.matches || player.matches(':modal')) return;
    if (player.open) player.close(); // drop the non-modal state first
    player.showModal();
    document.documentElement.classList.add('gp-lock');
  };
  const closePopover = () => {
    root.classList.remove('is-live');
    document.documentElement.classList.remove('gp-lock');
    if (player.matches(':modal')) player.close();
  };

  /** transform that carries a record from its shelf slot onto the platter */
  const platterTransform = (it: Item) => {
    const a = anchor.getBoundingClientRect();
    const s = it.slot.getBoundingClientRect();
    const dx = a.left + a.width / 2 - (s.left + s.width / 2);
    const dy = a.top + a.height / 2 - (s.top + s.height / 2);
    return `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) ${TILT} scale(${(a.width / s.width).toFixed(4)})`;
  };

  /** playing / paused look of the record, the arm and the screen */
  const setPlaying = (on: boolean) => {
    arm.classList.toggle('is-down', on);
    machine.classList.toggle('is-playing', on);
    tv.classList.toggle('is-paused', !on);
    current?.disc.classList.toggle('is-paused', !on);
    labels();
  };

  const eject = (it: Item) => {
    clearTimers();
    if (current === it) current = null;
    video.pause();
    arm.classList.remove('is-down');
    machine.classList.remove('is-playing');
    tv.classList.remove('is-on', 'is-paused');
    tv.style.setProperty('--prog', '0');
    it.disc.classList.remove('is-spin', 'is-paused', 'is-loaded');
    it.disc.style.transform = '';
    closePopover();
    labels();
  };

  /** the click is the one moment the browser allows sound: start the video inside it, then pause it until the record has landed */
  const prime = (it: Item) => {
    video.pause();
    video.poster = it.poster;
    video.src = it.src;
    priming = true;
    const p = video.play();
    if (p) {
      p.then(() => video.pause()).catch(() => {
        priming = false;
      });
    } else {
      priming = false;
    }
  };

  const load = (it: Item) => {
    root.classList.remove('gp-fresh');
    const swap = current !== null && current !== it;
    if (current) eject(current);
    clearTimers();
    prime(it);
    current = it;
    labels();

    const lead = swap ? 450 : 0; // let the old record leave first
    wait(() => {
      it.disc.classList.add('is-loaded');
      it.disc.style.transform = platterTransform(it);
    }, lead);
    wait(() => {
      it.disc.classList.add('is-spin');
      arm.classList.add('is-down');
      machine.classList.add('is-playing');
    }, lead + TIMING.fly);
    wait(() => {
      openPopover(); // desktop: the screen slides in; phones: the video pops up over the blurred page
      tv.classList.add('is-on');
      video.currentTime = 0;
      video.play().catch(() => setPlaying(false));
    }, lead + TIMING.land);
  };

  items.forEach((it) => it.disc.addEventListener('click', () => (current === it ? eject(it) : load(it))));

  // X: close the popover and take the record off the platter
  closeBtn.addEventListener('click', () => current && eject(current));
  // phones: a tap on the blurred area around the screen closes it too (the dialog itself is only that padding)
  player.addEventListener('click', (e) => {
    if (e.target === player && current && player.matches(':modal')) eject(current);
  });
  // Escape / the Android back gesture fire `cancel` before the dialog closes itself: route them through eject() too
  player.addEventListener('cancel', (e) => {
    e.preventDefault();
    if (current) eject(current);
    else closePopover();
  });

  pp.addEventListener('click', () => {
    if (!current) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  });

  video.addEventListener('play', () => {
    if (priming || !current) return;
    setPlaying(true);
  });
  video.addEventListener('pause', () => {
    if (priming) {
      priming = false; // the silent warm-up pause, not the visitor's
      return;
    }
    if (!current || video.ended || !tv.classList.contains('is-on')) return;
    setPlaying(false);
  });
  video.addEventListener('timeupdate', () => {
    if (video.duration) tv.style.setProperty('--prog', (video.currentTime / video.duration).toFixed(3));
  });
  video.addEventListener('ended', () => {
    if (current) eject(current);
  });

  // keep a landed record glued to the platter when the layout changes
  addEventListener('resize', () => {
    if (!current || !current.disc.classList.contains('is-loaded')) return;
    const d = current.disc;
    d.style.transition = 'none';
    d.style.transform = platterTransform(current);
    void d.offsetWidth;
    d.style.transition = '';
  });

  // phone <-> desktop (rotation, window resize): keep the screen in the right mode
  const syncMode = () => {
    if (!phone.matches) {
      document.documentElement.classList.remove('gp-lock');
      if (player.matches(':modal')) player.close();
      if (!player.open) player.show(); // desktop: the inline screen is always "open"; CSS keeps it hidden until a record lands
    } else if (player.open && !player.matches(':modal')) {
      player.close(); // phone: hidden until a record lands
      if (current && tv.classList.contains('is-on')) openPopover();
    }
  };
  phone.addEventListener('change', syncMode);
  syncMode();

  // pause what you can't see
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      if (entries.some((e) => !e.isIntersecting) && !video.paused) video.pause();
    }).observe(root);
  }

  labels();
  document.addEventListener('langchange', labels);
}
