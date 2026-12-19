import type { BusinessConfig } from './types'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  LOUB VISION — client configuration
 *  All client data for this card lives here. See README.md › Personnalisation.
 *
 *  ✓ Taken from the client's printed card and validated by the client: name,
 *    title, both phone numbers, WhatsApp, e-mail, address, logo, services,
 *    "Franchisé VISION UNIK France".
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const business: BusinessConfig = {
  company: {
    name: 'Loub Vision',
    activity: 'Opticien · Optométriste',
    slogan: 'Examen de vue, montures et verres adaptés à votre visage, à Témara.',
    eyebrow: 'Franchisé Vision Unik France',
  },

  logo: {
    // The printed card's logo is redrawn in code (src/components/ui/Wordmark.tsx):
    // "Loub Vision" in bold italic, the first "o" drawn as the orange eye.
    alt: 'Loub Vision, opticien à Témara',
    wordmark: { primary: 'Loub Vision', secondary: 'OPTIQUE · TÉMARA' },
  },

  // Franchise logo supplied by the client, redrawn in vector (without the other
  // franchisee's name that appeared on the supplied artwork).
  franchise: {
    label: 'Franchisé Vision Unik France',
  },

  profile: {
    firstName: 'Loubna',
    lastName: 'Saidi',
    role: 'Opticienne Optométriste',
    // No portrait supplied: initials are shown. Add a square WebP + JPEG to show a photo:
    // photo: '/images/loubna-saidi-avatar.webp',
    // photoJpeg: '/images/loubna-saidi-vcard.jpg',
  },

  contact: {
    // Mobile first: it is the number that can receive WhatsApp messages.
    phone: '+212702021979',
    phoneDisplay: '0702 021 979',
    landline: { phone: '+212526111979', display: '0526 111 979' },
    whatsapp: '212702021979',
    email: 'loubvision@gmail.com',
    address: {
      street: 'N°157, Secteur 3, Lot. Oulad Mtaa',
      city: 'Témara',
      country: 'Maroc',
    },
    // Google listing shared by the client (opens the "Vision Unik (Loub Vision)" card on Google).
    mapsUrl: 'https://share.google/a4lzZVbvfF1qtYvOZ',
  },

  // Graphite & orange: the orange band of the printed card, deep lens-black,
  // a warm peach for highlights on dark backgrounds.
  theme: {
    midnight: '#0A0C0F',
    navy: '#161A20',
    accent: '#F07A2E',
    accentLight: '#FFD0AE',
    pearl: '#F7F5F2',
    royal: '#A94A17',
    ink: '#15171B',
  },

  hero: {
    asset: 'glasses',
    poster: '/brand/glasses-poster.webp',
    posterSrcSet: '/brand/glasses-poster-640.webp 640w, /brand/glasses-poster.webp 920w',
    // Rose-copper metal for temples, hinges and rivets.
    materialColor: '#E0A07A',
  },

  about: {
    title: 'Voir net, avec style.',
    text: 'Loub Vision vous accueille à Témara : Loubna Saidi, opticienne optométriste, contrôle votre vue et vous conseille la monture et les verres adaptés à votre visage et à votre quotidien.',
    highlights: [
      { value: 'Optométrie', label: 'contrôle de la vue' },
      { value: 'Visagiste', label: 'conseil monture' },
      { value: 'Témara', label: 'Oulad Mtaa' },
    ],
  },

  categories: {
    eyebrow: 'En boutique',
    title: 'Tout pour vos yeux',
    subtitle:
      'Du contrôle de la vue au choix de la monture : un accompagnement complet, de la mesure jusqu’à l’ajustage final.',
    items: [
      {
        id: 'examen',
        title: 'Examen de vue',
        description: 'Contrôle de l’acuité visuelle par une opticienne optométriste, en boutique.',
        visual: 'eye-exam',
        whatsappMessage: 'Bonjour Loub Vision, je souhaite faire contrôler ma vue.',
      },
      {
        id: 'montures',
        title: 'Montures optiques',
        description: 'Des montures choisies selon la forme de votre visage.',
        visual: 'frames',
        whatsappMessage: 'Bonjour Loub Vision, je cherche une nouvelle monture.',
      },
      {
        id: 'verres',
        title: 'Verres correcteurs',
        description: 'Unifocaux, progressifs, anti-reflet, filtre lumière bleue.',
        visual: 'lenses',
        whatsappMessage: 'Bonjour Loub Vision, je souhaite un devis pour des verres correcteurs.',
      },
      {
        id: 'solaires',
        title: 'Lunettes de soleil',
        description: 'Solaires, à votre vue ou non.',
        visual: 'sunglasses',
        whatsappMessage: 'Bonjour Loub Vision, je cherche des lunettes de soleil.',
      },
      {
        id: 'lentilles',
        title: 'Lentilles de contact',
        description: 'Conseil et adaptation de lentilles de contact.',
        visual: 'contacts',
        whatsappMessage: 'Bonjour Loub Vision, je souhaite des informations sur les lentilles de contact.',
      },
    ],
  },

  focus: {
    eyebrow: 'Mise au point',
    title: 'La différence, c’est la netteté.',
    text: 'Glissez le verre sur le tableau : ce qui était flou devient net. C’est ce que de bons verres changent au quotidien.',
    lines: ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P', 'F E L O P Z D'],
    disclaimer: 'Démonstration visuelle, pas un examen de vue. Pour un vrai contrôle, prenez rendez-vous.',
  },

  quote: {
    eyebrow: 'Rendez-vous',
    title: 'Un contrôle de la vue ? Une nouvelle monture ?',
    text: 'Écrivez-nous sur WhatsApp ou appelez la boutique pour convenir d’un passage.',
    cta: 'Prendre rendez-vous',
    whatsappMessage: 'Bonjour Loub Vision, je souhaite prendre rendez-vous pour un examen de vue.',
  },

  share: {
    // Final production URL (custom domain or *.vercel.app), e.g. 'https://loubvision.ma'.
    // Leave empty to always use the URL the page is opened from.
    canonicalUrl: '',
    title: 'Loub Vision — Opticien à Témara',
    text: 'Carte de visite digitale de Loub Vision, Loubna Saidi, opticienne optométriste à Témara.',
  },

  // No social links on this card (contact by phone, WhatsApp and e-mail only).
  social: [],

  seo: {
    title: 'Loub Vision — Opticien Optométriste à Témara · Carte de visite digitale',
    description:
      'Loub Vision, franchisé Vision Unik à Témara. Loubna Saidi, opticienne optométriste : examen de vue, montures, verres correcteurs. Appel, WhatsApp et itinéraire en un geste.',
  },

  popcard: {
    showBranding: false,
    // Optional link for the Popcard mention, e.g. 'https://popcard.ma'.
    url: '',
  },
}

export default business
