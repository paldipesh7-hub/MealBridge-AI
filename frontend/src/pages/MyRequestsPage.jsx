
import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../services/api'

const statusStyles = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  withdrawn: 'bg-gray-100 text-gray-700',
}

const filters = [
  'All',
  'Pending',
  'Accepted',
  'Rejected',
  'Withdrawn',
]

function formatDate(value) {
  if (!value) return 'Not specified'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not specified'
  }

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function MyRequestsPage() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  useEffect(() => {
    let isMounted = true

    const fetchMyRequests = async () => {
      const token = localStorage.getItem('mealbridge_token')

      try {
        const response = await apiRequest(
          '/api/v1/food-donation-requests/my',
          { token }
        )

        const records = Array.isArray(response)
          ? response
          : response?.items || response?.requests || []

        if (isMounted) {
          setRequests(records)
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err?.message || 'Unable to load your food requests.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchMyRequests()

    return () => {
      isMounted = false
    }
  }, [])

  const counts = useMemo(() => {
    return {
      All: requests.length,
      Pending: requests.filter(
        (request) => request.status?.toLowerCase() === 'pending'
      ).length,
      Accepted: requests.filter(
        (request) => request.status?.toLowerCase() === 'accepted'
      ).length,
      Rejected: requests.filter(
        (request) => request.status?.toLowerCase() === 'rejected'
      ).length,
      Withdrawn: requests.filter(
        (request) => request.status?.toLowerCase() === 'withdrawn'
      ).length,
    }
  }, [requests])

  const filteredRequests = useMemo(() => {
    if (activeFilter === 'All') {
      return requests
    }

    return requests.filter(
      (request) =>
        request.status?.toLowerCase() === activeFilter.toLowerCase()
    )
  }, [requests, activeFilter])

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-semibold uppercase tracking-widest text-forest-700">
          Recipient workspace
        </p>

        <h1 className="mt-2 text-3xl font-bold text-heading">
          Request History
        </h1>

        <p className="mt-2 text-sm text-muted">
          Track all food donation requests submitted by your organization.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Requests', value: counts.All },
          { label: 'Pending', value: counts.Pending },
          { label: 'Accepted', value: counts.Accepted },
          { label: 'Rejected', value: counts.Rejected },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-border bg-white p-5"
          >
            <p className="text-sm text-muted">{item.label}</p>

            <p className="mt-2 text-3xl font-bold text-heading">
              {loading ? '...' : item.value}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-heading">
            Filter requests
          </h2>

          <p className="mt-1 text-sm text-muted">
            Select a status to view matching requests.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeFilter === filter
                  ? 'bg-forest-900 text-white'
                  : 'border border-border bg-white text-muted hover:bg-sage-50'
              }`}
            >
              {filter}
              <span className="ml-2">
                {loading ? '...' : counts[filter]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {loading && (
        <div className="rounded-2xl border border-border bg-white p-8 text-center text-muted">
          Loading your requests...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="font-semibold text-red-800">
            Unable to load requests
          </p>

          <p className="mt-1 text-sm text-red-700">
            {error}
          </p>
        </div>
      )}

      {!loading && !error && filteredRequests.length === 0 && (
        <div className="rounded-2xl border border-border bg-white p-10 text-center">
          <h2 className="text-lg font-bold text-heading">
            {requests.length === 0
              ? 'No requests yet'
              : `No ${activeFilter.toLowerCase()} requests`}
          </h2>

          <p className="mt-2 text-sm text-muted">
            {requests.length === 0
              ? 'When you request an available food donation, it will appear here.'
              : 'Try selecting another status filter to view your requests.'}
          </p>
        </div>
      )}

      {!loading && !error && filteredRequests.length > 0 && (
        <div className="space-y-4">
          {filteredRequests.map((request) => {
            const status = request.status?.toLowerCase() || 'pending'

            return (
              <article
                key={request.id}
                className="rounded-2xl border border-border bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                      Food donation request
                    </p>

                    <h2 className="mt-2 text-lg font-bold text-heading">
                      {request.food_name ||
                        `Request #${request.id?.slice(0, 8)}`}
                    </h2>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusStyles[status] || statusStyles.pending
                    }`}
                  >
                    {status}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted">Request date</p>

                    <p className="mt-1 text-sm font-medium text-heading">
                      {formatDate(request.created_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">Donation ID</p>

                    <p className="mt-1 break-all text-sm font-medium text-heading">
                      {request.food_donation_id}
                    </p>
                  </div>
                </div>

                {request.message && (
                  <div className="mt-4 rounded-xl bg-sage-50 p-3">
                    <p className="text-xs font-semibold text-forest-900">
                      Your message
                    </p>

                    <p className="mt-1 text-sm text-forest-900">
                      {request.message}
                    </p>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyRequestsPage
