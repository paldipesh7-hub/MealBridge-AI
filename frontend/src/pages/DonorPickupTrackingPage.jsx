
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

const statusStyles = {
  scheduled: 'bg-amber-100 text-amber-800',
  ready_for_pickup: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
}

function formatDate(value) {
  if (!value) return 'Not specified'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleString('en-IN')
}

function formatStatus(status) {
  return status?.replaceAll('_', ' ') || 'Unknown'
}

function DonorPickupTrackingPage() {
  const [pickups, setPickups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [processingId, setProcessingId] = useState(null)

  useEffect(() => {
    let isMounted = true

    const fetchPickups = async () => {
      const token = localStorage.getItem('mealbridge_token')

      try {
        const response = await apiRequest(
          '/api/v1/pickups/my',
          { token }
        )

        const records = Array.isArray(response)
          ? response
          : response?.items || response?.pickups || []

        if (isMounted) {
          setPickups(records)
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err?.message || 'Unable to load pickup information.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchPickups()

    return () => {
      isMounted = false
    }
  }, [])

  const handleMarkReady = async (pickup) => {
    const token = localStorage.getItem('mealbridge_token')

    if (!token) {
      setActionError('Please log in again.')
      return
    }

    setProcessingId(pickup.id)
    setActionError('')
    setSuccessMessage('')

    try {
      const updatedPickup = await apiRequest(
        `/api/v1/pickups/${pickup.id}/ready`,
        {
          method: 'PATCH',
          token,
        }
      )

      setPickups((previous) =>
        previous.map((item) =>
          item.id === pickup.id
            ? { ...item, ...updatedPickup }
            : item
        )
      )

      setSuccessMessage('Food marked ready for pickup successfully.')
    } catch (err) {
      setActionError(
        err?.message || 'Unable to update pickup status.'
      )
    } finally {
      setProcessingId(null)
    }
  }

  const totalPickups = pickups.length
  const readyPickups = pickups.filter(
    (item) => item.status === 'ready_for_pickup'
  ).length
  const completedPickups = pickups.filter(
    (item) => item.status === 'completed'
  ).length

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-semibold uppercase tracking-widest text-forest-700">
          Donor workspace
        </p>

        <h1 className="mt-2 text-3xl font-bold text-heading">
          Pickup Tracking
        </h1>

        <p className="mt-2 text-sm text-muted">
          Track accepted donations and notify recipients when food is ready for collection.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-5">
          <p className="text-sm text-muted">Total pickups</p>
          <p className="mt-1 text-3xl font-bold text-heading">
            {loading ? '...' : totalPickups}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-5">
          <p className="text-sm text-muted">Ready for pickup</p>
          <p className="mt-1 text-3xl font-bold text-blue-700">
            {loading ? '...' : readyPickups}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-5">
          <p className="text-sm text-muted">Completed</p>
          <p className="mt-1 text-3xl font-bold text-green-700">
            {loading ? '...' : completedPickups}
          </p>
        </div>
      </section>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {actionError}
        </div>
      )}

      {successMessage && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {successMessage}
        </div>
      )}

      {loading && (
        <div className="rounded-2xl border border-border bg-white p-8 text-center text-muted">
          Loading pickup information...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="font-semibold text-red-800">
            Unable to load pickups
          </p>

          <p className="mt-1 text-sm text-red-700">
            {error}
          </p>
        </div>
      )}

      {!loading && !error && pickups.length === 0 && (
        <div className="rounded-2xl border border-border bg-white p-10 text-center">
          <h2 className="text-lg font-bold text-heading">
            No pickups scheduled yet
          </h2>

          <p className="mt-2 text-sm text-muted">
            When you accept a recipient's request, its pickup will appear here.
          </p>
        </div>
      )}

      {!loading && !error && pickups.length > 0 && (
        <div className="space-y-4">
          {pickups.map((pickup) => {
            const status = pickup.status || 'scheduled'
            const isProcessing = processingId === pickup.id

            return (
              <article
                key={pickup.id}
                className="rounded-2xl border border-border bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                      Accepted donation
                    </p>

                    <h2 className="mt-2 text-lg font-bold text-heading">
                      {pickup.food_name || 'Food donation'}
                    </h2>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusStyles[status] || statusStyles.scheduled
                    }`}
                  >
                    {formatStatus(status)}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted">Quantity</p>
                    <p className="mt-1 text-sm font-medium text-heading">
                      {pickup.quantity ?? 'Not specified'}{' '}
                      {pickup.quantity_unit || ''}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">Pickup window</p>
                    <p className="mt-1 text-sm font-medium text-heading">
                      {formatDate(pickup.pickup_start)}
                      {' — '}
                      {formatDate(pickup.pickup_end)}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted">Pickup address</p>
                    <p className="mt-1 text-sm font-medium text-heading">
                      {pickup.pickup_address || 'Not specified'}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted">Pickup ID</p>
                    <p className="mt-1 break-all text-sm font-medium text-heading">
                      {pickup.id}
                    </p>
                  </div>
                </div>

                {pickup.ready_at && (
                  <p className="mt-4 text-sm text-blue-700">
                    Marked ready: {formatDate(pickup.ready_at)}
                  </p>
                )}

                {pickup.completed_at && (
                  <p className="mt-2 text-sm text-green-700">
                    Completed: {formatDate(pickup.completed_at)}
                  </p>
                )}

                {status === 'scheduled' && (
                  <div className="mt-5 border-t border-border pt-4">
                    <button
                      type="button"
                      disabled={processingId !== null}
                      onClick={() => handleMarkReady(pickup)}
                      className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isProcessing
                        ? 'Updating...'
                        : 'Mark Ready for Pickup'}
                    </button>
                  </div>
                )}

                {status === 'ready_for_pickup' && (
                  <div className="mt-5 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">
                    Food is ready. Waiting for recipient to confirm collection.
                  </div>
                )}

                {status === 'completed' && (
                  <div className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-800">
                    Pickup successfully completed.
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

export default DonorPickupTrackingPage
