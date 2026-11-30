
import {
  Heart,
  HeartHandshake,
  Building2,
  ShieldCheck,
  ArrowUpRight,
  HandHeart,
  Sparkles,
  Info,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const supportOptions = [
  {
    icon: Heart,
    title: 'Support food initiatives',
    description:
      'Help eligible, verified organisations working on food assistance and community welfare.',
    label: 'Future donation initiative',
  },
  {
    icon: Building2,
    title: 'Become a partner',
    description:
      'Explore opportunities for businesses, institutions and organisations to collaborate.',
    label: 'Partnership opportunities',
  },
  {
    icon: HandHeart,
    title: 'Support the project',
    description:
      'Help the MealBridge AI project grow through future individual or organisational support.',
    label: 'Project support',
  },
]

function GiveSection() {
  return (
    <section
      id="give"
      className="relative overflow-hidden bg-sage-100/60 py-20 sm:py-24"
    >

      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-32 top-0 h-80 w-80 rounded-full bg-mint-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Introduction */}
        <div className="mx-auto max-w-3xl text-center">

          <span className="inline-flex items-center gap-2 rounded-full border border-sage-200 bg-white px-4 py-2 text-xs font-semibold text-forest-800">
            <Sparkles size={14} />
            Giving can create possibilities
          </span>

          <h2 className="mt-6 text-3xl font-bold tracking-tight text-heading sm:text-4xl lg:text-5xl">
            Small contributions.{' '}
            <span className="text-forest-800">
              Meaningful possibilities.
            </span>
          </h2>

          <p className="mt-5 text-sm leading-8 text-muted sm:text-base">
            We envision a future where people and organisations can
            support food initiatives, build partnerships and help
            responsible projects grow through transparent
            participation.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-forest-800">
            <Info size={14} />
            Planned for a future release
          </div>

        </div>

        {/* Support options */}
        <div className="mt-14 grid gap-6 md:grid-cols-3">

          {supportOptions.map((option) => {
            const Icon = option.icon

            return (
              <article
                key={option.title}
                className="group rounded-3xl border border-sage-200 bg-white p-7 transition-all duration-300 hover:-translate-y-2 hover:border-sage-300 hover:shadow-xl hover:shadow-forest-900/5 sm:p-8"
              >

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 text-forest-800 transition-all duration-300 group-hover:bg-forest-900 group-hover:text-white">
                  <Icon size={26} />
                </div>

                <p className="mt-7 text-[10px] font-bold uppercase tracking-widest text-forest-700">
                  {option.label}
                </p>

                <h3 className="mt-3 text-xl font-bold text-heading">
                  {option.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-muted">
                  {option.description}
                </p>

              </article>
            )
          })}

        </div>

        {/* Transparency panel */}
        <div className="mt-10 overflow-hidden rounded-3xl bg-forest-950 p-7 text-white sm:p-10">

          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">

            <div>

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-mint-400">
                  <ShieldCheck size={23} />
                </div>

                <span className="text-xs font-semibold uppercase tracking-[0.15em] text-mint-400">
                  Trust and transparency
                </span>

              </div>

              <h3 className="mt-6 max-w-2xl text-2xl font-bold sm:text-3xl">
                Giving should always be responsible.
              </h3>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-sage-200/80">
                Future monetary contributions will require clear
                recipient verification, transparent fund purposes,
                appropriate payment processing and accountable
                records. Support for MealBridge AI itself will be
                handled separately from donations to food initiatives.
              </p>

            </div>

            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-white/5 text-mint-400">
              <HeartHandshake size={42} />
            </div>

          </div>

        </div>

        {/* Future status */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-sage-200 bg-white p-5 sm:flex-row">

          <div>
            <p className="text-sm font-bold text-heading">
              Building towards something meaningful.
            </p>

            <p className="mt-1 text-xs leading-6 text-muted">
              These initiatives are planned, not currently accepting contributions.
            </p>
          </div>

          <Link
            to="/app"
            className="inline-flex items-center gap-2 text-sm font-semibold text-forest-800 transition-colors hover:text-forest-600"
          >
            Explore MealBridge AI
            <ArrowUpRight size={16} />
          </Link>

        </div>

      </div>
    </section>
  )
}

export default GiveSection
