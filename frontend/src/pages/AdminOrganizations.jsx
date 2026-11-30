
import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  Building2,
  Search,
  RefreshCw,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react'

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api/v1`

function AdminOrganizations() {
  const [organizations, setOrganizations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [organizationType, setOrganizationType] = useState('donor')
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const loadOrganizations = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('mealbridge_token')

      if (!token) {
        throw new Error('Admin login required. Please log in again.')
      }

      const endpoint =
        organizationType === 'donor'
          ? '/organizations/admin/organizations/donors'
          : '/organizations/admin/organizations/recipients'

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json().catch(() => [])

      if (!response.ok) {
        throw new Error(
          data.detail || `Unable to load organizations (${response.status})`
        )
      }

      setOrganizations(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Unable to load organizations.')
      setOrganizations([])
    } finally {
      setLoading(false)
    }
  }, [organizationType])

  useEffect(() => {
    loadOrganizations()
  }, [loadOrganizations])

  const filteredOrganizations = useMemo(() => {
    return organizations.filter((organization) => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        organization.organization_name?.toLowerCase().includes(search) ||
        organization.contact_person?.toLowerCase().includes(search) ||
        organization.contact_email?.toLowerCase().includes(search) ||
        organization.city?.toLowerCase().includes(search)

      const matchesStatus =
        statusFilter === 'all' ||
        organization.verification_status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [organizations, searchTerm, statusFilter])

  const statistics = [
    {
      title: 'Total Organizations',
      value: organizations.length,
      icon: Building2,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Pending',
      value: organizations.filter(
        (item) => item.verification_status === 'pending'
      ).length,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Approved',
      value: organizations.filter(
        (item) => item.verification_status === 'approved'
      ).length,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Rejected',
      value: organizations.filter(
        (item) => item.verification_status === 'rejected'
      ).length,
      icon: XCircle,
      color: 'bg-red-50 text-red-600',
    },
  ]

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Not available'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return 'Not available'

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const statusStyle = {
    pending: 'bg-amber-50 text-amber-700',
    approved: 'bg-emerald-50 text-emerald-700',
    rejected: 'bg-red-50 text-red-700',
  }

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Building2 size={14} />
            ORGANIZATION MANAGEMENT
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Organizations
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View and manage registered donor and recipient organizations.
          </p>
        </div>

        <button
          onClick={loadOrganizations}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Organization type tabs */}
      <section className="flex flex-wrap gap-3">
        <button
          onClick={() => {
            setOrganizationType('donor')
            setStatusFilter('all')
            setSearchTerm('')
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
            organizationType === 'donor'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Building2 size={17} />
          Donor Organizations
        </button>

        <button
          onClick={() => {
            setOrganizationType('recipient')
            setStatusFilter('all')
            setSearchTerm('')
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
            organizationType === 'recipient'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users size={17} />
          Recipient Organizations
        </button>
      </section>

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

      {/* Search and filter */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">

          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search organization, contact or city..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
          >
            <option value="all">All Verification Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

        </div>

        <div className="mt-4 text-xs text-slate-500">
          Showing {filteredOrganizations.length} of {organizations.length} organizations
        </div>
      </section>

      {/* Organization directory */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-5 py-5">
          <h2 className="font-bold text-slate-900">
            {organizationType === 'donor'
              ? 'Donor Directory'
              : 'Recipient Directory'}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Organization registration and verification records
          </p>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <LoaderCircle
              size={32}
              className="animate-spin text-emerald-600"
            />
            <p className="mt-4 text-sm text-slate-500">
              Loading organizations...
            </p>
          </div>
        )}

        {!loading && filteredOrganizations.length === 0 && (
          <div className="px-5 py-16 text-center">
            <Building2 size={38} className="mx-auto text-slate-300" />

            <h3 className="mt-4 font-semibold text-slate-800">
              No organizations found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or verification filter.
            </p>
          </div>
        )}

        {!loading && filteredOrganizations.length > 0 && (
          <div className="divide-y divide-slate-100">
            {filteredOrganizations.map((organization) => (
              <div
                key={organization.id}
                className="flex flex-col justify-between gap-5 px-5 py-5 transition hover:bg-slate-50 lg:flex-row lg:items-center"
              >

                {/* Organization details */}
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Building2 size={23} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {organization.organization_name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {organization.organization_type}
                    </p>

                    <div className="mt-3 flex flex-col gap-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Users size={14} />
                        {organization.contact_person}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Mail size={14} />
                        {organization.contact_email}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Phone size={14} />
                        {organization.contact_phone}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <MapPin size={14} />
                        {organization.city}, {organization.state}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        Registered: {formatDate(organization.created_at)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Verification information */}
                <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                  <span
                    className={`rounded-full px-3 py-2 text-xs font-semibold capitalize ${
                      statusStyle[organization.verification_status] ||
                      'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {organization.verification_status}
                  </span>

                  <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-500">
                    <ShieldCheck size={15} />
                    Verification managed separately
                  </span>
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
            Administrator access
          </h3>

          <p className="mt-1 text-xs leading-5 text-blue-800">
            Organization records are retrieved through administrator-only
            backend endpoints. Approval and rejection actions remain in
            the Organization Verification section.
          </p>
        </div>
      </section>

    </div>
  )
}

export default AdminOrganizations
