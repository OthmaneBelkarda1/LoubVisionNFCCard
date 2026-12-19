import { useId } from 'react'

/**
 * Emblem: the eye of the Loub Vision logo — the "o" of the wordmark, drawn as
 * an orange iris ring with a pupil set slightly off-centre (as on the printed
 * card). 64×64 grid. The geometry is exported so the PDF card (canvas), the
 * favicon and the share image draw the very same mark.
 *
 * tone="color" → orange ring, graphite pupil, for light backgrounds.
 * tone="light" → peach → orange ring, light pupil, for dark backgrounds.
 */

export const MARK_VIEWBOX = '0 0 64 64'
export const MARK_RATIO = 1

export const EYE = {
  ring: { cx: 32, cy: 32, r: 24, width: 7.5 },
  /** Fine inner ring, a lighter echo of the iris. */
  inner: { r: 18.6, width: 1.2, opacity: 0.55 },
  pupil: { cx: 27.6, cy: 33, r: 8.6 },
}

export const MARK_COLORS = {
  color: { from: '#F07A2E', to: '#B4501A', inner: '#F07A2E', pupil: '#2E3034' },
  light: { from: '#FFC59B', to: '#F07A2E', inner: '#FFD0AE', pupil: '#FFF3EA' },
}

export default function BrandMark({
  tone = 'color',
  className = '',
  size,
}: {
  tone?: 'color' | 'light'
  className?: string
  /** Width in px. Omit to size with CSS. */
  size?: number
}) {
  const uid = useId().replace(/:/g, '')
  const c = MARK_COLORS[tone === 'light' ? 'light' : 'color']
  const { ring, inner, pupil } = EYE
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id={`mk-${uid}`} gradientUnits="userSpaceOnUse" x1="10" y1="6" x2="54" y2="58">
          <stop offset="0" stopColor={c.from} />
          <stop offset="1" stopColor={c.to} />
        </linearGradient>
      </defs>
      <circle cx={ring.cx} cy={ring.cy} r={ring.r} fill="none" stroke={`url(#mk-${uid})`} strokeWidth={ring.width} />
      <circle cx={ring.cx} cy={ring.cy} r={inner.r} fill="none" stroke={c.inner} strokeOpacity={inner.opacity} strokeWidth={inner.width} />
      <circle cx={pupil.cx} cy={pupil.cy} r={pupil.r} fill={c.pupil} />
    </svg>
  )
}
