
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

function formatDate(value) {
  if (!value) return 'Not specified'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not specified'
  }

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function AvailableFoodPage() {
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requestingId, setRequestingId] = useState(null)
  const [requestedIds, setRequestedIds] = useState([])
  const [requestMessage, setRequestMessage] = useState('')

  useEffect(() => {
    let isMounted = true

    const fetchDonations = async () => {
      const token = localStorage.getItem('mealbridge_token')

      try {
        const response = await apiRequest(
          '/api/v1/food-donations/available',
          { token }
        )

        const records = Array.isArray(response)
          ? response
          : response?.items || response?.donations || []

        if (isMounted) {
          setDonations(records)
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err?.message || 'Unable to load available donations.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchDonations()

    return () => {
      isMounted = false
    }
  }, [])

  const handleRequestFood = async (donationId) => {
    const token = localStorage.getItem('mealbridge_token')

    if (!token) {
      setRequestMessage('Please log in to request a donation.')
      return
    }

    setRequestingId(donationId)
    setRequestMessage('')

    try {
      await apiRequest(
        `/api/v1/food-donation-requests/${donationId}`,
        {
          method: 'POST',
          token,
          body: {
            message: 'We would like to request this food donation for our organization.',
          },
        }
      )

      setRequestedIds((previous) => [...previous, donationId])
      setRequestMessage('Your food request has been submitted successfully.')
    } catch (err) {
      setRequestMessage(
        err?.message || 'Unable to submit your food request.'
      )
    } finally {
      setRequestingId(null)
    }
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-semibold uppercase tracking-widest text-forest-700">
          Recipient workspace
        </p>

        <h1 className="mt-2 text-3xl font-bold text-heading">
          Available Food
        </h1>

        <p className="mt-2 text-sm text-muted">
          Explore food donations shared by approved donor organizations.
        </p>
      </section>

      {requestMessage && (
        <div className="rounded-xl border border-border bg-white p-4 text-sm text-heading">
          {requestMessage}
        </div>
      )}

      <section className="flex items-center justify-between rounded-2xl border border-border bg-white p-5">
        <div>
          <p className="text-sm text-muted">Available donations</p>
          <p className="mt-1 text-2xl font-bold text-heading">
            {loading ? '...' : donations.length}
          </p>
        </div>

        <span className="rounded-full bg-sage-100 px-4 py-2 text-sm font-semibold text-forest-900">
          Live listings
        </span>
      </section>

      {loading && (
        <div className="rounded-2xl border border-border bg-white p-8 text-center text-muted">
          Loading available donations...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="font-semibold text-red-800">
            Unable to load donations
          </p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
        </div>
      )}

      {!loading && !error && donations.length === 0 && (
        <div className="rounded-2xl border border-border bg-white p-10 text-center">
          <h2 className="text-lg font-bold text-heading">
            No donations available
          </h2>
          <p className="mt-2 text-sm text-muted">
            New food donations will appear here when donors share them.
          </p>
        </div>
      )}

      {!loading && !error && donations.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {donations.map((donation) => {
            const alreadyRequested = requestedIds.includes(donation.id)
            const isRequesting = requestingId === donation.id

            return (
              <article
                key={donation.id}
                className="rounded-2xl border border-border bg-white p-5 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                  {donation.food_category || 'Food'}
                </p>

                <h2 className="mt-2 text-xl font-bold text-heading">
                  {donation.food_name}
                </h2>

                <p className="mt-2 text-sm leading-6 text-muted">
                  {donation.description || 'No description provided.'}
                </p>

                <div className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Quantity</span>
                    <strong className="text-heading">
                      {donation.quantity} {donation.quantity_unit}
                    </strong>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Food type</span>
                    <strong className="capitalize text-heading">
                      {donation.food_type || 'Not specified'}
                    </strong>
                  </div>

                  <div>
                    <p className="text-muted">Pickup window</p>
                    <p className="mt-1 font-medium text-heading">
                      {formatDate(donation.pickup_start)}
                    </p>
                    <p className="text-muted">
                      Until {formatDate(donation.pickup_end)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-sage-50 p-3 text-xs leading-5 text-forest-900">
                  Exact pickup location will be shared through the approved
                  donation process.
                </div>

                <button
                  type="button"
                  onClick={() => handleRequestFood(donation.id)}
                  disabled={alreadyRequested || isRequesting}
                  className="mt-5 w-full rounded-xl bg-forest-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isRequesting
                    ? 'Submitting Request...'
                    : alreadyRequested
                      ? 'Request Submitted'
                      : 'Request Food'}
                </button>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default AvailableFoodPage
