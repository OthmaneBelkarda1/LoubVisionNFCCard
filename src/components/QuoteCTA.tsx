import { ArrowRight, Phone } from 'lucide-react'
import business from '../config/business'
import { telLink, whatsappLink } from '../lib/links'
import Reveal from './ui/Reveal'
import { WhatsAppIcon } from './ui/icons'
import BrandMark from './ui/BrandMark'

export default function QuoteCTA() {
  const { quote, contact } = business
  return (
    <section id="rendez-vous" aria-labelledby="rendez-vous-title" className="bg-pearl px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="grain relative isolate overflow-hidden rounded-[34px] bg-[linear-gradient(155deg,#2e1c12_0%,var(--color-navy)_45%,var(--color-midnight)_100%)] text-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 -right-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-accent)_22%,transparent),transparent)]" />
          <BrandMark tone="light" className="absolute -bottom-[8%] -left-[12%] h-[80%] w-auto opacity-[0.05]" />
          {/* Fine gold arcs, like an engraved seal */}
          <svg viewBox="0 0 400 400" className="absolute -right-24 -bottom-40 h-[460px] w-[460px] opacity-60" fill="none">
            {[120, 150, 180, 196].map((r, i) => (
              <circle key={r} cx="200" cy="200" r={r} style={{ stroke: 'var(--color-accent)' }} strokeOpacity={[0.35, 0.22, 0.3, 0.12][i]} strokeWidth="1" strokeDasharray={i === 1 ? '2 6' : undefined} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </div>

        <div className="container-x relative py-20 lg:py-28">
          <Reveal className="max-w-2xl">
            <p className="eyebrow flex items-center gap-3 text-ice/80">
              <span className="h-px w-8 bg-ice/40" />
              {quote.eyebrow}
            </p>
            <h2 id="rendez-vous-title" className="mt-5 font-logo text-[clamp(2.35rem,10vw,4.1rem)] leading-[1.04] font-semibold tracking-[-0.005em] text-balance">
              {quote.title}
            </h2>
            <p className="mt-6 max-w-lg text-[16.5px] leading-relaxed text-white/65 text-pretty">{quote.text}</p>
          </Reveal>

          <Reveal delay={0.1} className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={whatsappLink(contact.whatsapp, quote.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="group pressable flex h-[60px] items-center justify-between gap-6 rounded-2xl bg-pearl pr-2.5 pl-5 font-display text-[16px] font-semibold text-navy shadow-[0_24px_50px_-20px_rgba(255,208,174,0.5)] hover:bg-white sm:min-w-[300px]"
            >
              <span className="flex items-center gap-3">
                <WhatsAppIcon size={20} className="text-royal max-[359px]:hidden" />
                {quote.cta}
              </span>
              <span className="grid size-10 place-items-center rounded-xl bg-navy text-white transition-transform duration-500 ease-[var(--ease-premium)] group-hover:translate-x-0.5">
                <ArrowRight size={18} strokeWidth={2} />
              </span>
            </a>
            <a
              href={telLink(contact.phone)}
              className="pressable flex h-[60px] items-center justify-center gap-2.5 rounded-2xl border border-white/12 px-6 text-[15px] font-medium text-white/85 hover:border-ice/40 hover:text-white"
            >
              <Phone size={17} strokeWidth={1.8} className="text-ice" />
              {contact.phoneDisplay}
            </a>
            {contact.landline && (
              <a
                href={telLink(contact.landline.phone)}
                className="pressable flex h-[60px] items-center justify-center gap-2.5 rounded-2xl border border-white/12 px-6 text-[15px] font-medium text-white/85 hover:border-ice/40 hover:text-white"
              >
                <Phone size={17} strokeWidth={1.8} className="text-ice" />
                {contact.landline.display}
                <span className="text-[12px] text-white/50">boutique</span>
              </a>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
