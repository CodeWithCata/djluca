/** Fits the headline to the hero, lines the "glass" photo up with the background, and drives the scroll parallax. */
export function initHero() {
  const hero = document.getElementById('home');
  const h1 = document.getElementById('title');
  if (!hero || !h1) return;

  // intrinsic size of the glass photo (set from the image metadata in Hero.astro)
  const GW = Number(h1.dataset.glassW) || 1024;
  const GH = Number(h1.dataset.glassH) || 735;
  // how far the photo inside the letters slides up, as a share of its height.
  // 0 = exact see-through (mostly smooth fog), higher = shows the crowd and lights lower in the photo
  const SHIFT = 0.22;

  function fitTitle() {
    const parent = h1!.parentElement!;
    h1!.style.fontSize = '100px';
    const avail = parent.clientWidth - parseFloat(getComputedStyle(parent).paddingLeft) * 2;
    h1!.style.fontSize = Math.min((100 * avail * 0.94) / h1!.scrollWidth, 520) + 'px';
  }

  function alignGlass() {
    const W = hero!.clientWidth;
    const H = hero!.clientHeight;
    const k = Math.max(W / GW, H / GH);
    const w = GW * k;
    const t = GH * k;
    const st = h1!.style;
    st.setProperty('--gw', w + 'px');
    st.setProperty('--gh', t + 'px');
    st.setProperty('--gx', (W - w) * 0.5 - h1!.offsetLeft + 'px');
    st.setProperty('--gy', (H - t) * 0.4 - h1!.offsetTop - t * SHIFT + 'px');
  }

  let lw = -1;
  let lh = -1;
  const layout = () => {
    fitTitle();
    alignGlass();
    lw = hero!.clientWidth;
    lh = hero!.clientHeight;
  };
  layout();
  // resize: at most once per frame, and only when the hero actually changed size
  let resizeRaf = 0;
  addEventListener('resize', () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      if (hero!.clientWidth !== lw || hero!.clientHeight !== lh) layout();
    });
  });
  addEventListener('load', alignGlass);
  document.fonts?.ready.then(layout);

  // --- scroll motion: the DJ rises and grows, the crowd lags behind
  // Phones and touch devices skip it: updating the hero on every scroll frame is what made it laggy there. The hero then stays at rest (--p = 0).
  // Their parallax is pure CSS (scroll-driven animations in styles/mobile.css), which runs off the main thread.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const light = matchMedia('(max-width: 720px), (hover: none) and (pointer: coarse)');
  let ticking = false;
  let listening = false;
  function onScroll() {
    const p = Math.min(Math.max(scrollY / hero!.offsetHeight, 0), 1);
    hero!.style.setProperty('--p', p.toFixed(4));
    ticking = false;
  }
  const onScrollEvent = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  };
  // follows the screen: also correct after rotating a phone or resizing a desktop window
  function syncScrollMotion() {
    if (light.matches) {
      if (listening) removeEventListener('scroll', onScrollEvent);
      listening = false;
      hero!.style.setProperty('--p', '0');
    } else if (!listening) {
      addEventListener('scroll', onScrollEvent, { passive: true });
      listening = true;
      onScroll();
    }
  }
  light.addEventListener('change', syncScrollMotion);
  syncScrollMotion();
}
