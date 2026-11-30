
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  HeartHandshake,
  Leaf,
  Play,
  Sparkles,
} from 'lucide-react'

function HeroSection() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-background"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-sage-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-mint-400/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-28">

        {/* Left content */}
        <div
          className={`transition-all duration-700 ease-out motion-reduce:transition-none ${
            visible
              ? 'translate-y-0 opacity-100'
              : 'translate-y-6 opacity-0'
          }`}
        >

          <div className="inline-flex items-center gap-2 rounded-full border border-sage-200 bg-white px-4 py-2 shadow-sm">
            <Sparkles size={14} className="text-forest-700" />

            <span className="text-xs font-semibold tracking-wide text-forest-800">
              A smarter way to share surplus food
            </span>
          </div>

          <h1 className="mt-7 max-w-2xl text-5xl font-bold leading-[1.12] tracking-tight text-heading sm:text-6xl lg:text-[68px]">
            Good food deserves a{' '}
            <span className="relative text-forest-800">
              destination.
              <span className="absolute -bottom-1 left-0 h-1 w-full rounded-full bg-mint-400/60" />
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-body sm:text-lg">
            Every day, good food goes to waste while communities
            need support. MealBridge AI brings food donors and
            recipient organisations together through smarter
            discovery, intelligent matching and coordinated
            redistribution.
          </p>

          {/* Action buttons */}
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">

            <Link
              to="/app"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-forest-900 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-forest-900/15 transition-all duration-300 hover:-translate-y-1 hover:bg-forest-800 hover:shadow-xl"
            >
              Explore MealBridge AI

              <ArrowUpRight
                size={18}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-3 rounded-full border border-border bg-white px-7 py-4 text-sm font-semibold text-heading transition-all duration-300 hover:border-forest-700 hover:bg-sage-100/50"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sage-100 text-forest-800">
                <Play size={12} fill="currentColor" />
              </span>

              See how it works
            </a>

          </div>

          {/* Trust / mission indicators */}
          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-border pt-7">

            <div className="flex items-center gap-2">
              <Leaf size={17} className="text-forest-700" />

              <span className="text-xs font-medium text-muted">
                Reduce food waste
              </span>
            </div>

            <div className="flex items-center gap-2">
              <HeartHandshake size={18} className="text-forest-700" />

              <span className="text-xs font-medium text-muted">
                Strengthen communities
              </span>
            </div>

          </div>
        </div>

        {/* Right visual */}
        <div
          className={`relative mx-auto w-full max-w-xl transition-all delay-150 duration-1000 ease-out motion-reduce:transition-none ${
            visible
              ? 'translate-y-0 opacity-100'
              : 'translate-y-8 opacity-0'
          }`}
        >

          <div className="absolute -left-5 -top-5 h-28 w-28 rounded-full border border-sage-200" />
          <div className="absolute -bottom-7 -right-5 h-36 w-36 rounded-full border border-sage-200" />

          <div className="relative overflow-hidden rounded-[2rem] border-[8px] border-white bg-sage-100 shadow-2xl shadow-forest-900/10">

            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85"
              alt="Fresh vegetables and produce arranged for food sharing"
              className="h-[390px] w-full object-cover sm:h-[480px]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-forest-950/40 via-transparent to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                Our shared mission
              </p>

              <p className="mt-2 max-w-sm text-2xl font-bold leading-snug">
                Turning surplus into support.
              </p>
            </div>

          </div>

          {/* Floating card */}
          <div className="absolute -left-3 top-12 max-w-[220px] rounded-2xl border border-white/80 bg-white/95 p-4 shadow-xl shadow-forest-900/10 backdrop-blur sm:-left-10">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-100 text-forest-800">
                <HeartHandshake size={21} />
              </div>

              <div>
                <p className="text-xs font-semibold text-heading">
                  Food meets need
                </p>

                <p className="mt-0.5 text-[10px] text-muted">
                  Through smarter connections
                </p>
              </div>
            </div>

          </div>

          {/* Bottom floating card */}
          <div className="absolute -bottom-5 right-3 rounded-2xl border border-white/80 bg-white/95 px-5 py-4 shadow-xl shadow-forest-900/10 backdrop-blur sm:-right-8">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-100 text-forest-800">
                <Leaf size={20} />
              </div>

              <div>
                <p className="text-sm font-bold text-heading">
                  Less waste.
                </p>

                <p className="text-xs text-muted">
                  More meaningful impact.
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Scroll indicator */}
      <a
        href="#how-it-works"
        className="relative mx-auto mb-8 flex w-fit items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-forest-800"
      >
        Discover our approach
        <ArrowRight size={14} />
      </a>

    </section>
  )
}

export default HeroSection
