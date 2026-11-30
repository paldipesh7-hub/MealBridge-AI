
import { ArrowUpRight } from 'lucide-react'

function StatCard({ stat }) {
  const Icon = stat.icon

  return (
    <div className="rounded-2xl border border-border bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">

      {/* Icon and action indicator */}
      <div className="mb-5 flex items-center justify-between">
        <div className="rounded-xl bg-sage-100 p-3 text-forest-900">
          <Icon size={21} />
        </div>

        <ArrowUpRight size={18} className="text-muted" />
      </div>

      {/* Statistic label */}
      <p className="text-sm font-medium text-muted">
        {stat.label}
      </p>

      {/* Statistic value */}
      <p className="mt-1 text-3xl font-bold tracking-tight text-heading">
        {stat.value}
      </p>

      {/* Description */}
      <p className="mt-2 text-xs text-muted">
        {stat.description}
      </p>

    </div>
  )
}

export default StatCard
