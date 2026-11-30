
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Sidebar from './components/layout/Sidebar'
import Topbar from './components/layout/Topbar'
import DemoNotice from './components/layout/DemoNotice'

import OverviewPage from './pages/OverviewPage'
import RecipientOverviewPage from './pages/RecipientOverviewPage'
import AvailableFoodPage from './pages/AvailableFoodPage'
import MyRequestsPage from './pages/MyRequestsPage'
import DonorRequestsPage from './pages/DonorRequestsPage'
import DonorDonationsPage from './pages/DonorDonationsPage'
import PlaceholderPage from './pages/PlaceholderPage'
import DonorPickupTrackingPage from './pages/DonorPickupTrackingPage'
import RecipientPickupTrackingPage from './pages/RecipientPickupTrackingPage'

import { apiRequest } from './services/api'

function DashboardLayout() {
  const [activeSection, setActiveSection] = useState('Overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState(null)

  const navigate = useNavigate()

  // Fetch the logged-in user's profile
  useEffect(() => {
    let isMounted = true

    const fetchUserProfile = async () => {
      const token = localStorage.getItem('mealbridge_token')

      if (!token) {
        navigate('/login', { replace: true })
        return
      }

      try {
        const userData = await apiRequest(
          '/api/v1/users/me',
          { token }
        )

        if (isMounted) {
          setUser(userData)
        }
      } catch (error) {
        console.error('Failed to fetch user profile:', error)

        localStorage.removeItem('mealbridge_token')

        if (isMounted) {
          navigate('/login', { replace: true })
        }
      }
    }

    fetchUserProfile()

    return () => {
      isMounted = false
    }
  }, [navigate])

  // Render dashboard content according to the user's role
  const renderPage = () => {

    // Recipient dashboard pages
    if (user?.role === 'recipient') {
      if (activeSection === 'Overview') {
        return <RecipientOverviewPage />
      }

      if (activeSection === 'Available Food') {
        return <AvailableFoodPage />
      }

      if (activeSection === 'Pickup Tracking') {
        return <RecipientPickupTrackingPage />
      }

      if (
        activeSection === 'My Requests' ||
        activeSection === 'Request History'
      ) {
        return <MyRequestsPage />
      }
    }

    // Donor dashboard pages
    if (user?.role === 'donor') {
      if (activeSection === 'Overview') {
        return <OverviewPage />
      }

      if (activeSection === 'Food Donations') {
        return <DonorDonationsPage />
      }

      if (activeSection === 'Pickup Tracking') {
        return <DonorPickupTrackingPage />
      }

      if (activeSection === 'Received Requests') {
        return <DonorRequestsPage />
      }
    }

    // Default dashboard page
    if (activeSection === 'Overview') {
      return <OverviewPage />
    }

    return <PlaceholderPage title={activeSection} />
  }

  return (
    <div className="min-h-screen bg-background">

      {/* Application sidebar */}
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        user={user}
      />

      {/* Main application area */}
      <div className="min-h-screen lg:pl-64">

        {/* Top navigation */}
        <Topbar
          activeSection={activeSection}
          setMobileMenuOpen={setMobileMenuOpen}
          user={user}
        />

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">

          {/* Demo data notice */}
          <DemoNotice />

          {/* Current page */}
          <div className="mt-7">
            {renderPage()}
          </div>

          {/* Footer */}
          <footer className="mt-12 border-t border-border py-6 text-center">
            <p className="text-xs text-muted">
              © {new Date().getFullYear()} MealBridge AI.
              Connecting surplus food with people who need it.
            </p>

            <p className="mt-1 text-xs text-muted">
              A food rescue and intelligent redistribution initiative.
            </p>
          </footer>

        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
