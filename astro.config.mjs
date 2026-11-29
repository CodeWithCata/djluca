import { defineConfig, fontProviders } from 'astro/config';
import externalizeInlineScripts from './integrations/externalize-inline-scripts.mjs';

// Canonical + absolute Open Graph URLs need the public address of the site.
// 1) SITE_URL (set it in Vercel > Settings > Environment Variables once you have a custom domain), else
// 2) the production domain Vercel gives the project automatically (also used for preview builds, so previews never become the canonical URL).
const site =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);

export default defineConfig({
  site,
  // one-page site: inline all CSS into the HTML (no render-blocking stylesheet request)
  build: { inlineStylesheets: 'always' },
  // moves inline <script>s into hashed files so the Content-Security-Policy in vercel.json can forbid inline scripts
  integrations: [externalizeInlineScripts()],
  // lets the dev / preview server answer requests that come through an ngrok tunnel
  vite: {
    server: { allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.io'] },
    preview: { allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.io'] },
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Unbounded',
      cssVariable: '--font-unbounded',
      weights: [800, 900],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Space Grotesk',
      cssVariable: '--font-space-grotesk',
      weights: [400, 500, 600],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Plus Jakarta Sans',
      cssVariable: '--font-plus-jakarta-sans',
      weights: [300, 400, 600, 700],
      styles: ['normal', 'italic'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Permanent Marker',
      cssVariable: '--font-permanent-marker',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Marker Felt', 'cursive'],
    },
  ],
});
