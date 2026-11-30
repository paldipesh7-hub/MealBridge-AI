
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Leaf,
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react'

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Our mission', href: '#mission' },
  { label: 'MealBridge Give', href: '#give' },
]

function LandingNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const closeMenu = () => setMobileMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-white/90 backdrop-blur-xl">

      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10"
        aria-label="Main navigation"
      >

        {/* Brand */}
        <a
          href="#home"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-white">
            <Leaf size={22} />
          </div>

          <div>
            <span className="block text-lg font-bold tracking-tight text-heading">
              MealBridge<span className="text-forest-700"> AI</span>
            </span>

            <span className="block text-[9px] font-semibold tracking-[0.16em] text-muted">
              FOOD RESCUE. SMARTER FUTURE.
            </span>
          </div>
        </a>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-body transition-colors duration-200 hover:text-forest-800"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden lg:block">
          <Link
            to="/app"
            className="group inline-flex items-center gap-2 rounded-full bg-forest-900 px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-forest-800 hover:shadow-lg hover:shadow-forest-900/15"
          >
            Explore platform

            <ArrowUpRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-heading transition-colors hover:bg-background lg:hidden"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

      </nav>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-white px-5 py-5 shadow-lg lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">

            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-medium text-body transition-colors hover:bg-background hover:text-forest-800"
              >
                {link.label}
              </a>
            ))}

            <Link
              to="/app"
              onClick={closeMenu}
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-forest-900 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-forest-800"
            >
              Explore platform
              <ArrowUpRight size={16} />
            </Link>

          </div>
        </div>
      )}

    </header>
  )
}

export default LandingNavbar
