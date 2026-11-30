
import {
  Sparkles,
  ArrowRight,
} from 'lucide-react'

function PlaceholderPage({ title }) {
  return (
    <div className="flex min-h-[65vh] items-center justify-center">
      <div className="w-full max-w-xl rounded-2xl border border-border bg-white px-6 py-12 text-center shadow-sm sm:px-10">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 text-forest-900">
          <Sparkles size={25} />
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-forest-700">
          Coming soon
        </p>

        <h2 className="mt-2 text-2xl font-bold text-heading">
          {title}
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
          We're working on this part of MealBridge AI.
          Our goal is to make food rescue and redistribution
          simpler, smarter and more accessible.
        </p>

        <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-sage-100 px-4 py-2 text-xs font-medium text-forest-900">
          <Sparkles size={14} />
          Part of our upcoming development roadmap
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-sm font-medium text-forest-800">
          Building a better food system
          <ArrowRight size={16} />
        </div>

      </div>
    </div>
  )
}

export default PlaceholderPage
