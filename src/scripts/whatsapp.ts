/** Hides the floating WhatsApp button while the contact section is on screen. */
export function initWhatsAppFloat() {
  const wa = document.querySelector('.wa-float');
  const contact = document.getElementById('contact');
  if (!wa || !contact) return;
  new IntersectionObserver((entries) => entries.forEach((e) => wa.classList.toggle('is-hidden', e.isIntersecting)), {
    threshold: 0.4,
  }).observe(contact);
}
