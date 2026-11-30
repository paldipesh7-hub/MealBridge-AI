
import {
  Leaf,
  ArrowUpRight,
  Heart,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const footerGroups = [
  {
    heading: 'Explore',
    links: [
      { label: 'Home', href: '#home' },
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Our mission', href: '#mission' },
      { label: 'MealBridge Give', href: '#give' },
    ],
  },
  {
    heading: 'Get involved',
    links: [
      { label: 'Donate food', href: '/app' },
      { label: 'Find food support', href: '/app' },
      { label: 'Explore platform', href: '/app' },
    ],
  },
  {
    heading: 'Our initiatives',
    links: [
      { label: 'MealBridge Rescue', href: '/app' },
      { label: 'MealBridge Give', href: '#give' },
      { label: 'MealBridge Intelligence', href: '#how-it-works' },
    ],
  },
]

function LandingFooter() {
  return (
    <footer className="border-t border-border bg-white">

      <div className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-8 lg:px-10">

        {/* Main footer */}
        <div className="grid gap-12 border-b border-border pb-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">

          {/* Brand and introduction */}
          <div>

            <a
              href="#home"
              className="inline-flex items-center gap-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-900 text-white">
                <Leaf size={23} />
              </div>

              <div>
                <span className="block text-xl font-bold tracking-tight text-heading">
                  MealBridge<span className="text-forest-700"> AI</span>
                </span>

                <span className="block text-[10px] font-semibold tracking-wider text-muted">
                  FOOD RESCUE. SMARTER FUTURE.
                </span>
              </div>
            </a>

            <p className="mt-5 max-w-sm text-sm leading-7 text-muted">
              Connecting surplus food with organisations that can
              redistribute it to communities that need support.
              Building a smarter and more responsible food-sharing
              ecosystem.
            </p>

            <Link
              to="/app"
              className="group mt-6 inline-flex items-center gap-2 rounded-full bg-forest-900 px-5 py-3 text-xs font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-forest-800"
            >
              Explore MealBridge AI

              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

          </div>

          {/* Footer navigation */}
          {footerGroups.map((group) => (
            <div key={group.heading}>

              <h3 className="text-sm font-bold text-heading">
                {group.heading}
              </h3>

              <div className="mt-5 space-y-4">

                {group.links.map((link) => (
                  link.href.startsWith('/') ? (
                    <Link
                      key={link.label}
                      to={link.href}
                      className="block w-fit text-sm text-muted transition-colors hover:text-forest-800"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      key={link.label}
                      href={link.href}
                      className="block w-fit text-sm text-muted transition-colors hover:text-forest-800"
                    >
                      {link.label}
                    </a>
                  )
                ))}

              </div>

            </div>
          ))}

        </div>

        {/* Bottom footer */}
        <div className="flex flex-col justify-between gap-5 pt-7 sm:flex-row sm:items-center">

          <div>
            <p className="text-xs text-muted">
              © {new Date().getFullYear()} MealBridge AI. All rights reserved.
            </p>

            <p className="mt-1 text-xs text-muted">
              An initiative in development.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-forest-800">
            <Heart size={14} />
            <span>Built with a purpose to connect and care.</span>
          </div>

        </div>

        {/* Transparency notice */}
        <div className="mt-7 flex items-start gap-3 rounded-2xl border border-sage-200 bg-sage-100/50 p-5">

          <ShieldCheck
            size={19}
            className="mt-0.5 shrink-0 text-forest-800"
          />

          <div>
            <p className="text-xs font-bold text-heading">
              Transparency and responsible development
            </p>

            <p className="mt-1 text-xs leading-6 text-muted">
              MealBridge AI is currently under development. Platform
              features, sample donation listings, impact figures and
              future initiatives may be illustrative. They should not
              be interpreted as verified live operations, partnerships
              or financial contributions.
            </p>
          </div>

        </div>

      </div>

    </footer>
  )
}

export default LandingFooter
