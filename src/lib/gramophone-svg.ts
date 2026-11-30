/**
 * The gramophone drawing for the "mixes" section (pure SVG, no image files): a violet-chrome horn on a DJ-controller
 * cabinet (neon edges, tick-marked platter, knobs and a LED equaliser that dances while a record plays).
 * Two layers share one 400x500 viewBox: the machine itself, and the tonearm layer that sits ABOVE the record
 * (so the needle can rest on it). The platter is an ellipse (rx 110, ry 31); the record is tilted onto it with
 * rotateX(73.6deg) because cos(73.6deg) = 31/110.
 */

/** flower-shaped brass bell outline: `k` petals, `amp` = how deep the scallops are */
function bell(cx: number, cy: number, rx: number, ry: number, amp: number, k = 8): string {
  const pts: string[] = [];
  const N = 288;
  for (let i = 0; i < N; i++) {
    const th = (i / N) * Math.PI * 2;
    const r = 1 - amp * (1 - Math.abs(Math.cos((k / 2) * th)));
    pts.push(`${(cx + rx * r * Math.cos(th)).toFixed(1)} ${(cy + ry * r * Math.sin(th)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

// LEDs on the petal tips of the outer rim (violet-white, every other one pink)
const leds = Array.from({ length: 8 }, (_, j) => {
  const th = (j * Math.PI) / 4;
  const fill = j % 2 ? '#ff8fa8' : '#f6f0ff';
  return `<circle cx="${(190 + 128 * 0.9 * Math.cos(th)).toFixed(1)}" cy="${(118 + 100 * 0.9 * Math.sin(th)).toFixed(1)}" r="3.2" fill="${fill}" stroke="#2a1466" stroke-width="1" filter="url(#gpGlow)"/>`;
}).join('');

// tick marks round the platter, like a jog wheel
const ticks = Array.from({ length: 72 }, (_, i) => {
  const th = (i / 72) * Math.PI * 2;
  const c = Math.cos(th);
  const sn = Math.sin(th);
  const long = i % 6 === 0;
  const r1 = long ? 99 : 102;
  return `M${(165 + r1 * c).toFixed(1)} ${(355 + r1 * 0.28 * sn).toFixed(1)}L${(165 + 107 * c).toFixed(1)} ${(355 + 107 * 0.28 * sn).toFixed(1)}`;
}).join('');

// LED equaliser: 13 bars (they scale from the bottom; rest height --r, speed --d, offset --l are set per bar)
const eq = Array.from({ length: 13 }, (_, i) => {
  const rest = [0.35, 0.55, 0.4, 0.7, 0.3, 0.6, 0.45, 0.8, 0.35, 0.55, 0.3, 0.65, 0.4][i];
  const dur = (0.55 + ((i * 37) % 50) / 100).toFixed(2);
  const lag = (-((i * 29) % 70) / 100).toFixed(2);
  return `<rect x="${125 + i * 12}" y="405" width="6" height="20" rx="1.5" fill="url(#gpEqG)" style="--r:${rest};--d:${dur}s;--l:${lag}s"/>`;
}).join('');

const knob = (cx: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `<circle cx="${cx}" cy="415" r="19" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="1.4 4.4" opacity=".8"/>
<circle cx="${cx}" cy="415" r="14" fill="url(#gpChrome)" stroke="#07050d" stroke-width="1.5"/>
<circle cx="${cx}" cy="415" r="9" fill="#120d24" stroke="#ffffff" stroke-width="1"/>
<path d="M${cx} 415 L${(cx + 8 * Math.sin(a)).toFixed(1)} ${(415 - 8 * Math.cos(a)).toFixed(1)}" stroke="#ffffff" stroke-width="2" stroke-linecap="round" filter="url(#gpGlow)"/>`;
};

export const machineSvg = `<svg class="gp-svg" viewBox="0 0 400 500" aria-hidden="true" focusable="false">
<defs>
  <radialGradient id="gpChrome" cx=".35" cy=".3" r=".95"><stop offset="0" stop-color="#ffffff"/><stop offset=".32" stop-color="#d8ccff"/><stop offset=".7" stop-color="#8a62ec"/><stop offset="1" stop-color="#2d1670"/></radialGradient>
  <radialGradient id="gpChromeIn" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#150a36"/><stop offset=".5" stop-color="#5b34c9"/><stop offset=".88" stop-color="#ffffff"/><stop offset="1" stop-color="#8b5cf6"/></radialGradient>
  <radialGradient id="gpCavity" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#000"/><stop offset=".6" stop-color="#0a0620"/><stop offset="1" stop-color="#2a1560"/></radialGradient>
  <linearGradient id="gpTube" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3d2a85"/><stop offset=".38" stop-color="#ffffff"/><stop offset=".7" stop-color="#b79cff"/><stop offset="1" stop-color="#2f1c70"/></linearGradient>
  <linearGradient id="gpBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2448"/><stop offset=".55" stop-color="#16112a"/><stop offset="1" stop-color="#0a0714"/></linearGradient>
  <linearGradient id="gpTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f3466"/><stop offset="1" stop-color="#1c1632"/></linearGradient>
  <linearGradient id="gpSig" gradientUnits="userSpaceOnUse" x1="24" y1="0" x2="278" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9ccff"/></linearGradient>
  <linearGradient id="gpMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3060"/><stop offset="1" stop-color="#0f0b1d"/></linearGradient>
  <linearGradient id="gpEqG" gradientUnits="userSpaceOnUse" x1="0" y1="425" x2="0" y2="405"><stop offset="0" stop-color="#8b5cf6"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#ff9db4"/></linearGradient>
  <radialGradient id="gpShadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="gpUnder" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".6"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>
  <pattern id="gpSeg" width="4" height="4" patternUnits="userSpaceOnUse"><rect y="2.8" width="4" height="1.4" fill="#0a0713"/></pattern>
  <filter id="gpGlow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>

<ellipse cx="200" cy="482" rx="196" ry="20" fill="url(#gpUnder)"/>
<ellipse cx="200" cy="480" rx="190" ry="14" fill="url(#gpShadow)"/>

<!-- neck: curves down from behind the bell into the cabinet -->
<path d="M200 200 C 228 238, 268 246, 252 326" fill="none" stroke="#150c33" stroke-width="24" stroke-linecap="round"/>
<path d="M200 200 C 228 238, 268 246, 252 326" fill="none" stroke="url(#gpTube)" stroke-width="20" stroke-linecap="round"/>
<path d="M196 204 C 222 240, 258 248, 246 322" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="3" stroke-linecap="round"/>

<!-- bell -->
<g transform="rotate(-9 190 118)">
  <path d="${bell(190, 118, 128, 100, 0.12)}" fill="url(#gpChrome)" stroke="#1d0f4a" stroke-width="2"/>
  <path d="${bell(190, 118, 126, 98, 0.12)}" fill="none" stroke="#ffffff" stroke-width="2.2" opacity=".7" filter="url(#gpGlow)"/>
  <path d="${bell(186, 124, 104, 80, 0.1)}" fill="url(#gpChromeIn)" stroke="#3a1d8f" stroke-width="1.5"/>
  <path d="${bell(182, 130, 80, 60, 0.08)}" fill="url(#gpChrome)" opacity=".92" stroke="#1d0f4a" stroke-width="1.5"/>
  <ellipse cx="180" cy="134" rx="52" ry="38" fill="url(#gpCavity)"/>
  <ellipse cx="180" cy="134" rx="42" ry="30" fill="none" stroke="#8b5cf6" stroke-width="1.4" opacity=".6"/>
  <ellipse cx="180" cy="134" rx="30" ry="21" fill="none" stroke="#8b5cf6" stroke-width="1.4" opacity=".45"/>
  <ellipse cx="180" cy="134" rx="18" ry="12" fill="none" stroke="#ffffff" stroke-width="1.4" opacity=".6"/>
  ${leds}
</g>

<!-- cabinet -->
<path d="M48 318 L352 318 L380 392 L20 392 Z" fill="url(#gpTop)" stroke="#07050d" stroke-width="2" stroke-linejoin="round"/>
<path d="M50 320 L350 320" stroke="rgba(255,255,255,.6)" stroke-width="1.2"/>
<rect x="22" y="392" width="356" height="80" rx="9" fill="url(#gpBody)" stroke="#07050d" stroke-width="2"/>
<path d="M24 392.5 L376 392.5" stroke="#f1ebff" stroke-width="2.2" stroke-linecap="round" filter="url(#gpGlow)"/>
<ellipse cx="252" cy="326" rx="23" ry="7" fill="url(#gpTube)" stroke="#1d1040" stroke-width="1.5"/>

<!-- platter: jog-wheel style, neon ring + tick marks -->
<ellipse cx="165" cy="358" rx="113" ry="33" fill="#05030b" opacity=".6"/>
<ellipse cx="165" cy="355" rx="110" ry="31" fill="url(#gpMetal)" stroke="#d4cbef" stroke-width="1.5"/>
<ellipse cx="165" cy="355" rx="113" ry="32.5" fill="none" stroke="#ffffff" stroke-width="1.6" opacity=".85" filter="url(#gpGlow)"/>
<path d="${ticks}" fill="none" stroke="#ffffff" stroke-width="1" opacity=".7"/>
<ellipse cx="165" cy="355" rx="96" ry="26.5" fill="#0b0813"/>

<!-- front: chrome columns, knobs and the LED equaliser -->
<rect x="34" y="398" width="17" height="68" rx="3" fill="url(#gpTube)" stroke="#1d1040"/>
<rect x="349" y="398" width="17" height="68" rx="3" fill="url(#gpTube)" stroke="#1d1040"/>
<rect x="31" y="394" width="23" height="7" rx="2" fill="#ffffff" stroke="#3a1d8f"/>
<rect x="346" y="394" width="23" height="7" rx="2" fill="#ffffff" stroke="#3a1d8f"/>
${knob(84, -40)}
${knob(316, 50)}
<rect x="116" y="399" width="168" height="32" rx="6" fill="#08050f" stroke="#f1ecff" stroke-width="1.5"/>
<!-- signature: the same hand-drawn "Luca" as the About section, written on the front of the cabinet -->
<g transform="rotate(-4 200 452) translate(145.6 431.3) scale(.36)" fill="none" stroke="url(#gpSig)" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M88 18C70 6 52 14 56 40C60 66 62 84 50 92C40 98 30 90 40 82C50 74 70 88 96 88C101 80 104 66 108 58C109 72 112 86 124 86C134 86 137 72 138 58C139 72 142 86 152 86C158 86 162 84 166 80"/>
  <path d="M198 66C188 56 168 58 166 76C164 94 184 98 198 84"/>
  <path d="M244 66C232 54 212 60 210 78C208 96 230 98 244 82L245 62C245 74 246 86 252 88C260 92 268 82 278 78"/>
  <path d="M24 106C80 98 170 98 270 100"/>
</g>
<g class="gp-bars">${eq}</g>
<rect x="125" y="405" width="150" height="20" fill="url(#gpSeg)"/>
</svg>`;

export const armSvg = `<svg class="gp-arm-layer" viewBox="0 0 400 500" aria-hidden="true" focusable="false">
<defs>
  <linearGradient id="gpArmG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9a78ff"/></linearGradient>
</defs>
<!-- spindle -->
<ellipse cx="165" cy="355" rx="4" ry="2" fill="#ffffff" stroke="#3a1d8f" stroke-width=".8"/>
<!-- pivot + tonearm (drawn in its PLAYING pose; the rest pose is a CSS rotation) -->
<ellipse cx="305" cy="333" rx="13" ry="7" fill="url(#gpArmG)" stroke="#1d1040" stroke-width="1.2"/>
<g class="gp-arm" style="transform-box:view-box;transform-origin:305px 330px">
  <path d="M305 330 L318 327" stroke="#5b34c9" stroke-width="9" stroke-linecap="round"/>
  <path d="M305 330 L264 340 L244 351" fill="none" stroke="#150c33" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M305 330 L264 340 L244 351" fill="none" stroke="url(#gpArmG)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="233" y="347" width="19" height="8" rx="2" transform="rotate(27 242 351)" fill="#120d24" stroke="#ffffff" stroke-width=".9"/>
  <circle cx="305" cy="330" r="6" fill="#ffffff" stroke="#2a1466" stroke-width="1"/>
</g>
</svg>`;
