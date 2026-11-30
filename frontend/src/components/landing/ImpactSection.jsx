
import { useEffect, useRef, useState } from 'react'
import {
  Utensils,
  PackageCheck,
  Users,
  Clock3,
  ArrowUpRight,
  Info,
} from 'lucide-react'

const impactStats = [
  {
    label: 'Food donations',
    value: 128,
    suffix: '+',
    description: 'Illustrative donation records',
    icon: Utensils,
  },
  {
    label: 'Meals rescued',
    value: 2450,
    suffix: '+',
    description: 'Illustrative meal count',
    icon: PackageCheck,
  },
  {
    label: 'Partner organisations',
    value: 24,
    suffix: '+',
    description: 'Sample organisation records',
    icon: Users,
  },
  {
    label: 'Pending pickups',
    value: 8,
    suffix: '',
    description: 'Illustrative pending tasks',
    icon: Clock3,
  },
]

function ImpactCard({ stat, animate }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!animate) {
      setCount(0)
      return
    }

    const duration = 1400
    const startTime = performance.now()
    let frameId

    const updateCount = (currentTime) => {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      )

      const easedProgress = 1 - Math.pow(1 - progress, 3)

      setCount(Math.floor(stat.value * easedProgress))

      if (progress < 1) {
        frameId = requestAnimationFrame(updateCount)
      }
    }

    frameId = requestAnimationFrame(updateCount)

    return () => cancelAnimationFrame(frameId)
  }, [animate, stat.value])

  const Icon = stat.icon

  return (
    <article className="group rounded-2xl border border-border bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-sage-300 hover:shadow-xl hover:shadow-forest-900/5 sm:p-7">

      <div className="flex items-center justify-between">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sage-100 text-forest-800 transition-colors duration-300 group-hover:bg-forest-900 group-hover:text-white">
          <Icon size={22} />
        </div>

        <ArrowUpRight
          size={18}
          className="text-muted transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-forest-800"
        />

      </div>

      <div className="mt-7">

        <p className="text-3xl font-bold tracking-tight text-heading sm:text-4xl tabular-nums">
          {count.toLocaleString('en-IN')}
          {stat.suffix}
        </p>

        <h3 className="mt-2 text-sm font-semibold text-heading">
          {stat.label}
        </h3>

        <p className="mt-1 text-xs text-muted">
          {stat.description}
        </p>

      </div>

    </article>
  )
}

function ImpactSection() {
  const sectionRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const section = sectionRef.current

    if (!section) return

    const mediaQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )

    if (mediaQuery.matches) {
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 }
    )

    observer.observe(section)

    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="impact"
      ref={sectionRef}
      className="relative bg-white py-20 sm:py-24"
    >

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Section heading */}
        <div className="mx-auto max-w-2xl text-center">

          <span className="inline-flex items-center gap-2 rounded-full bg-sage-100 px-4 py-2 text-xs font-semibold tracking-wide text-forest-800">
            <PackageCheck size={14} />
            Our vision in numbers
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-heading sm:text-4xl lg:text-5xl">
            Every connection can{' '}
            <span className="text-forest-800">make a difference.</span>
          </h2>

          <p className="mt-5 text-sm leading-7 text-muted sm:text-base">
            We are building a platform where surplus food can find
            its way to organisations that need it. These sample
            figures demonstrate the kind of activity the platform
            is designed to track.
          </p>

        </div>

        {/* Statistics */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {impactStats.map((stat) => (
            <ImpactCard
              key={stat.label}
              stat={stat}
              animate={isVisible}
            />
          ))}

        </div>

        {/* Transparency note */}
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-sage-200 bg-sage-100/60 p-5">

          <Info
            size={19}
            className="mt-0.5 shrink-0 text-forest-800"
          />

          <div>
            <p className="text-sm font-semibold text-heading">
              Transparency matters
            </p>

            <p className="mt-1 text-xs leading-6 text-muted sm:text-sm">
              All figures displayed here are illustrative demonstration
              data. They do not represent verified donations, actual
              meals rescued, confirmed partner organisations or live
              pickup activity. Real impact reporting will be introduced
              when verified operational data becomes available.
            </p>
          </div>

        </div>

      </div>

    </section>
  )
}

export default ImpactSection
