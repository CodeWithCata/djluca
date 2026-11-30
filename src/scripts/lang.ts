import { dictionaries, DEFAULT_LANG, LANGS, type Key, type Lang } from '../data/i18n';
import { whatsappUrlFor } from '../data/site';

/**
 * Language switcher (English / Romanian).
 *  - data-i18n="key"                      -> replaces the element's content
 *  - data-i18n-attr="aria-label:key,..."  -> replaces those attributes
 *  - data-wa-link                          -> WhatsApp link with the message in the chosen language
 * The choice is remembered; the first time anyone visits, the site opens in Romanian (whatever their browser language is).
 */
const STORAGE_KEY = 'lang';

const isLang = (v: unknown): v is Lang => typeof v === 'string' && (LANGS as string[]).includes(v);

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {}
  return 'ro'; // new visitors always start in Romanian; the EN button switches (and remembers) English
}

export function applyLang(lang: Lang) {
  const dict = dictionaries[lang];
  const get = (k: string) => dict[k as Key];

  document.documentElement.lang = lang;

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const v = get(el.dataset.i18n!);
    if (v !== undefined) el.innerHTML = v;
  });

  document.querySelectorAll<HTMLElement>('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr!.split(',').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      const v = get(key);
      if (attr && v !== undefined) el.setAttribute(attr, v);
    });
  });

  document.querySelectorAll<HTMLElement>('.shot').forEach((el) => el.setAttribute('aria-label', dict['gallery.show'] + (el.dataset.caption ?? '')));

  document.querySelectorAll<HTMLAnchorElement>('[data-wa-link]').forEach((a) => (a.href = whatsappUrlFor(lang)));

  // page title + descriptions (search results and link previews read these). Other pages (404) name their own title key.
  const titleKey = (document.documentElement.dataset.titleKey ?? 'meta.title') as Key;
  document.title = dict[titleKey];
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')
    .forEach((m) => (m.content = dict['meta.description']));
  document
    .querySelectorAll<HTMLMetaElement>('meta[property="og:title"],meta[name="twitter:title"]')
    .forEach((m) => (m.content = dict[titleKey]));
  document.querySelector<HTMLMetaElement>('meta[property="og:locale"]')?.setAttribute('content', lang === 'ro' ? 'ro_RO' : 'en_US');

  // the menu button label depends on whether the menu is open
  const menuBtn = document.querySelector<HTMLButtonElement>('.menu-btn');
  if (menuBtn) {
    const open = document.body.classList.contains('menu-open');
    menuBtn.setAttribute('aria-label', dict[open ? 'nav.closeMenu' : 'nav.openMenu']);
  }

  // flag switch state
  document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach((b) => {
    const on = b.dataset.lang === lang;
    b.setAttribute('aria-pressed', String(on));
    b.classList.toggle('is-active', on);
  });

  // lets other scripts (the gallery caption) refresh their own text
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

export function currentLang(): Lang {
  const l = document.documentElement.lang;
  return isLang(l) ? l : DEFAULT_LANG;
}

export function initLang() {
  const buttons = document.querySelectorAll<HTMLButtonElement>('.lang-btn');
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const lang = b.dataset.lang;
      if (!isLang(lang) || lang === currentLang()) return;
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {}
      applyLang(lang);
    }),
  );

  // The default language is already rendered in the HTML (text, meta tags, flag buttons), so only another language needs work.
  const lang = initialLang();
  if (lang !== DEFAULT_LANG) applyLang(lang);

  // un-hide the page (see data-lang-pending in global.css) once every script has run: DOMContentLoaded fires after them.
  // If it is somehow missed, the 2.5 s timer in lang-boot.js releases the page anyway.
  const reveal = () => document.documentElement.removeAttribute('data-lang-pending');
  if (document.readyState === 'complete') reveal();
  else document.addEventListener('DOMContentLoaded', reveal, { once: true });
}
