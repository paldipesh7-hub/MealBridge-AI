
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

const initialForm = {
  food_name: '',
  description: '',
  food_category: '',
  food_type: 'vegetarian',
  quantity: '',
  quantity_unit: 'meals',
  prepared_at: '',
  use_by: '',
  allergen_information: '',
  storage_instructions: '',
  pickup_address: '',
  pickup_start: '',
  pickup_end: '',
}

const statusStyles = {
  available: 'bg-green-100 text-green-800',
  reserved: 'bg-amber-100 text-amber-800',
  completed: 'bg-blue-100 text-blue-800',
  cancelled: 'bg-gray-100 text-gray-700',
}

function toLocalDateTime(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const offset = date.getTimezoneOffset() * 60000

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16)
}

function formatDate(value) {
  if (!value) return 'Not specified'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not specified'

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function DonorDonationsPage() {
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [processingId, setProcessingId] = useState(null)
  const [form, setForm] = useState(initialForm)

  const fetchDonations = async () => {
    const token = localStorage.getItem('mealbridge_token')

    const response = await apiRequest(
      '/api/v1/food-donations/my',
      { token }
    )

    const records = Array.isArray(response)
      ? response
      : response?.items || response?.donations || []

    setDonations(records)
  }

  useEffect(() => {
    let isMounted = true

    const loadDonations = async () => {
      const token = localStorage.getItem('mealbridge_token')

      try {
        const response = await apiRequest(
          '/api/v1/food-donations/my',
          { token }
        )

        const records = Array.isArray(response)
          ? response
          : response?.items || response?.donations || []

        if (isMounted) setDonations(records)
      } catch (err) {
        if (isMounted) {
          setError(err?.message || 'Unable to load donations.')
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadDonations()

    return () => {
      isMounted = false
    }
  }, [])

  const updateField = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const openCreateForm = () => {
    setEditingId(null)
    setForm(initialForm)
    setActionError('')
    setSuccessMessage('')
    setShowForm(true)
  }

  const openEditForm = (donation) => {
    setEditingId(donation.id)

    setForm({
      food_name: donation.food_name || '',
      description: donation.description || '',
      food_category: donation.food_category || '',
      food_type: donation.food_type || 'vegetarian',
      quantity: String(donation.quantity ?? ''),
      quantity_unit: donation.quantity_unit || 'meals',
      prepared_at: toLocalDateTime(donation.prepared_at),
      use_by: toLocalDateTime(donation.use_by),
      allergen_information: donation.allergen_information || '',
      storage_instructions: donation.storage_instructions || '',
      pickup_address: donation.pickup_address || '',
      pickup_start: toLocalDateTime(donation.pickup_start),
      pickup_end: toLocalDateTime(donation.pickup_end),
    })

    setActionError('')
    setSuccessMessage('')
    setShowForm(true)
  }

  const closeForm = () => {
    if (saving) return

    setShowForm(false)
    setEditingId(null)
    setForm(initialForm)
    setActionError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const token = localStorage.getItem('mealbridge_token')

    if (!token) {
      setActionError('Please log in again.')
      return
    }

    const preparedAt = new Date(form.prepared_at)
    const useBy = new Date(form.use_by)
    const pickupStart = new Date(form.pickup_start)
    const pickupEnd = new Date(form.pickup_end)

    if (
      !form.prepared_at ||
      !form.use_by ||
      !form.pickup_start ||
      !form.pickup_end ||
      Number.isNaN(preparedAt.getTime()) ||
      Number.isNaN(useBy.getTime()) ||
      Number.isNaN(pickupStart.getTime()) ||
      Number.isNaN(pickupEnd.getTime())
    ) {
      setActionError('Please provide all required date and time values.')
      return
    }

    if (useBy <= preparedAt) {
      setActionError('Use-by time must be later than preparation time.')
      return
    }

    if (pickupEnd <= pickupStart) {
      setActionError('Pickup end time must be later than pickup start time.')
      return
    }

    const body = {
      food_name: form.food_name.trim(),
      description: form.description.trim() || null,
      food_category: form.food_category.trim(),
      food_type: form.food_type,
      quantity: Number(form.quantity),
      quantity_unit: form.quantity_unit.trim(),
      prepared_at: preparedAt.toISOString(),
      use_by: useBy.toISOString(),
      allergen_information: form.allergen_information.trim() || null,
      storage_instructions: form.storage_instructions.trim(),
      pickup_address: form.pickup_address.trim(),
      pickup_start: pickupStart.toISOString(),
      pickup_end: pickupEnd.toISOString(),
    }

    setSaving(true)
    setActionError('')
    setSuccessMessage('')

    try {
      if (editingId) {
        await apiRequest(
          `/api/v1/food-donations/${editingId}`,
          {
            method: 'PATCH',
            token,
            body,
          }
        )

        setSuccessMessage('Donation updated successfully.')
      } else {
        await apiRequest(
          '/api/v1/food-donations/',
          {
            method: 'POST',
            token,
            body,
          }
        )

        setSuccessMessage('Food donation published successfully.')
      }

      await fetchDonations()

      setShowForm(false)
      setEditingId(null)
      setForm(initialForm)
    } catch (err) {
      setActionError(
        err?.message || 'Unable to save this food donation.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleCancelDonation = async (donation) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel "${donation.food_name}"?`
    )

    if (!confirmed) return

    const token = localStorage.getItem('mealbridge_token')

    if (!token) {
      setActionError('Please log in again.')
      return
    }

    setProcessingId(donation.id)
    setActionError('')
    setSuccessMessage('')

    try {
      await apiRequest(
        `/api/v1/food-donations/${donation.id}/cancel`,
        {
          method: 'PATCH',
          token,
        }
      )

      await fetchDonations()
      setSuccessMessage('Donation cancelled successfully.')
    } catch (err) {
      setActionError(
        err?.message || 'Unable to cancel this donation.'
      )
    } finally {
      setProcessingId(null)
    }
  }

  const counts = {
    total: donations.length,
    available: donations.filter((item) => item.status === 'available').length,
    reserved: donations.filter((item) => item.status === 'reserved').length,
    completed: donations.filter((item) => item.status === 'completed').length,
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-forest-700">
            Donor workspace
          </p>

          <h1 className="mt-2 text-3xl font-bold text-heading">
            My Donations
          </h1>

          <p className="mt-2 text-sm text-muted">
            Create, manage and track your food donations.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="rounded-xl bg-forest-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
        >
          + Add Food Donation
        </button>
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

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Donations', value: counts.total },
          { label: 'Available', value: counts.available },
          { label: 'Reserved', value: counts.reserved },
          { label: 'Completed', value: counts.completed },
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

      {showForm && (
        <section className="rounded-2xl border border-border bg-white p-5 sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-heading">
                {editingId ? 'Edit Donation' : 'Create Food Donation'}
              </h2>

              <p className="mt-1 text-sm text-muted">
                Enter the food and pickup details below.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-heading disabled:opacity-50"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Food name" required>
                <input
                  name="food_name"
                  value={form.food_name}
                  onChange={updateField}
                  required
                  minLength={2}
                  maxLength={200}
                  className={inputClass}
                  placeholder="e.g. Vegetable Rice Meals"
                />
              </FormField>

              <FormField label="Food category" required>
                <input
                  name="food_category"
                  value={form.food_category}
                  onChange={updateField}
                  required
                  minLength={2}
                  maxLength={100}
                  className={inputClass}
                  placeholder="e.g. Prepared Meals"
                />
              </FormField>

              <FormField label="Food type" required>
                <select
                  name="food_type"
                  value={form.food_type}
                  onChange={updateField}
                  className={inputClass}
                >
                  <option value="vegetarian">Vegetarian</option>
                  <option value="non_vegetarian">Non-vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="other">Other</option>
                </select>
              </FormField>

              <FormField label="Quantity" required>
                <input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={updateField}
                  required
                  min="0.01"
                  step="0.01"
                  className={inputClass}
                  placeholder="e.g. 50"
                />
              </FormField>

              <FormField label="Quantity unit" required>
                <input
                  name="quantity_unit"
                  value={form.quantity_unit}
                  onChange={updateField}
                  required
                  maxLength={30}
                  className={inputClass}
                  placeholder="e.g. meals, kg, packs"
                />
              </FormField>

              <FormField label="Preparation date and time" required>
                <input
                  type="datetime-local"
                  name="prepared_at"
                  value={form.prepared_at}
                  onChange={updateField}
                  required
                  className={inputClass}
                />
              </FormField>

              <FormField label="Use-by date and time" required>
                <input
                  type="datetime-local"
                  name="use_by"
                  value={form.use_by}
                  onChange={updateField}
                  required
                  className={inputClass}
                />
              </FormField>

              <FormField label="Pickup start" required>
                <input
                  type="datetime-local"
                  name="pickup_start"
                  value={form.pickup_start}
                  onChange={updateField}
                  required
                  className={inputClass}
                />
              </FormField>

              <FormField label="Pickup end" required>
                <input
                  type="datetime-local"
                  name="pickup_end"
                  value={form.pickup_end}
                  onChange={updateField}
                  required
                  className={inputClass}
                />
              </FormField>

              <FormField label="Pickup address" required>
                <textarea
                  name="pickup_address"
                  value={form.pickup_address}
                  onChange={updateField}
                  required
                  minLength={5}
                  maxLength={500}
                  rows={3}
                  className={inputClass}
                  placeholder="Full pickup address"
                />
              </FormField>

              <FormField label="Storage instructions" required>
                <textarea
                  name="storage_instructions"
                  value={form.storage_instructions}
                  onChange={updateField}
                  required
                  minLength={2}
                  maxLength={2000}
                  rows={3}
                  className={inputClass}
                  placeholder="e.g. Keep refrigerated"
                />
              </FormField>

              <FormField label="Allergen information">
                <textarea
                  name="allergen_information"
                  value={form.allergen_information}
                  onChange={updateField}
                  maxLength={2000}
                  rows={3}
                  className={inputClass}
                  placeholder="Mention allergens, if any"
                />
              </FormField>

              <FormField label="Description">
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  maxLength={2000}
                  rows={3}
                  className={inputClass}
                  placeholder="Additional food details"
                />
              </FormField>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-border pt-5">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-forest-900 px-6 py-3 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Donation'
                    : 'Publish Donation'}
              </button>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-xl border border-border px-6 py-3 text-sm font-semibold text-heading disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {loading && (
        <div className="rounded-2xl border border-border bg-white p-8 text-center text-muted">
          Loading your donations...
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
            No donations yet
          </h2>
          <p className="mt-2 text-sm text-muted">
            Start by publishing your first food donation.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="mt-5 rounded-xl bg-forest-900 px-5 py-3 text-sm font-semibold text-white hover:bg-forest-800"
          >
            Create First Donation
          </button>
        </div>
      )}

      {!loading && !error && donations.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {donations.map((donation) => {
            const status = donation.status?.toLowerCase() || 'available'
            const canManage = status === 'available'
            const isProcessing = processingId === donation.id

            return (
              <article
                key={donation.id}
                className="rounded-2xl border border-border bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                      {donation.food_category}
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-heading">
                      {donation.food_name}
                    </h2>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusStyles[status] || statusStyles.available
                    }`}
                  >
                    {status.replaceAll('_', ' ')}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-6 text-muted">
                  {donation.description || 'No description provided.'}
                </p>

                <div className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
                  <InfoRow
                    label="Quantity"
                    value={`${donation.quantity} ${donation.quantity_unit}`}
                  />
                  <InfoRow
                    label="Food type"
                    value={donation.food_type?.replaceAll('_', ' ')}
                    capitalize
                  />
                  <InfoRow
                    label="Prepared"
                    value={formatDate(donation.prepared_at)}
                  />
                  <InfoRow
                    label="Use by"
                    value={formatDate(donation.use_by)}
                  />
                  <InfoRow
                    label="Pickup starts"
                    value={formatDate(donation.pickup_start)}
                  />
                  <InfoRow
                    label="Pickup ends"
                    value={formatDate(donation.pickup_end)}
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-3 border-t border-border pt-4">
                  {canManage ? (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditForm(donation)}
                        disabled={processingId !== null}
                        className="flex-1 rounded-xl bg-forest-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-50"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCancelDonation(donation)}
                        disabled={processingId !== null}
                        className="flex-1 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        {isProcessing ? 'Cancelling...' : 'Cancel Donation'}
                      </button>
                    </>
                  ) : (
                    <p className="w-full text-center text-xs text-muted">
                      This donation can no longer be edited or cancelled.
                    </p>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

const inputClass =
  'w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-heading outline-none transition focus:border-forest-700 focus:ring-2 focus:ring-forest-100'

function FormField({ label, required, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-heading">
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
      </span>
      {children}
    </label>
  )
}

function InfoRow({ label, value, capitalize = false }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted">{label}</span>
      <strong className={`text-right text-heading ${capitalize ? 'capitalize' : ''}`}>
        {value || 'Not specified'}
      </strong>
    </div>
  )
}

export default DonorDonationsPage
