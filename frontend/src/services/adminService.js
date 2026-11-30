
const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api/v1`

function getAuthHeaders() {
  const token = localStorage.getItem('mealbridge_token')

  if (!token) {
    throw new Error('Admin login required. Please log in again.')
  }

  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

// Fetch pending donor organizations
export async function getPendingDonors() {
  const response = await fetch(
    `${API_BASE_URL}/organizations/admin/organizations/donors/pending`,
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )

  if (!response.ok) {
    throw new Error(`Unable to fetch donors (${response.status})`)
  }

  return response.json()
}

// Fetch pending recipient organizations
export async function getPendingRecipients() {
  const response = await fetch(
    `${API_BASE_URL}/organizations/admin/organizations/recipients/pending`,
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )

  if (!response.ok) {
    throw new Error(`Unable to fetch recipients (${response.status})`)
  }

  return response.json()
}

// Approve or reject an organization
export async function updateOrganizationVerification(
  organizationType,
  organizationId,
  verificationStatus,
  verificationNotes = ''
) {
  const endpoint =
    organizationType === 'donor' ? 'donors' : 'recipients'

  const response = await fetch(
    `${API_BASE_URL}/organizations/admin/organizations/${endpoint}/${organizationId}/verification`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        verification_status: verificationStatus,
        verification_notes: verificationNotes,
      }),
    }
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.detail || `Verification update failed (${response.status})`
    )
  }

  return response.json()
}

// Fetch real admin dashboard statistics
export async function getAdminStatistics() {
  const response = await fetch(
    `${API_BASE_URL}/organizations/admin/statistics`,
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )

  if (!response.ok) {
    throw new Error(
      `Unable to fetch dashboard statistics (${response.status})`
    )
  }

  return response.json()
}
