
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

function RecipientOverviewPage() {
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const fetchAvailableDonations = async () => {
      const token = localStorage.getItem('mealbridge_token')

      if (!token) {
        if (isMounted) {
          setError('Please log in to view available food donations.')
          setLoading(false)
        }
        return
      }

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
          setError('')
        }
      } catch (err) {
        console.error('Failed to load available donations:', err)

        if (isMounted) {
          setError(
            err?.message ||
            'Unable to load food donations. Please try again later.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchAvailableDonations()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-widest text-forest-700">
          Recipient workspace
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-heading">
          Welcome to MealBridge
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Discover available surplus food from verified donors and request
          donations for your organization.
        </p>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-heading">
              Available Food Donations
            </h2>

            <p className="mt-1 text-sm text-muted">
              Food donations currently available for recipient organizations.
            </p>
          </div>

          <span className="rounded-full bg-sage-100 px-3 py-1 text-sm font-semibold text-forest-900">
            {donations.length} available
          </span>
        </div>

        {loading && (
          <div className="mt-6 rounded-2xl border border-border bg-white p-8 text-center">
            <p className="text-sm text-muted">
              Loading available food donations...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
            <h3 className="font-semibold text-red-800">
              Could not load donations
            </h3>

            <p className="mt-1 text-sm text-red-700">
              {error}
            </p>
          </div>
        )}

        {!loading && !error && donations.length === 0 && (
          <div className="mt-6 rounded-2xl border border-border bg-white p-8 text-center">
            <h3 className="font-semibold text-heading">
              No food donations available right now
            </h3>

            <p className="mt-2 text-sm text-muted">
              Please check again later. New donations will appear here when
              donors make food available.
            </p>
          </div>
        )}

        {!loading && !error && donations.length > 0 && (
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {donations.map((donation) => (
              <article
                key={donation.id}
                className="rounded-2xl border border-border bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                      {donation.food_category || 'Food donation'}
                    </p>

                    <h3 className="mt-2 text-lg font-bold text-heading">
                      {donation.food_name || 'Food donation'}
                    </h3>
                  </div>

                  <span className="rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-forest-900">
                    Available
                  </span>
                </div>

                {donation.description && (
                  <p className="mt-3 text-sm leading-6 text-muted">
                    {donation.description}
                  </p>
                )}

                <div className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Quantity</span>
                    <span className="font-semibold text-heading">
                      {donation.quantity ?? '—'}{' '}
                      {donation.quantity_unit || ''}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Food type</span>
                    <span className="font-semibold capitalize text-heading">
                      {donation.food_type || 'Not specified'}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Pickup starts</span>
                    <span className="text-right font-medium text-heading">
                      {formatDate(donation.pickup_start)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Pickup ends</span>
                    <span className="text-right font-medium text-heading">
                      {formatDate(donation.pickup_end)}
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-xs text-muted">
                  Pickup location details will be shared according to the
                  donation request and approval process.
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default RecipientOverviewPage
