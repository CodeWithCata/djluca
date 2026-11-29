/** Pause endless animations in sections you can't see. */
export function initCards() {
  const cards = Array.from(document.querySelectorAll('.faq details, .cta'));
  cards.forEach((c) => c.classList.add('spot'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('off', !e.isIntersecting)),
      { rootMargin: '120px 0px' },
    );
    document.querySelectorAll('main section, .footer').forEach((s) => io.observe(s));
  }
}
