
import StatCard from '../components/dashboard/StatCard'
import RecentDonations from '../components/dashboard/RecentDonations'
import MatchingRecommendations from '../components/dashboard/MatchingRecommendations'

import {
  statistics,
  donations,
  recommendations,
} from '../data/dashboardData'

function OverviewPage() {
  return (
    <div className="space-y-7">

      {/* Welcome section */}
      <section>
        <p className="text-sm font-medium text-forest-700">
          Your community impact starts here
        </p>

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-heading sm:text-3xl">
          Welcome to MealBridge AI
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Bring surplus food and the people who need it closer together.
          Manage donations, discover recipient organisations and coordinate
          food redistribution from one workspace.
        </p>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h3 className="font-semibold text-heading">
            Workspace overview
          </h3>
          <p className="mt-1 text-xs text-muted">
            An illustrative snapshot of platform activity.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>
      </section>

      {/* Donations and matching */}
      <section>
        <div className="mb-4">
          <h3 className="font-semibold text-heading">
            Donation activity
          </h3>
          <p className="mt-1 text-xs text-muted">
            Review sample donations and recipient recommendations.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
          <div className="xl:col-span-3">
            <RecentDonations donations={donations} />
          </div>

          <div className="xl:col-span-2">
            <MatchingRecommendations
              recommendations={recommendations}
            />
          </div>
        </div>
      </section>

      {/* Mission reminder */}
      <section className="overflow-hidden rounded-2xl border border-sage-200 bg-sage-100 p-6 sm:p-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-800">
            Our mission
          </p>

          <h3 className="mt-2 text-xl font-bold text-forest-950">
            Good food deserves a destination.
          </h3>

          <p className="mt-2 text-sm leading-6 text-forest-800">
            MealBridge AI aims to reduce food waste by helping donors
            connect with organisations that can redistribute surplus
            food safely and efficiently.
          </p>
        </div>
      </section>

    </div>
  )
}

export default OverviewPage
