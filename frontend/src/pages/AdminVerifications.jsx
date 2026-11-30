
import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  RefreshCw,
  LoaderCircle,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react'

import {
  getPendingDonors,
  getPendingRecipients,
  updateOrganizationVerification,
} from '../services/adminService'

function AdminVerifications() {
  const [activeTab, setActiveTab] = useState('donor')
  const [donors, setDonors] = useState([])
  const [recipients, setRecipients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [processingId, setProcessingId] = useState(null)
  const [rejectingOrganization, setRejectingOrganization] = useState(null)
  const [rejectionNotes, setRejectionNotes] = useState('')

  async function loadOrganizations() {
    setLoading(true)
    setError('')

    try {
      const [donorData, recipientData] = await Promise.all([
        getPendingDonors(),
        getPendingRecipients(),
      ])

      setDonors(donorData)
      setRecipients(recipientData)
    } catch (err) {
      setError(err.message || 'Unable to load organizations.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrganizations()
  }, [])

  async function handleApprove(organization) {
    const confirmed = window.confirm(
      `Are you sure you want to approve ${organization.organization_name}?`
    )

    if (!confirmed) return

    await processVerification(
      organization,
      'approved',
      'Organization approved by administrator.'
    )
  }

  async function processVerification(
    organization,
    status,
    notes
  ) {
    setProcessingId(organization.id)
    setError('')

    try {
      await updateOrganizationVerification(
        activeTab,
        organization.id,
        status,
        notes
      )

      await loadOrganizations()
      setRejectingOrganization(null)
      setRejectionNotes('')
    } catch (err) {
      setError(err.message || 'Verification update failed.')
    } finally {
      setProcessingId(null)
    }
  }

  async function handleReject() {
    if (!rejectionNotes.trim()) {
      setError('Please provide a reason for rejecting this organization.')
      return
    }

    await processVerification(
      rejectingOrganization,
      'rejected',
      rejectionNotes.trim()
    )
  }

  const organizations =
    activeTab === 'donor' ? donors : recipients

  return (
    <section className="space-y-6">

      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-600">
            <ShieldCheck size={18} />
            ADMINISTRATION
          </div>

          <h2 className="text-2xl font-bold text-slate-900">
            Organization Verifications
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review and manage organization registration requests.
          </p>
        </div>

        <button
          onClick={loadOrganizations}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-3 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('donor')}
          className={`border-b-2 px-4 py-3 text-sm font-semibold ${
            activeTab === 'donor'
              ? 'border-emerald-500 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Food Donors ({donors.length})
        </button>

        <button
          onClick={() => setActiveTab('recipient')}
          className={`border-b-2 px-4 py-3 text-sm font-semibold ${
            activeTab === 'recipient'
              ? 'border-emerald-500 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Recipients ({recipients.length})
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
          <LoaderCircle size={32} className="animate-spin text-emerald-600" />
          <p className="mt-3 text-sm text-slate-500">
            Loading organizations...
          </p>
        </div>
      ) : organizations.length === 0 ? (

        /* Empty state */
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={27} />
          </div>

          <h3 className="mt-4 text-lg font-bold text-slate-900">
            No pending {activeTab} organizations
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            There are currently no organizations waiting for verification.
            New registration requests will appear here.
          </p>
        </div>

      ) : (

        /* Organization cards */
        <div className="grid gap-4">
          {organizations.map((organization) => (
            <div
              key={organization.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Building2 size={23} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      {organization.organization_name}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {organization.organization_type || 'Organization'}
                    </p>

                    <div className="mt-3 space-y-1 text-sm text-slate-600">
                      <p>
                        Contact: {organization.contact_person || 'Not provided'}
                      </p>

                      <p>
                        Email: {organization.contact_email || 'Not provided'}
                      </p>

                      <p>
                        Location: {[organization.city, organization.state]
                          .filter(Boolean)
                          .join(', ') || 'Not provided'}
                      </p>
                    </div>

                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                      <Clock size={13} />
                      Pending verification
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 lg:justify-end">
                  <button
                    onClick={() => handleApprove(organization)}
                    disabled={processingId === organization.id}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 size={17} />
                    Approve
                  </button>

                  <button
                    onClick={() => {
                      setRejectingOrganization(organization)
                      setRejectionNotes('')
                      setError('')
                    }}
                    disabled={processingId === organization.id}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle size={17} />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rejection dialog */}
      {rejectingOrganization && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-slate-900">
              Reject organization
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Provide a reason for rejecting{' '}
              <strong className="text-slate-800">
                {rejectingOrganization.organization_name}
              </strong>.
            </p>

            <textarea
              value={rejectionNotes}
              onChange={(event) => setRejectionNotes(event.target.value)}
              rows={4}
              maxLength={500}
              placeholder="Explain why this organization is being rejected..."
              className="mt-5 w-full resize-none rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {rejectionNotes.length}/500 characters
            </p>

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => {
                  setRejectingOrganization(null)
                  setRejectionNotes('')
                  setError('')
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleReject}
                disabled={
                  !rejectionNotes.trim() ||
                  processingId === rejectingOrganization.id
                }
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {processingId === rejectingOrganization.id
                  ? 'Rejecting...'
                  : 'Confirm rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default AdminVerifications
