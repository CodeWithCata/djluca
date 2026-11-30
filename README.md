# DJ Luca website (Astro)

```
pnpm install
pnpm dev           # http://localhost:4321
pnpm build         # static output in dist/
pnpm preview
pnpm tunnel        # ngrok http 4321 (run in a second terminal while pnpm dev is running)
```

Needs Node 22+. The first build downloads the Google fonts and caches them locally, so it needs internet once.
Set `SITE_URL=https://your-domain` when building to get canonical and absolute Open Graph URLs.

Where things live:

- `src/data/site.ts`: WhatsApp number and message, social links, page title and description
- `src/components/*.astro`: one file per section (markup, its own scoped CSS, and the copy for that section)
- `src/styles/global.css`: design tokens, buttons, shared keyframes
- `src/scripts/*.ts`: client behaviour (gallery wall, header, scroll motion, ...), only loaded as small bundled modules
- `src/assets/images`: source images; they are converted to optimized WebP at build time (see `src/lib/images.ts`)
- `public/`: favicon and robots.txt

## Languages (English / Romanian)

The navbar has a flag switch (EN / RO). All visible text lives in `src/data/i18n.ts`, in two dictionaries (`en` and `ro`).
English is rendered into the HTML at build time; `src/scripts/lang.ts` swaps the text when a flag is clicked.
The choice is remembered in the browser (first visit: Romanian browsers get Romanian, everyone else English).

- Change a sentence: edit it in `src/data/i18n.ts`.
- Add new text: add a key to both dictionaries, then in a component use `data-i18n="key"` (text) or
  `data-i18n-attr="aria-label:key"` (attributes), and render `{t('key')}` as the English default.
- The WhatsApp pre-filled message also follows the language (`wa.message`).

## Deploying on Vercel

1. Run `pnpm install` once and **commit `pnpm-lock.yaml`**. Vercel uses it to pick pnpm and to install exactly the versions you tested (no lockfile = whatever is newest in the `^` range on the day you deploy).
2. Push to GitHub/GitLab and import the repo in Vercel. Framework preset: Astro (detected). No build settings to change.
3. Optional: add the env var `SITE_URL=https://your-domain` once you have a custom domain. Until then the canonical and Open Graph URLs use the `*.vercel.app` production domain automatically.
4. Before going live, add the YouTube channel link (`LINKS.youtube` in `src/data/site.ts`); until then the YouTube icon in the header just scrolls to the top.

### What is set up for speed and safety

- `vercel.json`: security headers on every response (strict Content-Security-Policy, HSTS, nosniff, frame blocking, referrer and permissions policies, COOP) and one-year immutable caching for everything in `/_astro/` (all file names are content-hashed). The HTML itself is always revalidated, so a new deploy shows up at once.
- `integrations/externalize-inline-scripts.mjs`: at build time, moves any inline `<script>` into a hashed file so the CSP can use `script-src 'self'` with no `'unsafe-inline'`. If you add a third-party script (analytics, a map, a video embed), add its origin to the CSP in `vercel.json`, otherwise the browser will block it.
- All CSS is inlined into the HTML (one page, so no extra render-blocking request). Fonts are self-hosted by Astro at build time, so there is no request to Google when people visit.
- Images are converted to WebP at build time; the two hero images are preloaded.

Check after deploying: https://securityheaders.com and https://pagespeed.web.dev (and the browser console should show no CSP errors).

### Extras

- **No language flash:** `src/scripts/lang-boot.js` is a tiny script in the `<head>` that hides the page for returning Romanian visitors until the text is switched (it follows the same rule as `lang.ts`: saved choice first, then browser language). English visitors are not affected. It is the one inline script on the site and is allowed in the CSP by its hash. **If you ever edit `lang-boot.js`, run `pnpm build`, copy the hash from the warning it prints, and replace the old `'sha256-...'` in `script-src` in `vercel.json`.** If you forget, nothing breaks, the flash just comes back.
- **404 page:** `src/pages/404.astro` (English and Romanian, texts in `i18n.ts`). Vercel serves it automatically for unknown URLs.
- **Apple icon:** `public/apple-touch-icon.png` (180 x 180, the logo on the site's dark color) is what iPhones use when someone adds the site to the home screen.
- **security.txt:** `public/.well-known/security.txt` tells security researchers how to reach you. It currently points to the Instagram profile; to use an email instead, change the line to `Contact: mailto:you@example.com`. The standard requires an expiry date, so **renew `Expires` once a year** (now 2027-11-01).

### Studio section (videos + photos)

- `src/components/Studio.astro`: two tap-to-play phone players and three photos, between About and Events. Texts in `i18n.ts` (`studio.*`, English and Romanian).
- Videos live in `src/assets/video/` (H.264, 540 x 960, `faststart`). They are not downloaded until someone presses play; the poster images load lazily. To swap a clip, replace the file and its poster in `src/assets/images/` (`*-poster.jpg`), keeping the 9:16 shape.
- The CSP in `vercel.json` has `media-src 'self'` for this. If videos are ever hosted elsewhere (YouTube, Cloudinary...), add that origin there.
