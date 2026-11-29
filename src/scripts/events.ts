/** Hover, focus or tap a panel to open it. Only one is open at a time. */
export function initEvents() {
  const panels = Array.from(document.querySelectorAll<HTMLElement>('.ev'));
  if (!panels.length) return;
  const open = (p: HTMLElement) => panels.forEach((e) => e.classList.toggle('on', e === p));
  panels.forEach((p) => {
    p.addEventListener('click', () => open(p));
    p.addEventListener('focus', () => open(p));
    p.addEventListener('mouseenter', () => {
      if (matchMedia('(hover:hover)').matches) open(p);
    });
  });
}
