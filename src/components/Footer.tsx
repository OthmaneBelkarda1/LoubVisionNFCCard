import business from '../config/business'
import { fullAddress, mailLink, telLink } from '../lib/links'
import Logo from './ui/Logo'
import VisionUnikLogo from './ui/VisionUnikLogo'
import { SocialIcon } from './ui/icons'

export default function Footer() {
  const { company, contact, social, popcard } = business
  const year = new Date().getFullYear()
  const linkCls = 'transition-colors duration-300 hover:text-white'
  return (
    <footer id="site-footer" className="relative overflow-hidden bg-midnight pt-16 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-white/60">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--color-accent),var(--color-ice),var(--color-accent),transparent)] opacity-70" />
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-72 w-[600px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-royal)_45%,transparent),transparent)]" />
      <div className="container-x relative">
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div className="max-w-xs">
            <Logo tone="light" />
            <p className="mt-5 text-[14px] leading-relaxed">{company.slogan}</p>
            {business.franchise && (
              <div className="mt-6">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-white/45 uppercase">Franchisé</p>
                <VisionUnikLogo tone="light" className="mt-2 h-12 w-auto" />
              </div>
            )}
          </div>
          <address className="grid gap-2.5 text-[14px] not-italic">
            <a className={linkCls} href={telLink(contact.phone)}>{contact.phoneDisplay}</a>
            {contact.landline && <a className={linkCls} href={telLink(contact.landline.phone)}>{contact.landline.display}</a>}
            {contact.email && <a className={linkCls} href={mailLink(contact.email)}>{contact.email}</a>}
            {contact.website && (
              <a className={linkCls} href={contact.website} target="_blank" rel="noopener noreferrer">{contact.websiteDisplay ?? contact.website}</a>
            )}
            {contact.address && <span>{fullAddress(business)}</span>}
          </address>
        </div>

        {social.length > 0 && (
          <ul className="mt-10 flex gap-2">
            {social.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="pressable grid size-10 place-items-center rounded-full border border-white/10 hover:border-ice/40 hover:text-white">
                  <SocialIcon name={s.icon} />
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-[12px] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {company.name}. Tous droits réservés.</p>
          {popcard.showBranding &&
            (popcard.url ? (
              <a href={popcard.url} target="_blank" rel="noopener noreferrer" className="tracking-[0.04em] text-white/55 transition-colors hover:text-white/80">
                Powered by <span className="font-semibold">Popcard</span>
              </a>
            ) : (
              <p className="tracking-[0.04em] text-white/55">
                Powered by <span className="font-semibold">Popcard</span>
              </p>
            ))}
        </div>
      </div>
    </footer>
  )
}
