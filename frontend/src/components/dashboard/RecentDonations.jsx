
import { Utensils } from 'lucide-react'

function RecentDonations({ donations }) {
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Available':
        return 'bg-sage-100 text-forest-900'

      case 'Matched':
        return 'bg-blue-50 text-blue-700'

      case 'Pending':
        return 'bg-amber-50 text-amber-700'

      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-white xl:col-span-2">

      {/* Section heading */}
      <div className="flex items-center justify-between border-b border-border px-5 py-5 sm:px-6">
        <div>
          <h3 className="font-semibold text-heading">
            Recent food donations
          </h3>

          <p className="mt-1 text-xs text-muted">
            Illustrative donation activity
          </p>
        </div>

        <Utensils size={20} className="text-forest-800" />
      </div>

      {/* Donation records */}
      <div className="divide-y divide-border">
        {donations.map((donation) => (
          <div
            key={donation.name}
            className="flex flex-col justify-between gap-3 px-5 py-5 sm:flex-row sm:items-center sm:px-6"
          >
            {/* Donation information */}
            <div>
              <h4 className="text-sm font-semibold text-heading">
                {donation.name}
              </h4>

              <p className="mt-1 text-xs text-muted">
                {donation.donor}
              </p>

              <p className="mt-2 text-xs text-muted">
                {donation.quantity} · {donation.time}
              </p>
            </div>

            {/* Donation status */}
            <span
              className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                donation.status
              )}`}
            >
              {donation.status}
            </span>
          </div>
        ))}

        {/* Empty state */}
        {donations.length === 0 && (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-heading">
              No donations available
            </p>

            <p className="mt-1 text-xs text-muted">
              New food donations will appear here.
            </p>
          </div>
        )}
      </div>

    </div>
  )
}

export default RecentDonations
