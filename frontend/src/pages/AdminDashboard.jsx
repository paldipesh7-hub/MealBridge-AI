
import { useEffect, useState } from 'react'

import AdminVerifications from './AdminVerifications'
import AdminUsers from './AdminUsers'
import AdminOrganizations from './AdminOrganizations'

import {
  LayoutDashboard,
  Building2,
  Users,
  ClipboardCheck,
  Settings,
  Bell,
  Search,
  Menu,
  ShieldCheck,
  Utensils,
  Heart,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Leaf,
} from 'lucide-react'

import { getAdminStatistics } from '../services/adminService'

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Organizations', icon: Building2 },
  { label: 'Users', icon: Users },
  { label: 'Verifications', icon: ClipboardCheck },
  { label: 'Settings', icon: Settings },
]

function AdminDashboard() {
  const [activeNav, setActiveNav] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [statistics, setStatistics] = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState('')

  useEffect(() => {
    async function loadStatistics() {
      try {
        const data = await getAdminStatistics()
        setStatistics(data)
      } catch (error) {
        setStatsError(error.message)
      } finally {
        setStatsLoading(false)
      }
    }

    loadStatistics()
  }, [])

  const stats = [
    {
      title: 'Total Organizations',
      value: statistics?.total_organizations ?? '—',
      description: 'Registered donor and recipient organizations',
      icon: Building2,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Pending Verifications',
      value: statistics?.pending_verifications ?? '—',
      description: 'Organizations awaiting review',
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Active Users',
      value: statistics?.active_users ?? '—',
      description: 'Currently active user accounts',
      icon: Users,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Food Donations',
      value: statistics?.food_donations ?? '—',
      description: 'Donation module not yet implemented',
      icon: Utensils,
      color: 'bg-emerald-50 text-emerald-600',
    },
  ]

  // Existing overview dashboard
  const renderOverview = () => (
    <div className="space-y-8">

      {/* Welcome section */}
      <section className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            ADMIN WORKSPACE
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Here's your MealBridge AI platform overview.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
          <CheckCircle2 size={18} className="text-emerald-500" />
          Admin access configured
        </div>
      </section>

      {/* Statistics error */}
      {statsError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          Unable to load dashboard statistics: {statsError}
        </div>
      )}

      {/* Statistics cards */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-bold text-slate-900">
                    {statsLoading ? '...' : stat.value}
                  </h3>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                {stat.description}
              </p>
            </div>
          )
        })}
      </section>

      {/* Organization verification preview */}
      <AdminVerifications />

      {/* Main sections */}
      <section className="grid gap-6 xl:grid-cols-3">

        {/* Organization management */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Organization Management
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Manage donor and recipient registrations.
              </p>
            </div>

            <button
              onClick={() => setActiveNav('Organizations')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View organizations
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Building2 size={22} />
                </div>

                <div>
                  <p className="font-semibold text-slate-800">
                    Food Donors
                  </p>

                  <p className="text-xs text-slate-500">
                    Donor organizations
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm text-slate-500">
                View registrations and verification status.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                  <Heart size={22} />
                </div>

                <div>
                  <p className="font-semibold text-slate-800">
                    Recipients
                  </p>

                  <p className="text-xs text-slate-500">
                    NGOs and recipient organizations
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm text-slate-500">
                View registrations and verification status.
              </p>
            </div>
          </div>
        </div>

        {/* Platform status */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900">
            Platform Status
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Current development progress
          </p>

          <div className="mt-6 space-y-5">
            {[
              'Admin authentication',
              'Organization verification APIs',
              'Dashboard interface',
              'Live dashboard data',
            ].map((item, index) => (
              <div key={item} className="flex items-center gap-3">
                <div className={`flex h-7 w-7 items-center justify-center rounded-full ${
                  index < 3
                    ? 'bg-emerald-100 text-emerald-600'
                    : 'bg-slate-100 text-slate-400'
                }`}>
                  {index < 3
                    ? <CheckCircle2 size={16} />
                    : <Clock size={16} />
                  }
                </div>

                <span className="text-sm text-slate-700">
                  {item}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-7 rounded-xl bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-800">
              Building a better food system
            </p>

            <p className="mt-1 text-xs leading-5 text-emerald-700">
              Connecting surplus food with people who need it.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom notice */}
      <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Search size={22} />
        </div>

        <h3 className="mt-4 font-bold text-slate-900">
          Dashboard connected to live statistics
        </h3>

        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
          Organization and user counts are fetched from the MealBridge AI
          backend. Food donation statistics will be available after the
          donation module is implemented.
        </p>
      </section>

    </div>
  )

  // Render selected dashboard section
  const renderActiveSection = () => {
    switch (activeNav) {
      case 'Overview':
        return renderOverview()

      case 'Organizations':
        return <AdminOrganizations />

      case 'Users':
        return <AdminUsers />

      case 'Verifications':
        return <AdminVerifications />

      case 'Settings':
        return (
          <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Settings size={27} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              Admin Settings
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Administrator settings will be added in a future development
              phase.
            </p>
          </section>
        )

      default:
        return renderOverview()
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Mobile menu overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500">
            <Leaf size={23} className="text-white" />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-wide">
              MealBridge AI
            </h1>

            <p className="text-xs text-slate-400">
              Administration
            </p>
          </div>
        </div>

        <div className="px-4 py-7">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = activeNav === item.label

              return (
                <button
                  key={item.label}
                  onClick={() => {
                    setActiveNav(item.label)
                    setSidebarOpen(false)
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-950/30'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/20">
              <ShieldCheck size={19} className="text-emerald-400" />
            </div>

            <p className="text-sm font-semibold">
              Admin Workspace
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Manage organizations and monitor the MealBridge platform.
            </p>
          </div>

          <p className="mt-5 text-center text-xs text-slate-600">
            MealBridge AI · Admin Panel
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-64">

        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-xl sm:px-8">

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-sm text-slate-500">
                MealBridge AI / Admin
              </p>

              <h2 className="text-lg font-bold text-slate-900">
                {activeNav}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500" />
            </button>

            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-800">
                  Administrator
                </p>

                <p className="text-xs text-slate-500">
                  Platform Admin
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                A
              </div>
            </div>
          </div>
        </header>

        {/* Selected page */}
        <div className="mx-auto max-w-7xl p-5 sm:p-8">
          {renderActiveSection()}
        </div>

      </main>
    </div>
  )
}

export default AdminDashboard
