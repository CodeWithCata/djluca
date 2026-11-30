/**
 * Studio section: the one-time entrance details. (The big scroll-linked rise and exit lives in motion.ts.)
 *
 * Each part of the section gets a flag on <section id="studio"> the first time it is properly on screen:
 *   .st-in-title    the heading comes into focus
 *   .st-in-machine  the LED bars climb, the tonearm settles
 *   .st-in-shelf    the records rise onto the shelf one after the other, then the "pick a record" hint fades in
 * The CSS for all of it is in Studio.astro and only applies once .st-anim is on the section, so with no JavaScript,
 * with "reduce motion", or without IntersectionObserver nothing is hidden and nothing animates.
 */
export function initStudioReveal() {
  const section = document.querySelector<HTMLElement>('#studio');
  if (!section || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const arm = section.querySelector<SVGElement>('.gp-arm');
  const steps: { sel: string; flag: string; at: number; run?: () => void }[] = [
    { sel: '.st-copy', flag: 'st-in-title', at: 0.6 },
    {
      sel: '.gp-machine',
      flag: 'st-in-machine',
      at: 0.35,
      run: () => {
        // the arm is the one part that needs a keyframe (a transition would also fire on every later lift of the arm)
        if (!arm) return;
        arm.classList.add('is-intro');
        arm.addEventListener('animationend', () => arm.classList.remove('is-intro'), { once: true });
      },
    },
    { sel: '.gp-shelf', flag: 'st-in-shelf', at: 0.7 },
  ];

  const found = steps.map((s) => ({ ...s, el: section.querySelector<HTMLElement>(s.sel) })).filter((s) => s.el);
  if (!found.length) return;

  section.classList.add('st-anim');

  const thresholds = Array.from({ length: 11 }, (_, i) => i / 10);
  found.forEach((s) => {
    const io = new IntersectionObserver(
      ([e]) => {
        // "properly on screen": the wanted share of the element, or at least ~half of a short window for tall elements
        if (!e.isIntersecting) return;
        if (e.intersectionRatio < s.at && e.intersectionRect.height < innerHeight * 0.45) return;
        section.classList.add(s.flag);
        s.run?.();
        io.disconnect(); // once only
      },
      { threshold: thresholds, rootMargin: '0px 0px -6% 0px' },
    );
    io.observe(s.el!);
  });
}
