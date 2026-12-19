/**
 * Popcard — white-label configuration schema.
 *
 * Every piece of client-specific data lives in `business.ts` and follows this
 * shape. Components never hard-code client data: duplicate `business.ts`,
 * change the values, rebuild, and you have a new card.
 *
 * This file must stay free of browser APIs and asset imports: it is also
 * read at build time (see vite.config.ts) to generate `/contact.vcf`.
 */

/** Built-in illustrated visuals, used when a category has no photograph. */
export type CategoryVisualId =
  | 'eye-exam'
  | 'frames'
  | 'lenses'
  | 'sunglasses'
  | 'contacts'
  | 'generic'

/** Built-in 3D hero objects. Add new ones in src/components/three/. */
export type HeroAssetId = 'glasses' | 'none'

export interface BrandTheme {
  /** Page background behind the hero (darkest tone). */
  midnight: string
  /** Secondary dark tone, used for dark sections and the card. */
  navy: string
  /** Primary accent (gold). Decorative: buttons, glows, hairlines. */
  accent: string
  /** Light accent (champagne): text and highlights on dark backgrounds. */
  accentLight: string
  /** Light section background. */
  pearl: string
  /** Deep accent (bronze): accent text on light backgrounds (AA contrast). */
  royal: string
  /** Logo ink colour (used on light backgrounds). */
  ink: string
}

export interface LogoConfig {
  /**
   * Path (in /public) to the official logo file, e.g. "/brand/logo.svg".
   * Leave undefined to use the built-in typographic logo.
   */
  src?: string
  /** Version of the logo for dark backgrounds, if different. */
  srcOnDark?: string
  /** Text alternative. */
  alt: string
  /** Typographic logo, used when no `src` is provided. */
  wordmark: { primary: string; secondary: string }
}

export interface ProfileConfig {
  /** Honorific shown before the name, e.g. "Maître". */
  honorific?: string
  firstName: string
  lastName: string
  role: string
  /** Square portrait in /public (WebP recommended), shown as the avatar. */
  photo?: string
  /**
   * Same portrait as a JPEG path in /public, embedded in the vCard at build
   * time so the photo appears in the phone's contacts.
   */
  photoJpeg?: string
}

export interface ContactConfig {
  /** E.164 phone number used for calls, e.g. "+212661970550". */
  phone: string
  /** Human-friendly display version. */
  phoneDisplay: string
  /** Optional second line (e.g. the shop's landline). */
  landline?: { phone: string; display: string }
  /**
   * WhatsApp number, digits only with country code, no "+" (wa.me format).
   * ⚠️ Must be confirmed with the client before going to production.
   */
  whatsapp: string
  /** Optional: hidden everywhere when empty. */
  email?: string
  /** Optional: hidden everywhere when empty. */
  website?: string
  websiteDisplay?: string
  /** Optional: the address section, directions and vCard ADR are hidden when absent. */
  address?: {
    street: string
    city: string
    country: string
    /** Optional postal code — leave empty rather than guessing. */
    postalCode?: string
  }
  /**
   * Optional link to the business's Google listing (share.google / maps link).
   * Adds a "Fiche Google" button next to the directions.
   */
  mapsUrl?: string
}

export interface CategoryConfig {
  id: string
  title: string
  /** Short supporting line. Keep it factual, no invented claims. */
  description: string
  /** Built-in illustration used when `image` is not set. */
  visual: CategoryVisualId
  /**
   * Optional licensed photograph(s) in /public. Provide AVIF and/or WebP.
   * Example: { avif: "/images/x.avif", webp: "/images/x.webp", alt: "…" }
   */
  image?: { avif?: string; webp: string; alt: string }
  /** Prefilled WhatsApp message for the tile's action. */
  whatsappMessage: string
}

export interface SocialLink {
  label: string
  url: string
  /** Pick from the built-in icon set. */
  icon: 'instagram' | 'facebook' | 'linkedin' | 'youtube' | 'tiktok' | 'link'
}

export interface BusinessConfig {
  company: {
    name: string
    /** One-line activity description. */
    activity: string
    slogan: string
    /** Short category line shown above the hero title. */
    eyebrow: string
  }
  logo: LogoConfig
  /**
   * Optional franchise network. When set, the franchise logo
   * (src/components/ui/VisionUnikLogo.tsx) is shown in the hero, on the card,
   * in "À propos", in the footer and on the PDF card.
   */
  franchise?: {
    /** e.g. "Franchisé Vision Unik France". */
    label: string
  }
  profile: ProfileConfig
  contact: ContactConfig
  theme: BrandTheme
  hero: {
    /** Which built-in 3D object to show. */
    asset: HeroAssetId
    /**
     * Static image shown instantly and used when WebGL is unavailable.
     * Should be a transparent WebP/PNG render of the 3D object.
     */
    poster: string
    /** Optional responsive variants, as an HTML srcset (e.g. "/a-640.webp 640w, /a.webp 920w"). */
    posterSrcSet?: string
    /** Material color of the 3D object's metal parts (temples, hinges, rivets). */
    materialColor: string
  }
  /** Interactive "netteté" demo: a lens that sharpens a blurred acuity chart. */
  focus?: {
    eyebrow: string
    title: string
    text: string
    /** Lines of the chart, largest first. */
    lines: string[]
    disclaimer: string
  }
  about: {
    title: string
    text: string
    /** Facts shown under the text. Only verified facts — never invent figures. */
    highlights: { label: string; value: string }[]
    /** Optional portrait photo (4:5) shown next to the text. */
    photo?: { src: string; alt: string; width: number; height: number }
  }
  categories: {
    eyebrow: string
    title: string
    subtitle: string
    items: CategoryConfig[]
  }
  quote: {
    eyebrow: string
    title: string
    text: string
    cta: string
    whatsappMessage: string
  }
  share: {
    /**
     * Canonical public URL used for the QR code and sharing. When empty, the
     * URL the page was opened from is used (recommended on Vercel).
     */
    canonicalUrl: string
    title: string
    text: string
  }
  social: SocialLink[]
  seo: {
    title: string
    description: string
  }
  popcard: {
    /** Show the discreet "Powered by Popcard" mention in the footer. */
    showBranding: boolean
    /** Optional link. Empty string renders plain text. */
    url: string
  }
}
