import { dictionaries, DEFAULT_LANG, type Lang } from './i18n';

export const SITE = {
  name: 'DJ Luca',
  title: 'DJ Luca – Music, vibes, good times',
  description:
    'DJ Luca plays house, dance and the biggest party hits at weddings, birthdays, clubs and private parties. Book him for your next event.',
} as const;

export const LINKS = {
  instagram: 'https://www.instagram.com/luca_dumitrescudj/',
  tiktok: 'https://www.tiktok.com/@dj.luca4',
  youtube: '#', // TODO: add the YouTube channel URL
} as const;

// DJ Luca's WhatsApp number: international format, digits only (+40 770 745 963)
const WHATSAPP_NUMBER = '40770745963';

/** WhatsApp link with the pre-filled message in the given language (the message lives in data/i18n.ts). */
export const whatsappUrlFor = (lang: Lang) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(dictionaries[lang]['wa.message'])}`;

export const whatsappUrl = whatsappUrlFor(DEFAULT_LANG);
