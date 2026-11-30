
import { useCallback, useEffect, useState } from 'react'
import {
  Bell,
  Menu,
  LogOut,
  Check,
  CheckCheck,
  LoaderCircle,
} from 'lucide-react'

import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../../services/api'

function Topbar({
  activeSection,
  setMobileMenuOpen,
  user,
}) {
  const navigate = useNavigate()

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const getInitials = (name) => {
    if (!name) return 'MB'

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('')
  }

  const handleLogout = () => {
    localStorage.removeItem('mealbridge_token')
    navigate('/login', { replace: true })
  }

  const refreshNotifications = useCallback(async () => {
    const token = localStorage.getItem('mealbridge_token')

    if (!token) return

    try {
      const [notificationData, countData] = await Promise.all([
        apiRequest('/api/v1/notifications/my', { token }),
        apiRequest('/api/v1/notifications/unread-count', { token }),
      ])

      setNotifications(Array.isArray(notificationData) ? notificationData : [])
      setUnreadCount(countData?.unread_count ?? 0)
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to load notifications.')
    }
  }, [])

  useEffect(() => {
    refreshNotifications()

    const interval = setInterval(() => {
      refreshNotifications()
    }, 30000)

    return () => clearInterval(interval)
  }, [refreshNotifications])

  const toggleNotifications = () => {
    const nextState = !isOpen
    setIsOpen(nextState)

    if (nextState) {
      refreshNotifications()
    }
  }

  const markAsRead = async (notificationId) => {
    const token = localStorage.getItem('mealbridge_token')

    try {
      await apiRequest(
        `/api/v1/notifications/${notificationId}/read`,
        {
          method: 'PATCH',
          token,
        }
      )

      await refreshNotifications()
    } catch (err) {
      setError(err.message || 'Unable to update notification.')
    }
  }

  const markAllAsRead = async () => {
    const token = localStorage.getItem('mealbridge_token')

    try {
      await apiRequest('/api/v1/notifications/read-all', {
        method: 'PATCH',
        token,
      })

      await refreshNotifications()
    } catch (err) {
      setError(err.message || 'Unable to update notifications.')
    }
  }

  const formatDate = (date) => {
    if (!date) return ''

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return ''

    return parsedDate.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-white/90 px-5 backdrop-blur-md sm:px-8">

      {/* Left section */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={() => setMobileMenuOpen(true)}
          className="rounded-lg p-2 text-muted hover:bg-background lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <p className="text-xs text-muted">
            MealBridge AI / Workspace
          </p>

          <h2 className="text-sm font-semibold text-heading">
            {activeSection}
          </h2>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">

        <span className="hidden rounded-full bg-sage-100 px-3 py-1.5 text-xs font-medium text-forest-900 sm:inline-flex">
          Demo environment
        </span>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={toggleNotifications}
            aria-label="Notifications"
            aria-expanded={isOpen}
            className="relative rounded-xl border border-border p-2.5 text-muted transition hover:bg-background hover:text-forest-900"
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {isOpen && (
            <div className="absolute right-0 top-14 z-50 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-border bg-white shadow-xl">

              {/* Panel header */}
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div>
                  <h3 className="text-sm font-semibold text-heading">
                    Notifications
                  </h3>

                  <p className="text-xs text-muted">
                    {unreadCount} unread
                  </p>
                </div>

                <button
                  type="button"
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                  className="flex items-center gap-1 text-xs font-medium text-forest-900 transition hover:text-forest-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <CheckCheck size={15} />
                  Mark all read
                </button>
              </div>

              {/* Notifications list */}
              <div className="max-h-[400px] overflow-y-auto">

                {error && (
                  <div className="px-4 py-3 text-xs text-red-600">
                    {error}
                  </div>
                )}

                {notifications.length === 0 && !error && (
                  <div className="px-4 py-10 text-center">
                    <Bell
                      size={25}
                      className="mx-auto mb-2 text-muted"
                    />

                    <p className="text-sm font-medium text-heading">
                      No notifications yet
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      You are all caught up!
                    </p>
                  </div>
                )}

                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`border-b border-border px-4 py-3 last:border-0 ${
                      notification.is_read
                        ? 'bg-white'
                        : 'bg-sage-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1 rounded-full bg-sage-100 p-2 text-forest-900">
                        <Bell size={15} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-heading">
                          {notification.title}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-muted">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-[10px] text-muted">
                          {formatDate(notification.created_at)}
                        </p>

                        {!notification.is_read && (
                          <button
                            type="button"
                            onClick={() => markAsRead(notification.id)}
                            className="mt-2 flex items-center gap-1 text-xs font-medium text-forest-900 hover:underline"
                          >
                            <Check size={13} />
                            Mark as read
                          </button>
                        )}
                      </div>

                      {!notification.is_read && (
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-forest-900" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Panel footer */}
              <div className="border-t border-border px-4 py-2 text-center">
                <button
                  type="button"
                  onClick={refreshNotifications}
                  disabled={isLoading}
                  className="text-xs font-medium text-muted hover:text-forest-900"
                >
                  {isLoading ? (
                    <LoaderCircle size={14} className="inline animate-spin" />
                  ) : (
                    'Refresh notifications'
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User profile */}
        <div className="hidden items-center gap-2 sm:flex">
          <div className="text-right">
            <p className="text-xs font-semibold text-heading">
              {user?.full_name || 'Loading profile...'}
            </p>

            <p className="text-[11px] text-muted">
              {user?.email || 'MealBridge User'}
            </p>
          </div>

          <div
            title={user?.full_name || 'MealBridge AI'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-900 text-xs font-bold text-white"
          >
            {getInitials(user?.full_name)}
          </div>
        </div>

        {/* Mobile profile */}
        <div
          title={user?.full_name || 'MealBridge AI'}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-900 text-xs font-bold text-white sm:hidden"
        >
          {getInitials(user?.full_name)}
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium text-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={18} />

          <span className="hidden sm:inline">
            Logout
          </span>
        </button>

      </div>
    </header>
  )
}

export default Topbar
