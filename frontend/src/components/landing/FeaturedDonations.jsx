
import {
  MapPin,
  Clock3,
  Utensils,
  ArrowUpRight,
  PackageCheck,
  Info,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const featuredDonations = [
  {
    id: 1,
    title: 'Fresh Vegetable Meals',
    category: 'Prepared meals',
    quantity: '45 meal portions',
    location: 'Example location, Mumbai',
    availability: 'Example collection window',
    image:
      'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85',
    description:
      'An illustrative listing of freshly prepared vegetable meals.',
  },
  {
    id: 2,
    title: 'Rice & Dal Meal Packs',
    category: 'Meal packs',
    quantity: '30 meal portions',
    location: 'Example location, Mumbai',
    availability: 'Example collection window',
    image:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=85',
    description:
      'An illustrative listing of rice and dal meal portions.',
  },
  {
    id: 3,
    title: 'Fresh Bakery Items',
    category: 'Bakery',
    quantity: '25 sample packs',
    location: 'Example location, Mumbai',
    availability: 'Example collection window',
    image:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85',
    description:
      'An illustrative listing of bakery items available for redistribution.',
  },
]

function DonationCard({ donation }) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-border bg-white transition-all duration-300 hover:-translate-y-2 hover:border-sage-300 hover:shadow-xl hover:shadow-forest-900/5">

      {/* Image */}
      <div className="relative h-56 overflow-hidden bg-sage-100">

        <img
          src={donation.image}
          alt={donation.description}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute left-4 top-4">
          <span className="rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-forest-800 shadow-sm">
            {donation.category}
          </span>
        </div>

        <div className="absolute right-4 top-4">
          <span className="rounded-full bg-amber-100 px-3 py-1.5 text-[10px] font-semibold text-amber-800 shadow-sm">
            Example listing
          </span>
        </div>

      </div>

      {/* Details */}
      <div className="p-6">

        <h3 className="text-lg font-bold text-heading transition-colors group-hover:text-forest-800">
          {donation.title}
        </h3>

        <div className="mt-5 space-y-3">

          <div className="flex items-center gap-3">
            <PackageCheck
              size={17}
              className="shrink-0 text-forest-700"
            />

            <span className="text-sm text-body">
              {donation.quantity}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <MapPin
              size={17}
              className="shrink-0 text-forest-700"
            />

            <span className="text-sm text-body">
              {donation.location}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Clock3
              size={17}
              className="shrink-0 text-forest-700"
            />

            <span className="text-sm text-body">
              {donation.availability}
            </span>
          </div>

        </div>

        <div className="mt-6 border-t border-border pt-5">
          <div className="flex items-center justify-between">

            <span className="text-xs font-medium text-muted">
              Demonstration data
            </span>

            <span className="flex items-center gap-1 text-xs font-semibold text-forest-800">
              Preview
              <ArrowUpRight size={14} />
            </span>

          </div>
        </div>

      </div>
    </article>
  )
}

function FeaturedDonations() {
  return (
    <section
      id="featured-donations"
      className="bg-white py-20 sm:py-24"
    >

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Heading */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">

          <div className="max-w-2xl">

            <span className="inline-flex items-center gap-2 rounded-full bg-sage-100 px-4 py-2 text-xs font-semibold text-forest-800">
              <Utensils size={14} />
              Explore the possibilities
            </span>

            <h2 className="mt-5 text-3xl font-bold tracking-tight text-heading sm:text-4xl lg:text-5xl">
              Good food deserves{' '}
              <span className="text-forest-800">another chance.</span>
            </h2>

            <p className="mt-5 text-sm leading-7 text-muted sm:text-base">
              Imagine a place where recipient organisations can
              discover suitable surplus food, understand collection
              details and coordinate redistribution.
            </p>

          </div>

          <Link
            to="/app"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-white px-6 py-3 text-sm font-semibold text-heading transition-all duration-300 hover:border-forest-700 hover:bg-sage-100/50"
          >
            Explore platform
            <ArrowUpRight size={16} />
          </Link>

        </div>

        {/* Donation cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {featuredDonations.map((donation) => (
            <DonationCard
              key={donation.id}
              donation={donation}
            />
          ))}

        </div>

        {/* Transparency and safety notice */}
        <div className="mt-9 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5">

          <Info
            size={19}
            className="mt-0.5 shrink-0 text-amber-700"
          />

          <div>
            <p className="text-sm font-semibold text-heading">
              These are sample listings, not live donations.
            </p>

            <p className="mt-1 text-xs leading-6 text-muted sm:text-sm">
              No food is currently being offered or reserved through
              these cards. A live listing system must capture verified
              donor information, preparation details, storage and
              handling conditions, safe-use deadlines and collection
              arrangements. Food safety must be assessed independently
              before acceptance.
            </p>
          </div>

        </div>

      </div>
    </section>
  )
}

export default FeaturedDonations
