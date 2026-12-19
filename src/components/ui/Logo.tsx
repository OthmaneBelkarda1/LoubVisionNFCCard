import business from '../../config/business'
import Wordmark from './Wordmark'

interface LogoProps {
  /** light = for dark backgrounds, dark = for light backgrounds. */
  tone?: 'light' | 'dark'
  className?: string
  size?: 'sm' | 'md'
  /** horizontal (header) or stacked (as printed on the card). */
  layout?: 'horizontal' | 'stacked'
}

/**
 * The client's logo: "Loub Vision" logotype with the eye in place of the "o"
 * (src/components/ui/Wordmark.tsx), and the tagline underneath.
 * If an official file is configured (business.logo.src), it wins.
 */
export default function Logo({ tone = 'light', className = '', size = 'md', layout = 'horizontal' }: LogoProps) {
  const { logo } = business
  const src = tone === 'light' ? (logo.srcOnDark ?? logo.src) : logo.src
  if (src) {
    return <img src={src} alt={logo.alt} className={`${size === 'sm' ? 'h-7' : 'h-9'} w-auto ${className}`} />
  }
  const light = tone === 'light'
  const primary = light ? 'text-white' : 'text-brand-ink'
  const secondary = light ? 'text-ice' : 'text-royal'

  if (layout === 'stacked') {
    return (
      <span className={`inline-flex flex-col items-center text-center ${className}`} role="img" aria-label={logo.alt}>
        <Wordmark tone={tone} className={`text-[1.3em] leading-none ${primary}`} />
        <span className={`mt-[0.7em] pl-[0.45em] font-display text-[0.38em] leading-none font-semibold tracking-[0.45em] ${secondary}`}>
          {logo.wordmark.secondary}
        </span>
      </span>
    )
  }

  return (
    <span className={`inline-flex flex-col leading-none ${className}`} role="img" aria-label={logo.alt}>
      <Wordmark tone={tone} className={`leading-none ${size === 'sm' ? 'text-[19px]' : 'text-[23px]'} ${primary}`} />
      <span className={`mt-[6px] font-display font-semibold tracking-[0.42em] ${size === 'sm' ? 'text-[7.5px]' : 'text-[8.5px]'} ${secondary}`}>
        {logo.wordmark.secondary}
      </span>
    </span>
  )
}
