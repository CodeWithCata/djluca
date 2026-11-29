/** Floating photo wall: click a photo, use the arrows, swipe, or press the arrow keys. Also fits the GALLERY word. */
export function initGallery() {
  const wall = document.getElementById('wall');
  const cap = document.getElementById('wallCap');
  if (!wall || !cap) return;

  const scene = wall.firstElementChild as HTMLElement;
  const cam = scene.firstElementChild as HTMLElement;
  const shots = Array.from(cam.children) as HTMLElement[];
  const N = shots.length;
  let c = 0;
  let moved = false;

  // slots around the photo in focus (x, y in photo widths): two on each side
  const SD = [[1.5, 0.5], [1.35, -0.6], [-1.35, 0.6], [-1.5, -0.5]]; // desktop: spread out
  const SM = [[0.95, 0.3], [0.5, -0.9], [-0.5, 0.9], [-0.95, -0.3]]; // phone: taller, narrower
  const mq = matchMedia('(max-width:1000px)');
  const clampAbs = (v: number, m: number) => Math.max(-m, Math.min(m, v));

  function go(i: number) {
    c = (i + N) % N;
    shots.forEach((el, k) => {
      const r = (k - c + N) % N;
      const p = r ? (mq.matches ? SM : SD)[r - 1] : [0, 0];
      el.setAttribute('aria-current', String(k === c));
      el.style.setProperty('--x', String(p[0]));
      el.style.setProperty('--y', String(p[1]));
      // photos on the wall angle toward the one in focus; the focused one faces you
      el.style.setProperty('--ry', r ? clampAbs(-p[0] * 14, 20) + 'deg' : '0deg');
      el.style.setProperty('--rx', r ? clampAbs(p[1] * 8, 8) + 'deg' : '0deg');
    });
    cap!.textContent = shots[c].dataset.caption ?? '';
  }

  document.addEventListener('langchange', () => (cap!.textContent = shots[c].dataset.caption ?? ''));

  shots.forEach((el, k) =>
    el.addEventListener('click', () => {
      if (!moved) go(k);
    }),
  );
  document.getElementById('wallPrev')?.addEventListener('click', () => go(c - 1));
  document.getElementById('wallNext')?.addEventListener('click', () => go(c + 1));
  wall.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(c + 1);
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(c - 1);
    }
  });

  // swipe
  let x0: number | null = null;
  wall.addEventListener('pointerdown', (e) => {
    x0 = e.clientX;
    moved = false;
  });
  addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const d = e.clientX - x0;
    x0 = null;
    if (Math.abs(d) > 45) {
      moved = true;
      go(d < 0 ? c + 1 : c - 1);
    }
  });

  // the whole scene leans toward the mouse
  wall.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = wall.getBoundingClientRect();
    scene.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 16 + 'deg');
    scene.style.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * 12 + 'deg');
  });
  wall.addEventListener('pointerleave', () => {
    scene.style.setProperty('--rx', '0deg');
    scene.style.setProperty('--ry', '0deg');
  });

  go(0);
  mq.addEventListener('change', () => go(c));

  // --- fit the GALLERY word to the width of the gallery
  const word = document.getElementById('gtitle');
  const area = word?.closest<HTMLElement>('.wall-area');
  if (word && area) {
    let fw = -1;
    const fit = () => {
      fw = area.clientWidth;
      word.style.fontSize = '100px';
      const f = Math.min((100 * area.clientWidth * 0.97) / word.offsetWidth, 420);
      word.style.fontSize = f + 'px';
      area.style.setProperty('--gf', f + 'px');
    };
    fit();
    // resize: at most once per frame, and only when the width changed (the word is fitted to the width)
    let resizeRaf = 0;
    addEventListener('resize', () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        if (area.clientWidth !== fw) fit();
      });
    });
    addEventListener('load', fit);
    document.fonts?.ready.then(fit);
    document.addEventListener('langchange', fit); // GALERIE is a different width than GALLERY
  }
}
