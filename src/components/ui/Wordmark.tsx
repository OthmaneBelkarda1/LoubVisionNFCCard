import business from '../../config/business'
import BrandMark from './BrandMark'

/** Splits the wordmark around its first "o", which the logo draws as an eye. */
export function splitWordmark(text = business.logo.wordmark.primary): [string, string] | null {
  const i = text.toLowerCase().indexOf('o')
  return i < 0 ? null : [text.slice(0, i), text.slice(i + 1)]
}

/**
 * The Loub Vision logotype, as printed on the client's card: bold italic
 * sans-serif, the "o" replaced by the eye emblem. Sized with font-size.
 * Text colour comes from `className` (can be a background-clip gradient).
 */
export default function Wordmark({ tone = 'light', className = '' }: { tone?: 'light' | 'dark'; className?: string }) {
  const text = business.logo.wordmark.primary
  const parts = splitWordmark(text)
  return (
    <span className={`font-brand font-bold tracking-[-0.015em] whitespace-nowrap italic ${className}`}>
      {parts ? (
        <>
          {parts[0]}
          <BrandMark
            tone={tone === 'light' ? 'light' : 'color'}
            className="relative top-[0.075em] mx-[0.012em] inline-block h-[0.67em] w-[0.67em] align-baseline"
          />
          {parts[1]}
        </>
      ) : (
        text
      )}
    </span>
  )
}
