import { useCallback, useState } from 'react'
import PremiumHero from './components/PremiumHero'
import InteractiveBusinessCard from './components/InteractiveBusinessCard'
import AboutSection from './components/AboutSection'
import FocusSection from './components/FocusSection'
import BentoServices from './components/BentoServices'
import QuoteCTA from './components/QuoteCTA'
import LocationSection from './components/LocationSection'
import SharePanel from './components/SharePanel'
import Footer from './components/Footer'
import StickyContact from './components/StickyContact'
import ShareModal from './components/ShareModal'


export default function App() {
  const [shareOpen, setShareOpen] = useState(false)
  const openShare = useCallback(() => setShareOpen(true), [])
  const closeShare = useCallback(() => setShareOpen(false), [])

  return (
    <>
      <PremiumHero onShare={openShare} />
      <main>
        <InteractiveBusinessCard />
        <AboutSection />
        <FocusSection />
        <BentoServices />
        <QuoteCTA />
        <LocationSection />
        <SharePanel />
      </main>
      <Footer />
      <StickyContact />
      <ShareModal open={shareOpen} onClose={closeShare} />
    </>
  )
}
