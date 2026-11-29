/** The signature writes itself when it scrolls into view, and writes again each time you come back. */
export function initSignature() {
  const s = document.querySelector('.sig');
  if (!s || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  s.classList.add('ready');
  new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) s.classList.add('draw');
        else if (e.boundingClientRect.top > 0 || e.boundingClientRect.bottom < 0) s.classList.remove('draw');
      }),
    { threshold: 0.9 },
  ).observe(s);
}
