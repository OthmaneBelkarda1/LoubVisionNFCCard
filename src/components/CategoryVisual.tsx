import { useId, type ReactNode } from 'react'
import type { CategoryVisualId } from '../config/types'

/**
 * Original line illustrations for the shop's services, drawn in a fine
 * engraving style. Colours follow `currentColor` and the brand accents, so
 * they work on dark and light tiles. Replace with licensed photography via
 * `image` in business.ts when available.
 */

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' } as const
const accent = 'var(--color-accent)'
const ice = 'var(--color-ice)'
const FONT = "'Manrope Variable', Manrope, sans-serif"

/** Panto lens outline centred on (cx, cy), w × h. */
const panto = (cx: number, cy: number, w: number, h: number) => {
  const x0 = cx - w / 2
  const x1 = cx + w / 2
  const y0 = cy - h / 2
  const r = h * 0.22
  return `M${x0 + r} ${y0}H${x1 - r}a${r} ${r} 0 0 1 ${r} ${r}Q${x1 - w * 0.04} ${cy + h / 2} ${cx} ${cy + h / 2}Q${x0 + w * 0.04} ${cy + h / 2} ${x0} ${y0 + r}a${r} ${r} 0 0 1 ${r}-${r}Z`
}

/** Examen de vue: acuity chart with shrinking letters, and an eye. */
function EyeExam() {
  const rows: [string, number][] = [
    ['E', 22],
    ['F P', 15],
    ['T O Z', 11],
    ['L P E D', 8],
    ['P E C F D', 6],
  ]
  let y = 40
  return (
    <g>
      <rect x="28" y="12" width="84" height="116" rx="6" {...S} fill="currentColor" fillOpacity={0.04} />
      {rows.map(([text, size], i) => {
        y += i === 0 ? 0 : size + 6
        return (
          <text key={text} x="70" y={y} textAnchor="middle" fontSize={size} fontFamily={FONT} fontWeight="700" letterSpacing={size * 0.25} fill="currentColor" fillOpacity={0.75 - i * 0.08}>
            {text}
          </text>
        )
      })}
      <path d="M36 112h68" {...S} style={{ stroke: accent }} strokeWidth={1.6} />
      <text x="106" y="109" textAnchor="end" fontSize="6" fontFamily={FONT} fontWeight="600" style={{ fill: accent }}>
        10/10
      </text>
      {/* Eye */}
      <g transform="translate(152 70)">
        <path d="M-30 0Q0 -30 30 0Q0 30 -30 0Z" {...S} style={{ fill: ice }} fillOpacity={0.12} />
        <circle r="13" {...S} style={{ fill: accent }} fillOpacity={0.5} />
        <circle r="6" fill="currentColor" fillOpacity={0.85} />
        <circle cx="4" cy="-4" r="2.4" style={{ fill: ice }} />
        <path d="M-22 -16l-4-6M0 -22v-8M22 -16l4-6" {...S} strokeOpacity={0.5} />
      </g>
    </g>
  )
}

/** Montures: a round frame and a panto frame, with a measuring rule. */
function Frames() {
  return (
    <g>
      {/* Back pair: round, slightly rotated */}
      <g transform="rotate(-8 110 48)" strokeOpacity={0.55}>
        <circle cx="86" cy="48" r="20" {...S} />
        <circle cx="134" cy="48" r="20" {...S} />
        <path d="M106 46q4-5 8 0M66 44l-12-4M154 44l12-4" {...S} />
      </g>
      {/* Front pair: panto, accent acetate */}
      <g>
        <path d={panto(70, 90, 46, 34)} {...S} strokeWidth={2.4} style={{ stroke: accent }} />
        <path d={panto(130, 90, 46, 34)} {...S} strokeWidth={2.4} style={{ stroke: accent }} />
        <path d={panto(70, 90, 46, 34)} {...S} style={{ fill: ice }} fillOpacity={0.12} stroke="none" />
        <path d={panto(130, 90, 46, 34)} {...S} style={{ fill: ice }} fillOpacity={0.12} stroke="none" />
        <path d="M93 80q7-8 14 0" {...S} strokeWidth={2.4} style={{ stroke: accent }} />
        <path d="M47 80l-12-5M153 80l12-5" {...S} strokeWidth={2} />
        <path d="M58 86q3-5 9-6" {...S} style={{ stroke: ice }} />
      </g>
      {/* Rule */}
      <path d="M47 124h106" {...S} strokeOpacity={0.5} />
      {Array.from({ length: 12 }, (_, i) => 47 + i * (106 / 11)).map((x, i) => (
        <path key={x} d={`M${x} 124v${i % 5 === 0 ? -6 : -3}`} {...S} strokeOpacity={0.5} />
      ))}
    </g>
  )
}

/** Verres: a lens in cross-section focusing parallel rays, with its coating. */
function Lenses() {
  const rays = [-30, -15, 0, 15, 30]
  return (
    <g>
      {rays.map((dy) => (
        <path key={dy} d={`M18 ${70 + dy}H86L150 70`} {...S} strokeOpacity={0.55} style={dy === 0 ? { stroke: accent } : undefined} />
      ))}
      {rays.map((dy) => (
        <path key={`a${dy}`} d={`M44 ${70 + dy}l6-3v6Z`} fill="currentColor" fillOpacity={0.45} stroke="none" />
      ))}
      {/* Biconvex lens */}
      <path d="M86 22Q110 70 86 118Q62 70 86 22Z" {...S} style={{ fill: ice }} fillOpacity={0.18} strokeWidth={1.6} />
      <path d="M86 22Q113 70 86 118" {...S} style={{ stroke: accent }} strokeOpacity={0.8} strokeDasharray="2 3" />
      {/* Focal point */}
      <circle cx="150" cy="70" r="12" {...S} style={{ fill: accent }} fillOpacity={0.18} strokeOpacity={0.4} />
      <circle cx="150" cy="70" r="4.5" style={{ fill: accent }} />
      <path d="M150 70H184" {...S} strokeOpacity={0.3} strokeDasharray="2 4" />
      <text x="168" y="62" textAnchor="middle" fontSize="8" fontFamily={FONT} fontWeight="700" fill="currentColor" fillOpacity={0.6}>
        F
      </text>
    </g>
  )
}

/** Solaires: aviator sunglasses with tinted gradient lenses, and the sun. */
function Sunglasses() {
  const lens = (cx: number) => `M${cx - 26} 66Q${cx - 26} 56 ${cx - 14} 56H${cx + 16}Q${cx + 26} 56 ${cx + 25} 68Q${cx + 22} 98 ${cx} 98Q${cx - 26} 98 ${cx - 26} 66Z`
  return (
    <g>
      {/* Sun */}
      <circle cx="160" cy="34" r="12" style={{ fill: accent }} fillOpacity={0.55} stroke="none" />
      {Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4).map((a) => (
        <path key={a} d={`M${160 + Math.cos(a) * 17} ${34 + Math.sin(a) * 17}L${160 + Math.cos(a) * 23} ${34 + Math.sin(a) * 23}`} {...S} style={{ stroke: accent }} />
      ))}
      <path d={lens(72)} {...S} fill="currentColor" fillOpacity={0.55} strokeWidth={1.8} />
      <path d={lens(128)} {...S} fill="currentColor" fillOpacity={0.55} strokeWidth={1.8} />
      <path d="M98 62q2-6 4-6M98 60h4" {...S} strokeWidth={1.8} />
      <path d="M86 56Q100 50 114 56" {...S} strokeWidth={1.8} />
      <path d="M46 64l-14 4M154 64l14 4" {...S} strokeWidth={1.8} />
      {/* Sun reflections on the lenses */}
      <path d="M56 70q4-8 12-9" {...S} style={{ stroke: ice }} strokeWidth={2} />
      <path d="M112 70q4-8 12-9" {...S} style={{ stroke: ice }} strokeWidth={2} />
      <circle cx="140" cy="68" r="3" style={{ fill: ice }} fillOpacity={0.9} />
      <path d="M40 118h120" {...S} strokeOpacity={0.35} strokeDasharray="2 5" />
    </g>
  )
}

/** Lentilles: a contact lens dome, and the L/R lens case. */
function Contacts() {
  return (
    <g>
      {/* Lens case */}
      <rect x="30" y="72" width="94" height="44" rx="22" {...S} fill="currentColor" fillOpacity={0.04} />
      <circle cx="54" cy="94" r="15" {...S} style={{ fill: ice }} fillOpacity={0.15} />
      <circle cx="100" cy="94" r="15" {...S} style={{ fill: accent }} fillOpacity={0.25} />
      <text x="54" y="97.5" textAnchor="middle" fontSize="10" fontFamily={FONT} fontWeight="700" fill="currentColor" fillOpacity={0.7}>
        L
      </text>
      <text x="100" y="97.5" textAnchor="middle" fontSize="10" fontFamily={FONT} fontWeight="700" fill="currentColor" fillOpacity={0.7}>
        R
      </text>
      {/* Contact lens dome, seen in perspective */}
      <g transform="translate(146 52)">
        <ellipse cx="0" cy="14" rx="34" ry="9" {...S} strokeOpacity={0.5} />
        <path d="M-34 14Q-34 -24 0 -24Q34 -24 34 14" {...S} style={{ fill: ice }} fillOpacity={0.16} strokeWidth={1.6} />
        <path d="M-22 -2Q-18 -16 -4 -18" {...S} style={{ stroke: accent }} strokeWidth={2} />
        <circle cx="12" cy="-12" r="2.4" style={{ fill: accent }} />
      </g>
      <path d="M122 106q14 8 30-2" {...S} strokeOpacity={0.4} strokeDasharray="2 4" />
    </g>
  )
}

const VISUALS: Record<CategoryVisualId, () => ReactNode> = {
  'eye-exam': EyeExam,
  frames: Frames,
  lenses: Lenses,
  sunglasses: Sunglasses,
  contacts: Contacts,
  generic: Frames,
}

export default function CategoryVisual({ id, className = '' }: { id: CategoryVisualId; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const Visual = VISUALS[id] ?? VISUALS.generic
  return (
    <svg viewBox="0 0 200 140" className={className} aria-hidden preserveAspectRatio="xMidYMid meet">
      <defs>
        <pattern id={`dots-${uid}`} width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.6" fill="currentColor" fillOpacity="0.22" />
        </pattern>
        <radialGradient id={`fade-${uid}`} cx="50%" cy="50%" r="60%">
          <stop offset="0.4" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id={`mask-${uid}`}>
          <rect width="200" height="140" fill={`url(#fade-${uid})`} />
        </mask>
      </defs>
      <rect width="200" height="140" fill={`url(#dots-${uid})`} mask={`url(#mask-${uid})`} />
      <Visual />
    </svg>
  )
}
