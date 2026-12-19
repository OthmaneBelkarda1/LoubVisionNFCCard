import { Copy, ExternalLink, MapPin, Navigation } from 'lucide-react'
import business from '../config/business'
import { directionsLink, fullAddress, listingLink } from '../lib/links'
import { useToast } from '../hooks/useToast'
import Reveal from './ui/Reveal'

/** Decorative, abstract street plan (not a real map — no invented coordinates). */
function AbstractMap() {
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="400" height="260" fill="#eef0f2" />
      {[
        'M-10 70 C 90 60, 160 100, 410 80',
        'M-10 190 C 120 170, 220 210, 410 180',
        'M120 -10 C 130 90, 100 170, 140 270',
        'M290 -10 C 270 80, 300 170, 280 270',
      ].map((d) => (
        <path key={d} d={d} fill="none" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
      ))}
      {['M-10 128 H410', 'M205 -10 V270', 'M40 -10 L360 270'].map((d) => (
        <path key={d} d={d} fill="none" stroke="#ffffff" strokeWidth="6" />
      ))}
      {[
        [20, 92, 80, 60], [150, 100, 40, 22], [222, 20, 50, 42], [310, 100, 70, 60],
        [150, 140, 40, 30], [222, 140, 50, 32], [20, 210, 80, 40], [310, 200, 80, 50],
      ].map(([x, y, w, h]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="6" fill="#e0e4e8" />
      ))}
      <path d="M-10 240 C 80 225, 150 250, 220 236 S 360 228, 410 245" fill="none" stroke="#f9dccb" strokeWidth="18" />
    </svg>
  )
}

/** Rendered only when an address is configured (business.contact.address). */
export default function LocationSection() {
  return business.contact.address ? <Location /> : null
}

function Location() {
  const toast = useToast()
  const { contact, company } = business
  const address = fullAddress(business)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${company.name}, ${address}`)
      toast('Adresse copiée')
    } catch {
      toast(address)
    }
  }

  return (
    <section id="adresse" aria-labelledby="adresse-title" className="bg-pearl py-20 lg:py-28">
      <div className="container-x">
        <Reveal className="grid overflow-hidden rounded-[30px] bg-white ring-1 ring-navy/[0.07] lg:grid-cols-2">
          <div className="relative h-[220px] lg:h-auto lg:min-h-[380px]">
            <AbstractMap />
            <div className="absolute inset-0 grid place-items-center">
              <span className="relative grid place-items-center">
                <span className="absolute size-16 rounded-full bg-accent/30 motion-safe:animate-[pulse-ring_2.8s_ease-out_infinite]" />
                <span className="absolute size-16 rounded-full bg-accent/25 motion-safe:animate-[pulse-ring_2.8s_ease-out_1.4s_infinite]" />
                <span className="relative grid size-14 place-items-center rounded-full bg-[linear-gradient(135deg,var(--color-royal),var(--color-accent))] text-white shadow-[0_0_30px_-4px_var(--color-accent)] ring-4 ring-white">
                  <MapPin size={22} strokeWidth={1.8} />
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-center p-7 lg:p-12">
            <p className="eyebrow flex items-center gap-3 text-royal">
              <span className="h-px w-8 bg-accent/50" />
              Adresse
            </p>
            <h2 id="adresse-title" className="mt-5 font-logo text-[clamp(1.9rem,7.8vw,2.8rem)] leading-[1.12] font-semibold tracking-[-0.005em] text-navy">
              {contact.address!.street}
              <span className="block text-muted">
                {contact.address!.city}, {contact.address!.country}
              </span>
            </h2>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={directionsLink(business)}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable flex h-14 items-center sm:flex-1 justify-center gap-2.5 rounded-2xl bg-[linear-gradient(135deg,var(--color-navy),var(--color-midnight))] ring-1 ring-accent/30 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.6)] hover:ring-accent/60 hover:shadow-[0_16px_40px_-12px_var(--color-accent)] px-6 font-display text-[15px] font-semibold text-white"
              >
                <Navigation size={17} strokeWidth={2} className="text-ice" />
                Obtenir l’itinéraire
              </a>
              <button
                type="button"
                onClick={copy}
                className="pressable flex h-14 items-center justify-center gap-2.5 rounded-2xl border border-line px-6 text-[15px] font-medium text-navy hover:border-navy/25"
              >
                <Copy size={16} strokeWidth={1.8} />
                Copier l’adresse
              </button>
              {contact.mapsUrl && (
                <a
                  href={listingLink(business)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable flex h-14 items-center justify-center gap-2.5 rounded-2xl border border-line px-6 text-[15px] font-medium text-navy hover:border-navy/25 sm:basis-full"
                >
                  <ExternalLink size={16} strokeWidth={1.8} className="text-royal" />
                  Voir la fiche Google
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
