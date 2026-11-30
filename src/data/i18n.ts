/**
 * All visible text, in both languages. English is rendered into the HTML at build time (so the page works
 * without JavaScript and is good for SEO); the language switcher swaps in Romanian (or back) in the browser.
 * To change a sentence, edit it here. Keys are used in the components as data-i18n="key".
 */
export type Lang = 'en' | 'ro';
export const LANGS: Lang[] = ['en', 'ro'];
export const DEFAULT_LANG: Lang = 'en';

export const en = {
  'meta.title': 'DJ Luca – Music, vibes, good times',
  'meta.description':
    'DJ Luca plays house, dance and the biggest party hits at weddings, birthdays, clubs and private parties. Book him for your next event.',

  'nav.home': 'Home',
  'nav.gallery': 'Gallery',
  'nav.contact': 'Contact',
  'nav.main': 'Main',
  'nav.brand': 'DJ Luca, back to top',
  'nav.openMenu': 'Open menu',
  'nav.closeMenu': 'Close menu',
  'nav.language': 'Language',
  'nav.langEn': 'English',
  'nav.langRo': 'Română',

  'hero.music': 'Music',
  'hero.vibes': 'Vibes',
  'hero.good': 'Good times',
  'hero.book': 'Book Me',
  'hero.gallery': 'View Gallery',

  'gallery.title': 'GALLERY',
  'gallery.label': 'Photo gallery. Use the arrow keys to move between photos.',
  'gallery.prev': 'Previous photo',
  'gallery.next': 'Next photo',
  'gallery.show': 'Show: ',
  'gallery.view': 'View photo',
  'gallery.1': 'Crowd with hands up under purple smoke',
  'gallery.2': 'DJ decks and mixer',
  'gallery.3': 'Stage lights over a packed crowd',
  'gallery.4': 'Disco ball above the dance floor',
  'gallery.5': 'Headphones on the booth',

  'about.eyebrow': 'About me',
  'about.title': 'Hi, I’m <em>Luca!</em>',
  'about.photo': 'DJ Luca at the controller',
  'about.p1':
    'I’m a DJ who lives for the energy of the crowd and the power of music. I mix house, dance and the biggest party hits, <span class="hl">creating sets that</span> bring people together and turn moments into memories.',
  'about.p2': 'Music isn’t just what I do — <span class="hl">it’s who I am.</span>',
  'about.sig': 'Luca, signature',

  'events.title': 'Events I play',
  'events.cta': 'Check my date',
  'events.wedding': 'Weddings',
  'events.wedding.text': 'Your first dance to the last song, with music your guests will remember.',
  'events.birthday': 'Birthdays',
  'events.birthday.text': 'A set built around you and the people you want on the dance floor.',
  'events.club': 'Clubs',
  'events.club.text': 'House and dance that keeps the floor full from the first track to close.',
  'events.party': 'Private parties',
  'events.party.text': 'House parties, company nights and anything in between.',

  'faq.title': 'Good to know',
  'faq.1.q': 'How do I book you?',
  'faq.1.a':
    'Send me a message on WhatsApp with the date, the place and the type of event. I’ll get back to you and confirm if I’m free.',
  'faq.2.q': 'Which areas do you travel to?',
  'faq.2.a':
    'I’m happy to travel for events. Tell me the date and location and I’ll confirm availability and any travel costs.',
  'faq.3.q': 'Do you bring your own equipment?',
  'faq.3.a':
    'Yes, I bring my own DJ setup. If the venue already has a sound system, I can plug into it. Tell me about the venue and I’ll let you know what’s needed.',
  'faq.4.q': 'How far ahead should I book?',
  'faq.4.a':
    'As early as you can, especially for weekends and wedding season. A few weeks ahead is ideal, but ask me anyway if your date is close.',
  'faq.5.q': 'Can I request songs?',
  'faq.5.a': 'Of course. Send me your must-play songs, and anything you don’t want to hear, before the event.',

  'tiktok.title': 'Watch me mix on <em>TikTok</em>',
  'tiktok.text': 'Studio sessions, new mixes and nights on the dance floor. Follow along and catch the next set.',
  'tiktok.follow': 'Follow @dj.luca4',
  'tiktok.open': 'Open DJ Luca on TikTok',

  'contact.title': '<span>Let’s</span> connect!',
  'contact.text': 'Book me for your next event.',

  'wa.label': 'Book Luca on WhatsApp',
  'wa.message': "Hi Luca! I'd like to book you for an event.",

  'studio.title': 'A few of the <em>mixes</em>',
  'studio.play': 'Play video',
  'studio.close': 'Close video',
  'studio.screen': 'Video player',
  'studio.pause': 'Pause video',
  'studio.pick': 'Pick a record',
  'studio.standby': 'Waiting for a record…',
  'studio.insert': 'Put the record on',
  'studio.eject': 'Take the record off',
  'studio.v1': 'Live on the decks',
  'studio.v2': 'Hands on the controller',

  '404.meta': 'Page not found – DJ Luca',
  '404.eyebrow': 'Page not found',
  '404.title': 'This track doesn’t exist',
  '404.text': 'The page you’re looking for has moved or never existed. Let’s get you back to the party.',
  '404.back': 'Back to home',
} as const;

export type Key = keyof typeof en;

export const ro: Record<Key, string> = {
  'meta.title': 'DJ Luca – Muzică, vibe, momente de neuitat',
  'meta.description':
    'DJ Luca mixează house, dance și cele mai mari hituri de petrecere la nunți, zile de naștere, cluburi și petreceri private. Rezervă-l pentru următorul tău eveniment.',

  'nav.home': 'Acasă',
  'nav.gallery': 'Galerie',
  'nav.contact': 'Contact',
  'nav.main': 'Principal',
  'nav.brand': 'DJ Luca, înapoi sus',
  'nav.openMenu': 'Deschide meniul',
  'nav.closeMenu': 'Închide meniul',
  'nav.language': 'Limba',
  'nav.langEn': 'English',
  'nav.langRo': 'Română',

  'hero.music': 'Muzică',
  'hero.vibes': 'Vibe',
  'hero.good': 'Momente faine',
  'hero.book': 'Rezervă-mă',
  'hero.gallery': 'Vezi galeria',

  'gallery.title': 'GALERIE',
  'gallery.label': 'Galerie foto. Folosește tastele săgeți pentru a trece de la o fotografie la alta.',
  'gallery.prev': 'Fotografia anterioară',
  'gallery.next': 'Fotografia următoare',
  'gallery.show': 'Arată: ',
  'gallery.view': 'Vezi fotografia',
  'gallery.1': 'Public cu mâinile ridicate, sub fum violet',
  'gallery.2': 'Echipament DJ și mixer',
  'gallery.3': 'Luminile scenei deasupra unei mulțimi înghesuite',
  'gallery.4': 'Glob disco deasupra ringului de dans',
  'gallery.5': 'Căști pe pupitrul DJ-ului',

  'about.eyebrow': 'Despre mine',
  'about.title': 'Salut, sunt <em>Luca!</em>',
  'about.photo': 'DJ Luca la controller',
  'about.p1':
    'Sunt un DJ care trăiește pentru energia publicului și puterea muzicii. Mixez house, dance și cele mai mari hituri de petrecere, <span class="hl">creând seturi care</span> aduc oamenii împreună și transformă clipele în amintiri.',
  'about.p2': 'Muzica nu e doar ceea ce fac — <span class="hl">e ceea ce sunt.</span>',
  'about.sig': 'Luca, semnătură',

  'events.title': 'Evenimente la care cânt',
  'events.cta': 'Verifică data mea',
  'events.wedding': 'Nunți',
  'events.wedding.text': 'De la primul dans până la ultima melodie, cu muzică pe care invitații tăi și-o vor aminti.',
  'events.birthday': 'Zile de naștere',
  'events.birthday.text': 'Un set construit în jurul tău și al oamenilor pe care vrei să-i vezi pe ringul de dans.',
  'events.club': 'Cluburi',
  'events.club.text': 'House și dance care țin ringul plin de la prima piesă până la închidere.',
  'events.party': 'Petreceri private',
  'events.party.text': 'Petreceri acasă, seri de firmă și orice între ele.',

  'faq.title': 'Bine de știut',
  'faq.1.q': 'Cum te pot rezerva?',
  'faq.1.a':
    'Trimite-mi un mesaj pe WhatsApp cu data, locul și tipul evenimentului. Revin cu un răspuns și îți confirm dacă sunt liber.',
  'faq.2.q': 'În ce zone te deplasezi?',
  'faq.2.a':
    'Mă deplasez cu drag pentru evenimente. Spune-mi data și locația, iar eu îți confirm disponibilitatea și eventualele costuri de transport.',
  'faq.3.q': 'Vii cu echipamentul tău?',
  'faq.3.a':
    'Da, vin cu propriul echipament DJ. Dacă locația are deja sistem de sunet, mă pot conecta la el. Spune-mi despre locație și îți zic ce e nevoie.',
  'faq.4.q': 'Cu cât timp înainte ar trebui să rezerv?',
  'faq.4.a':
    'Cât mai devreme, mai ales pentru weekenduri și sezonul nunților. Cu câteva săptămâni înainte e ideal, dar întreabă-mă oricum dacă data ta e aproape.',
  'faq.5.q': 'Pot cere melodii?',
  'faq.5.a':
    'Sigur. Trimite-mi melodiile care trebuie neapărat puse și pe cele pe care nu vrei să le auzi, înainte de eveniment.',

  'tiktok.title': 'Vezi-mă cum mixez pe <em>TikTok</em>',
  'tiktok.text':
    'Sesiuni de studio, mixuri noi și nopți pe ringul de dans. Urmărește-mă și nu rata următorul set.',
  'tiktok.follow': 'Urmărește @dj.luca4',
  'tiktok.open': 'Deschide DJ Luca pe TikTok',

  'contact.title': '<span>Hai să</span> vorbim!',
  'contact.text': 'Rezervă-mă pentru următorul tău eveniment.',

  'wa.label': 'Rezervă-l pe Luca pe WhatsApp',
  'wa.message': 'Salut Luca! Aș vrea să te rezerv pentru un eveniment.',

  'studio.title': 'Câteva dintre <em>mixaje</em>',
  'studio.play': 'Redă videoclipul',
  'studio.close': 'Închide videoclipul',
  'studio.screen': 'Player video',
  'studio.pause': 'Pune videoclipul pe pauză',
  'studio.pick': 'Alege un disc',
  'studio.standby': 'Aștept un disc…',
  'studio.insert': 'Pune discul',
  'studio.eject': 'Ia discul',
  'studio.v1': 'Live la console',
  'studio.v2': 'Mâinile pe controller',

  '404.meta': 'Pagina nu a fost găsită – DJ Luca',
  '404.eyebrow': 'Pagina nu există',
  '404.title': 'Piesa asta nu există',
  '404.text': 'Pagina pe care o cauți s-a mutat sau nu a existat niciodată. Hai înapoi la petrecere.',
  '404.back': 'Înapoi acasă',
};

export const dictionaries: Record<Lang, Record<Key, string>> = { en, ro };

/** Build-time helper: the English text for a key (what is rendered into the HTML). */
export const t = (key: Key): string => en[key];
