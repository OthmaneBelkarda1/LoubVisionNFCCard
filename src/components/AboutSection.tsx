import business from '../config/business'
import Reveal from './ui/Reveal'
import BrandMark from './ui/BrandMark'
import VisionUnikLogo from './ui/VisionUnikLogo'

export default function AboutSection() {
  const { about, company, hero, profile } = business

  return (
    <section id="a-propos" aria-labelledby="about-title" className="relative bg-pearl py-20 lg:py-32">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-royal">
              <span className="h-px w-8 bg-accent/60" />À propos
            </p>
            <h2 id="about-title" className="mt-5 font-logo text-[clamp(2.15rem,8.8vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.005em] text-navy text-balance">
              {about.title}
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="mt-6 text-[17px] leading-[1.7] text-muted text-pretty lg:text-[19px]">
              <strong className="font-semibold text-navy">{company.name}</strong>
              {about.text.replace(company.name, '')}
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <dl className="mt-10 grid grid-cols-3 border-t border-line">
              {about.highlights.map((h, i) => (
                <div key={h.label} className={`pt-5 pr-3 ${i > 0 ? 'border-l border-line pl-4' : ''}`}>
                  <dt className="sr-only">{h.label}</dt>
                  <dd className="font-display text-[clamp(1rem,4.4vw,1.4rem)] leading-tight font-semibold tracking-[-0.01em] text-navy">
                    {h.value}
                  </dd>
                  <dd className="mt-1.5 text-[12px] leading-snug text-muted">{h.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          {business.franchise && (
            <Reveal delay={0.2}>
              <div className="mt-8 flex items-center gap-5 rounded-[22px] bg-white p-4 pr-5 ring-1 ring-navy/[0.07] shadow-[0_20px_40px_-28px_rgba(12,14,18,0.35)]">
                <VisionUnikLogo tone="dark" className="h-auto w-[52%] max-w-[220px] shrink-0" />
                <p className="text-[13px] leading-snug text-muted">
                  <span className="block font-semibold text-navy">{business.franchise.label}</span>
                  Opticien visagiste
                </p>
              </div>
            </Reveal>
          )}
        </div>

        {/* Portrait in a gilded frame (falls back to the 3D poster on pearl) */}
        <Reveal delay={0.1}>
          <figure className="group relative mx-auto w-full max-w-[400px]">
            <div aria-hidden className="absolute -inset-3 rounded-[38px] border border-accent/30" />
            <div aria-hidden className="absolute -top-3 left-1/2 h-px w-24 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,var(--color-accent),transparent)]" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[30px] bg-[radial-gradient(120%_80%_at_50%_15%,#2b2a2f_0%,#18181c_60%,#0d0d10_100%)] shadow-[0_40px_80px_-40px_rgba(12,14,18,0.55)] ring-1 ring-accent/25">
              {about.photo ? (
                <img
                  src={about.photo.src}
                  alt={about.photo.alt}
                  width={about.photo.width}
                  height={about.photo.height}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-[1.6s] ease-[var(--ease-premium)] group-hover:scale-[1.03]"
                />
              ) : (
                <img
                  src={hero.poster}
                  srcSet={hero.posterSrcSet}
                  sizes="(min-width: 1024px) 380px, 80vw"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 m-auto h-[86%] w-[86%] object-contain motion-safe:animate-[float_8s_ease-in-out_infinite]"
                />
              )}
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-[linear-gradient(180deg,transparent,rgba(9,9,11,0.88))]" />
              <figcaption className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
                <span>
                  <span className="block font-logo text-[24px] leading-tight font-semibold text-white">
                    {profile.honorific ? `${profile.honorific} ` : ''}
                    {profile.firstName} {profile.lastName}
                  </span>
                  <span className="mt-1 block text-[10.5px] font-semibold tracking-[0.3em] text-ice/80 uppercase">{profile.role}</span>
                </span>
                <BrandMark tone="light" className="h-11 w-auto shrink-0 opacity-90" />
              </figcaption>
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  )
}
