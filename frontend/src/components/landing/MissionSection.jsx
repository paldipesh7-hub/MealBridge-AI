
import {
  HeartHandshake,
  Recycle,
  Users,
  Lightbulb,
  ArrowUpRight,
  Leaf,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const values = [
  {
    number: '01',
    title: 'Reduce avoidable food waste',
    description:
      'Help make surplus food more visible and easier to redistribute instead of allowing suitable food to go unused.',
    icon: Recycle,
  },
  {
    number: '02',
    title: 'Strengthen communities',
    description:
      'Connect food donors with organisations working to support people and communities facing food insecurity.',
    icon: Users,
  },
  {
    number: '03',
    title: 'Make giving easier',
    description:
      'Create a more organised way for individuals, businesses and recipient organisations to participate.',
    icon: HeartHandshake,
  },
  {
    number: '04',
    title: 'Use technology meaningfully',
    description:
      'Apply intelligent matching and useful data insights to support better coordination and informed decisions.',
    icon: Lightbulb,
  },
]

function MissionSection() {
  return (
    <section
      id="mission"
      className="relative overflow-hidden bg-forest-950 py-20 text-white sm:py-28"
    >

      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[450px] w-[450px] rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-[300px] w-[300px] rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -bottom-48 -left-32 h-[400px] w-[400px] rounded-full bg-mint-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Mission introduction */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">

          <div>

            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wide text-sage-200">
              <Leaf size={14} />
              More than a platform
            </span>

            <h2 className="mt-7 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Technology with a{' '}
              <span className="text-mint-400">
                human purpose.
              </span>
            </h2>

            <p className="mt-7 max-w-xl text-sm leading-8 text-sage-200/80 sm:text-base">
              Food is a basic human need, yet suitable surplus food
              and communities that need support do not always find
              each other. MealBridge AI is being developed to help
              bridge that gap through better connections, smarter
              coordination and responsible technology.
            </p>

            <Link
              to="/app"
              className="group mt-9 inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold text-forest-950 transition-all duration-300 hover:-translate-y-1 hover:bg-sage-100"
            >
              Discover our platform

              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>

          </div>

          {/* Mission visual */}
          <div className="relative">

            <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 p-3 shadow-2xl">

              <img
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1100&q=85"
                alt="Community members participating in a food distribution activity"
                loading="lazy"
                className="h-[340px] w-full rounded-[1.5rem] object-cover sm:h-[420px]"
              />

            </div>

            <div className="absolute -bottom-6 -left-3 max-w-[260px] rounded-2xl border border-white/10 bg-forest-900 p-5 shadow-2xl sm:-left-8">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-400/15 text-mint-400">
                  <HeartHandshake size={23} />
                </div>

                <div>
                  <p className="text-sm font-bold text-white">
                    Connecting people
                  </p>

                  <p className="mt-1 text-xs text-sage-200/70">
                    Through responsible food sharing
                  </p>
                </div>

              </div>

            </div>

          </div>

        </div>

        {/* Core values */}
        <div className="mt-28 border-t border-white/10 pt-16">

          <div className="max-w-2xl">

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-mint-400">
              What guides us
            </p>

            <h3 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              The principles behind MealBridge AI.
            </h3>

          </div>

          <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">

            {values.map((value) => {
              const Icon = value.icon

              return (
                <article
                  key={value.number}
                  className="group border-t border-white/15 pt-6 transition-colors duration-300 hover:border-mint-400"
                >

                  <div className="flex items-center justify-between">

                    <span className="text-xs font-bold tracking-widest text-mint-400">
                      {value.number}
                    </span>

                    <Icon
                      size={22}
                      className="text-sage-200/70 transition-colors group-hover:text-mint-400"
                    />

                  </div>

                  <h4 className="mt-6 text-lg font-bold text-white">
                    {value.title}
                  </h4>

                  <p className="mt-4 text-sm leading-7 text-sage-200/70">
                    {value.description}
                  </p>

                </article>
              )
            })}

          </div>

        </div>

      </div>

    </section>
  )
}

export default MissionSection
