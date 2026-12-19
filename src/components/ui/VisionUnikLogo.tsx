import { useId } from 'react'

/**
 * Franchise logo — VISION (eye) UNIK, orange arc above, grey arc below,
 * "OPTICIEN VISAGISTE" — redrawn from the franchise artwork supplied by the
 * client (the franchisee line "Palais d'Or Optical" belongs to another shop and
 * is not reproduced). Geometry is exported so the PDF card draws the same logo.
 *
 * tone="dark"  → grey lettering, for light backgrounds (as printed).
 * tone="light" → white lettering, for dark backgrounds.
 */

export const VU = {
  w: 470,
  h: 140,
  orange: '#E8722A',
  tagline: { dark: '#C0622A', light: '#F4A774' },
  grey: { dark: '#58595B', light: '#F3F3F4' },
  arcGrey: { dark: '#58595B', light: '#9A9EA6' },
  /** Orange crescent above, thin on the left, blunt on the right. */
  arcTop: 'M8 56Q128 -2 284 30L279 49Q132 15 8 56Z',
  /** Grey crescent below, thick on the left, tapering to the right. */
  arcBottom: 'M162 113Q302 133 458 96Q306 143 164 128Z',
  vision: { text: 'VISION', x: 46, y: 108, size: 70, length: 168, weight: 600 },
  unik: { text: 'UNIK', x: 273, y: 108, size: 70, length: 124, weight: 700 },
  eye: { cx: 241, cy: 83, ring: 19, ringWidth: 3.2 },
  /** Almond outline of the eye inside the ring. */
  almond: 'M224.5 83Q241 68.5 257.5 83Q241 97.5 224.5 83Z',
  line: { text: 'OPTICIEN VISAGISTE', x: 8, y: 128, size: 12.5 },
} as const

export const VU_FONTS = {
  sans: "'Open Sans', 'Segoe UI', Arial, sans-serif",
  serif: "'Cormorant Garamond', 'Times New Roman', serif",
}

export default function VisionUnikLogo({ tone = 'dark', className = '' }: { tone?: 'dark' | 'light'; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const { eye } = VU
  return (
    <svg viewBox={`0 0 ${VU.w} ${VU.h}`} className={className} role="img" aria-label="Vision Unik, opticien visagiste">
      <defs>
        <radialGradient id={`iris-${uid}`} cx="0.42" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#B07A4E" />
          <stop offset="1" stopColor="#5A3420" />
        </radialGradient>
      </defs>
      <path d={VU.arcTop} fill={VU.orange} />
      <path d={VU.arcBottom} fill={VU.arcGrey[tone]} />
      <text
        x={VU.vision.x}
        y={VU.vision.y}
        fontSize={VU.vision.size}
        fontWeight={VU.vision.weight}
        fontFamily={VU_FONTS.sans}
        textLength={VU.vision.length}
        lengthAdjust="spacingAndGlyphs"
        fill={VU.grey[tone]}
      >
        {VU.vision.text}
      </text>
      {/* Eye: orange ring, almond outline, iris and pupil */}
      <circle cx={eye.cx} cy={eye.cy} r={eye.ring} fill="none" stroke={VU.orange} strokeWidth={eye.ringWidth} />
      <path d={VU.almond} fill={tone === 'dark' ? '#ffffff' : 'none'} stroke={VU.orange} strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx={eye.cx} cy={eye.cy} r="7.6" fill={`url(#iris-${uid})`} />
      <circle cx={eye.cx} cy={eye.cy} r="3.6" fill="#24170F" />
      <circle cx={eye.cx - 2.6} cy={eye.cy - 2.8} r="1.5" fill="#ffffff" fillOpacity="0.9" />
      <text
        x={VU.unik.x}
        y={VU.unik.y}
        fontSize={VU.unik.size}
        fontWeight={VU.unik.weight}
        fontFamily={VU_FONTS.sans}
        textLength={VU.unik.length}
        lengthAdjust="spacingAndGlyphs"
        fill={VU.orange}
      >
        {VU.unik.text}
      </text>
      <text x={VU.line.x} y={VU.line.y} fontSize={VU.line.size} fontWeight="600" fontFamily={VU_FONTS.serif} letterSpacing="0.4" fill={VU.tagline[tone]}>
        {VU.line.text}
      </text>
    </svg>
  )
}
