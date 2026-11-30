
import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  Users,
  Search,
  RefreshCw,
  UserCheck,
  UserX,
  ShieldCheck,
  Mail,
  Phone,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api/v1`

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)
  const [error, setError] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Fetch registered users from the backend
  const loadUsers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('mealbridge_token')

      if (!token) {
        throw new Error('Admin login required. Please log in again.')
      }

      const response = await fetch(
        `${API_BASE_URL}/users/admin/users`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.detail || `Unable to fetch users (${response.status})`
        )
      }

      setUsers(data.users || [])
    } catch (err) {
      setError(err.message || 'Something went wrong while loading users.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  // Activate or deactivate a user
  const handleStatusChange = async (user) => {
    const newStatus = !user.is_active

    const action = newStatus ? 'activate' : 'deactivate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.full_name}'s account?`
    )

    if (!confirmed) {
      return
    }

    try {
      setProcessingId(user.id)
      setError('')

      const token = localStorage.getItem('mealbridge_token')

      if (!token) {
        throw new Error('Admin login required. Please log in again.')
      }

      const response = await fetch(
        `${API_BASE_URL}/users/admin/users/${user.id}/status`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            is_active: newStatus,
          }),
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.detail || `Unable to update account (${response.status})`
        )
      }

      // Update the displayed user immediately
      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item.id === user.id
            ? { ...item, is_active: data.is_active }
            : item
        )
      )
    } catch (err) {
      setError(err.message || 'Unable to update user account.')
    } finally {
      setProcessingId(null)
    }
  }

  // Search and filter users
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        user.full_name?.toLowerCase().includes(search) ||
        user.email?.toLowerCase().includes(search)

      const matchesRole =
        roleFilter === 'all' || user.role === roleFilter

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && user.is_active) ||
        (statusFilter === 'inactive' && !user.is_active)

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, searchTerm, roleFilter, statusFilter])

  // Calculate user statistics
  const statistics = [
    {
      title: 'Total Users',
      value: users.length,
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Donors',
      value: users.filter((user) => user.role === 'donor').length,
      icon: UserCheck,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Recipients',
      value: users.filter((user) => user.role === 'recipient').length,
      icon: Users,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Active Users',
      value: users.filter((user) => user.is_active).length,
      icon: ShieldCheck,
      color: 'bg-amber-50 text-amber-600',
    },
  ]

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Not available'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) {
      return 'Not available'
    }

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Users size={14} />
            USER MANAGEMENT
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Registered Users
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage MealBridge AI donor, recipient and administrator accounts.
          </p>
        </div>

        <button
          onClick={loadUsers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh Users
        </button>
      </section>

      {/* Error message */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-bold text-slate-900">
                    {loading ? '...' : stat.value}
                  </h3>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          )
        })}
      </section>

      {/* Search and filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-3">

          {/* Search */}
          <div className="relative md:col-span-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search name or email..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {/* Role filter */}
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
          >
            <option value="all">All Roles</option>
            <option value="donor">Donors</option>
            <option value="recipient">Recipients</option>
            <option value="admin">Administrators</option>
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
          >
            <option value="all">All Account Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing {filteredUsers.length} of {users.length} users
          </span>
          <span>Filters update automatically</span>
        </div>
      </section>

      {/* User list */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5">
          <div>
            <h2 className="font-bold text-slate-900">
              User Directory
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Registered MealBridge AI accounts
            </p>
          </div>

          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
            {filteredUsers.length} users
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <LoaderCircle
              size={32}
              className="animate-spin text-emerald-600"
            />
            <p className="mt-4 text-sm text-slate-500">
              Loading registered users...
            </p>
          </div>
        )}

        {/* Empty state */}
        {!loading && filteredUsers.length === 0 && (
          <div className="px-5 py-16 text-center">
            <Users
              size={38}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No users found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filter settings.
            </p>
          </div>
        )}

        {/* Users */}
        {!loading && filteredUsers.length > 0 && (
          <div className="divide-y divide-slate-100">

            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="flex flex-col justify-between gap-5 px-5 py-5 transition hover:bg-slate-50 lg:flex-row lg:items-center"
              >

                {/* User information */}
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg font-bold text-emerald-700">
                    {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {user.full_name}
                      </h3>

                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                        user.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : user.role === 'donor'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {user.role}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:gap-4">
                      <span className="flex items-center gap-1.5">
                        <Mail size={14} />
                        {user.email}
                      </span>

                      {user.phone && (
                        <span className="flex items-center gap-1.5">
                          <Phone size={14} />
                          {user.phone}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                      <CalendarDays size={14} />
                      Registered: {formatDate(user.created_at)}
                    </p>
                  </div>
                </div>

                {/* Account status and action */}
                <div className="flex flex-wrap items-center gap-3 lg:justify-end">

                  <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${
                    user.is_active
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}>
                    <span className={`h-2 w-2 rounded-full ${
                      user.is_active ? 'bg-emerald-500' : 'bg-red-500'
                    }`} />

                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>

                  {user.role === 'admin' ? (
                    <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-400">
                      <ShieldCheck size={15} />
                      Protected account
                    </span>
                  ) : (
                    <button
                      onClick={() => handleStatusChange(user)}
                      disabled={processingId === user.id}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        user.is_active
                          ? 'border border-red-200 bg-white text-red-600 hover:bg-red-50'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {processingId === user.id ? (
                        <LoaderCircle size={15} className="animate-spin" />
                      ) : user.is_active ? (
                        <UserX size={15} />
                      ) : (
                        <UserCheck size={15} />
                      )}

                      {user.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  )}

                </div>
              </div>
            ))}

          </div>
        )}

      </section>

      {/* Security notice */}
      <section className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <ShieldCheck
          size={22}
          className="mt-0.5 shrink-0 text-blue-600"
        />

        <div>
          <h3 className="text-sm font-semibold text-blue-900">
            Administrator security
          </h3>

          <p className="mt-1 text-xs leading-5 text-blue-800">
            Account management actions are processed through administrator-only
            backend endpoints. Administrator accounts are protected from
            activation and deactivation through this interface.
          </p>
        </div>
      </section>

    </div>
  )
}

export default AdminUsers
