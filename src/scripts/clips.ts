import { dictionaries, type Key } from '../data/i18n';
import { currentLang } from './lang';

/**
 * Tap-to-play video cards (the Studio section).
 *  - nothing is downloaded until someone presses play (preload="none"), which keeps the page light on phones
 *  - one video at a time; playback pauses when the card is scrolled out of view
 *  - at the end the card goes back to its poster image
 */
export function initClips() {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-clip]'));
  if (!cards.length) return;

  const players = cards.map((card) => {
    const video = card.querySelector<HTMLVideoElement>('video')!;
    const btn = card.querySelector<HTMLButtonElement>('.clip-btn')!;

    const label = () => {
      const d = dictionaries[currentLang()];
      btn.setAttribute('aria-label', `${d[video.paused ? 'studio.play' : 'studio.pause']}: ${d[card.dataset.title as Key]}`);
    };
    const setPlaying = (on: boolean) => {
      card.classList.toggle('is-playing', on);
      btn.setAttribute('aria-pressed', String(on));
      label();
    };

    btn.addEventListener('click', () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    });
    video.addEventListener('play', () => {
      players.forEach((o) => o.video !== video && !o.video.paused && o.video.pause());
      setPlaying(true);
    });
    video.addEventListener('playing', () => card.classList.add('is-started')); // first frame is on screen: hide the poster
    video.addEventListener('pause', () => setPlaying(false));
    video.addEventListener('timeupdate', () => {
      if (video.duration) card.style.setProperty('--prog', (video.currentTime / video.duration).toFixed(3));
    });
    video.addEventListener('ended', () => {
      video.currentTime = 0;
      card.classList.remove('is-started');
      card.style.setProperty('--prog', '0');
      setPlaying(false);
    });

    return { card, video, label };
  });

  // pause what you can't see
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        const v = e.target.querySelector('video')!;
        if (!e.isIntersecting && !v.paused) v.pause();
      }),
    );
    cards.forEach((c) => io.observe(c));
  }

  // the language may already be Romanian by now, and can change at any time
  const relabel = () => players.forEach((p) => p.label());
  relabel();
  document.addEventListener('langchange', relabel);
}
