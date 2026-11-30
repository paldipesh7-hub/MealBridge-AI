
import LandingNavbar from '../components/landing/LandingNavbar'
import HeroSection from '../components/landing/HeroSection'
import ImpactSection from '../components/landing/ImpactSection'
import HowItWorks from '../components/landing/HowItWorks'
import FeaturedDonations from '../components/landing/FeaturedDonations'
import MissionSection from '../components/landing/MissionSection'
import GiveSection from '../components/landing/GiveSection'
import LandingFooter from '../components/landing/LandingFooter'

function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">

      {/* Public navigation */}
      <LandingNavbar />

      <main>

        {/* Hero and introduction */}
        <HeroSection />

        {/* Illustrative impact statistics */}
        <ImpactSection />

        {/* Food rescue process */}
        <HowItWorks />

        {/* Example donation listings */}
        <FeaturedDonations />

        {/* Platform mission and values */}
        <MissionSection />

        {/* Future monetary support initiative */}
        <GiveSection />

      </main>

      {/* Public website footer */}
      <LandingFooter />

    </div>
  )
}

export default LandingPage
