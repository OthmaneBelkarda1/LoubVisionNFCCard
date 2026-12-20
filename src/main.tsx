import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion'
import business from './config/business'
import { isLite } from './lib/device'
import { ToastProvider } from './hooks/useToast'
import App from './App'
import './index.css'

/** Apply the client palette from the config to the CSS design tokens. */
function applyTheme() {
  const root = document.documentElement.style
  const t = business.theme
  root.setProperty('--color-midnight', t.midnight)
  root.setProperty('--color-navy', t.navy)
  root.setProperty('--color-accent', t.accent)
  root.setProperty('--color-ice', t.accentLight)
  root.setProperty('--color-pearl', t.pearl)
  root.setProperty('--color-royal', t.royal)
  root.setProperty('--color-brand-ink', t.ink)
}
applyTheme()

// Android / low-memory devices: CSS drops the costly GPU effects (see lib/device.ts).
if (isLite) document.documentElement.classList.add('lite')

const root = createRoot(document.getElementById('root')!)

// Dev-only: `/?render=poster` renders the 3D glasses alone, used to produce the
// static poster image (public/brand/glasses-poster.webp). See README.
if (import.meta.env.DEV && new URLSearchParams(location.search).get('render') === 'poster') {
  import('./dev/PosterRender').then(({ default: PosterRender }) => root.render(<PosterRender />))
} else {
  root.render(
    <StrictMode>
      {/* Features bundled synchronously (≈6 kB gzip): the hero starts at opacity 0, so an
          async chunk kept it invisible for one more network round trip on slow phones. */}
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <ToastProvider>
            <App />
          </ToastProvider>
        </MotionConfig>
      </LazyMotion>
    </StrictMode>,
  )
}
