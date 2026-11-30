
import {
  Leaf,
  X,
} from 'lucide-react'

import {
  navigation,
  recipientNavigation,
  donorNavigation,
  settingsNavigation,
} from '../../data/dashboardData'

function Sidebar({
  activeSection,
  setActiveSection,
  mobileMenuOpen,
  setMobileMenuOpen,
  user,
}) {
  const handleNavigation = (section) => {
    setActiveSection(section)
    setMobileMenuOpen(false)
  }

  const currentNavigation =
    user?.role === 'recipient'
      ? recipientNavigation
      : user?.role === 'donor'
        ? donorNavigation
        : navigation

  const renderNavigationItem = (item) => {
    const Icon = item.icon
    const isActive = activeSection === item.label

    return (
      <button
        key={item.label}
        type="button"
        onClick={() => handleNavigation(item.label)}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-sage-100 text-forest-900'
            : 'text-muted hover:bg-background hover:text-heading'
        }`}
      >
        <Icon size={19} />
        {item.label}

        {isActive && (
          <span className="ml-auto h-2 w-2 rounded-full bg-mint-500" />
        )}
      </button>
    )
  }

  const displayName =
    user?.full_name ||
    user?.name ||
    user?.email ||
    'MealBridge User'

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <>
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-forest-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-border px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-white">
              <Leaf size={22} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-heading">
                MealBridge
              </h1>
              <p className="text-xs font-medium text-muted">
                AI PLATFORM
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-2 text-muted hover:bg-sage-100 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-muted">
            Workspace
          </p>

          <nav className="space-y-1">
            {currentNavigation.map(renderNavigationItem)}
          </nav>
        </div>

        <div className="mt-auto border-t border-border p-4">
          {renderNavigationItem(settingsNavigation)}

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-background p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-900 text-sm font-semibold text-white">
              {initials || 'MB'}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-heading">
                {displayName}
              </p>

              <p className="text-xs capitalize text-muted">
                {user?.role || 'User'} Account
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
