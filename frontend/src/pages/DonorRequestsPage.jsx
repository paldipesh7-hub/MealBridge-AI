
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

const statusStyles = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  withdrawn: 'bg-gray-100 text-gray-700',
}

function DonorRequestsPage() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [processingId, setProcessingId] = useState(null)

  useEffect(() => {
    let isMounted = true

    const fetchRequests = async () => {
      const token = localStorage.getItem('mealbridge_token')

      try {
        const donations = await apiRequest(
          '/api/v1/food-donations/my',
          { token }
        )

        const records = Array.isArray(donations)
          ? donations
          : donations?.items || donations?.donations || []

        const requestResults = await Promise.all(
          records.map(async (donation) => {
            try {
              const response = await apiRequest(
                `/api/v1/food-donation-requests/received/${donation.id}`,
                { token }
              )

              const items = Array.isArray(response)
                ? response
                : response?.items || response?.requests || []

              return items.map((request) => ({
                ...request,
                food_name: donation.food_name,
              }))
            } catch (err) {
              console.error(
                `Unable to load requests for donation ${donation.id}:`,
                err
              )
              return []
            }
          })
        )

        if (isMounted) {
          setRequests(requestResults.flat())
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err?.message || 'Unable to load received requests.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchRequests()

    return () => {
      isMounted = false
    }
  }, [])

  const handleRequestAction = async (request, action) => {
    const token = localStorage.getItem('mealbridge_token')

    if (!token) {
      setActionError('Please log in again.')
      return
    }

    setProcessingId(request.id)
    setActionError('')
    setSuccessMessage('')

    try {
      await apiRequest(
        `/api/v1/food-donation-requests/${request.id}/${action}`,
        {
          method: 'PATCH',
          token,
        }
      )

      if (action === 'accept') {
        setRequests((previous) =>
          previous.map((item) => {
            if (item.id === request.id) {
              return { ...item, status: 'accepted' }
            }

            if (
              item.food_donation_id === request.food_donation_id &&
              item.status?.toLowerCase() === 'pending'
            ) {
              return { ...item, status: 'rejected' }
            }

            return item
          })
        )

        setSuccessMessage('Request accepted successfully.')
      } else {
        setRequests((previous) =>
          previous.map((item) =>
            item.id === request.id
              ? { ...item, status: 'rejected' }
              : item
          )
        )

        setSuccessMessage('Request rejected successfully.')
      }
    } catch (err) {
      setActionError(
        err?.message || `Unable to ${action} this request.`
      )
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-semibold uppercase tracking-widest text-forest-700">
          Donor workspace
        </p>

        <h1 className="mt-2 text-3xl font-bold text-heading">
          Received Requests
        </h1>

        <p className="mt-2 text-sm text-muted">
          Review requests and decide which recipient organization receives your donation.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-white p-5">
        <p className="text-sm text-muted">Total received requests</p>

        <p className="mt-1 text-3xl font-bold text-heading">
          {loading ? '...' : requests.length}
        </p>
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
          Loading received requests...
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

      {!loading && !error && requests.length === 0 && (
        <div className="rounded-2xl border border-border bg-white p-10 text-center">
          <h2 className="text-lg font-bold text-heading">
            No requests received yet
          </h2>

          <p className="mt-2 text-sm text-muted">
            Requests from recipient organizations will appear here.
          </p>
        </div>
      )}

      {!loading && !error && requests.length > 0 && (
        <div className="space-y-4">
          {requests.map((request) => {
            const status = request.status?.toLowerCase() || 'pending'
            const isProcessing = processingId === request.id

            return (
              <article
                key={request.id}
                className="rounded-2xl border border-border bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                      Donation request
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
                      {request.created_at
                        ? new Date(request.created_at).toLocaleString('en-IN')
                        : 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">Request ID</p>

                    <p className="mt-1 break-all text-sm font-medium text-heading">
                      {request.id}
                    </p>
                  </div>
                </div>

                {request.message && (
                  <div className="mt-4 rounded-xl bg-sage-50 p-3">
                    <p className="text-xs font-semibold text-forest-900">
                      Recipient message
                    </p>

                    <p className="mt-1 text-sm text-forest-900">
                      {request.message}
                    </p>
                  </div>
                )}

                {status === 'pending' && (
                  <div className="mt-5 flex flex-wrap gap-3 border-t border-border pt-4">
                    <button
                      type="button"
                      disabled={processingId !== null}
                      onClick={() =>
                        handleRequestAction(request, 'accept')
                      }
                      className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isProcessing ? 'Processing...' : 'Accept Request'}
                    </button>

                    <button
                      type="button"
                      disabled={processingId !== null}
                      onClick={() =>
                        handleRequestAction(request, 'reject')
                      }
                      className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isProcessing ? 'Processing...' : 'Reject Request'}
                    </button>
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

export default DonorRequestsPage
