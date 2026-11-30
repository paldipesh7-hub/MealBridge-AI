
import {
  Utensils,
  BrainCircuit,
  Truck,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'

const steps = [
  {
    number: '01',
    title: 'Donate surplus food',
    description:
      'Restaurants, businesses and individuals can list surplus food with important details such as quantity, preparation time and collection availability.',
    icon: Utensils,
    points: [
      'Create a food donation listing',
      'Add quantity and food details',
      'Specify collection information',
    ],
  },
  {
    number: '02',
    title: 'Find the right match',
    description:
      'MealBridge Intelligence helps identify potentially suitable recipient organisations using factors such as location, capacity and food requirements.',
    icon: BrainCircuit,
    points: [
      'Discover nearby organisations',
      'Compare matching suitability',
      'Coordinate acceptance',
    ],
  },
  {
    number: '03',
    title: 'Coordinate redistribution',
    description:
      'Donors and recipient organisations coordinate collection or delivery so suitable surplus food can reach communities that need support.',
    icon: Truck,
    points: [
      'Confirm collection arrangements',
      'Coordinate pickup status',
      'Record completed redistribution',
    ],
  },
]

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-background py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">

          <span className="inline-flex items-center gap-2 rounded-full border border-sage-200 bg-white px-4 py-2 text-xs font-semibold text-forest-800">
            <Sparkles size={14} />
            Simple. Connected. Meaningful.
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-heading sm:text-4xl lg:text-5xl">
            From surplus food to{' '}
            <span className="text-forest-800">shared impact.</span>
          </h2>

          <p className="mt-5 text-sm leading-7 text-muted sm:text-base">
            A connected process designed to make food redistribution
            more organised, discoverable and efficient.
          </p>

        </div>

        {/* Process cards */}
        <div className="relative mt-16 grid gap-6 lg:grid-cols-3">

          {steps.map((step, index) => {
            const Icon = step.icon

            return (
              <article
                key={step.number}
                className="group relative rounded-3xl border border-border bg-white p-7 transition-all duration-300 hover:-translate-y-2 hover:border-sage-300 hover:shadow-xl hover:shadow-forest-900/5 sm:p-8"
              >

                {/* Step number */}
                <div className="flex items-center justify-between">

                  <span className="text-sm font-bold tracking-widest text-forest-700">
                    STEP {step.number}
                  </span>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 text-forest-800 transition-all duration-300 group-hover:bg-forest-900 group-hover:text-white">
                    <Icon size={26} />
                  </div>

                </div>

                {/* Content */}
                <h3 className="mt-8 text-xl font-bold text-heading">
                  {step.title}
                </h3>

                <p className="mt-4 min-h-[100px] text-sm leading-7 text-muted">
                  {step.description}
                </p>

                {/* Features */}
                <div className="mt-7 space-y-4 border-t border-border pt-6">

                  {step.points.map((point) => (
                    <div
                      key={point}
                      className="flex items-start gap-3"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-forest-700"
                      />

                      <span className="text-sm text-body">
                        {point}
                      </span>
                    </div>
                  ))}

                </div>

                {/* Connector */}
                {index !== steps.length - 1 && (
                  <div className="absolute -right-5 top-16 z-10 hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-forest-800 shadow-sm lg:flex">
                    <ArrowRight size={18} />
                  </div>
                )}

              </article>
            )
          })}

        </div>

        {/* Food safety reminder */}
        <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-sage-200 bg-white p-6 sm:flex-row sm:items-start sm:p-7">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sage-100 text-forest-800">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-heading">
              Food safety comes first
            </h3>

            <p className="mt-2 text-sm leading-7 text-muted">
              Every food listing should include accurate preparation,
              storage, handling and safe-use information. Recipient
              organisations must independently assess suitability
              before accepting food. AI-based matching supports
              coordination; it does not certify food safety or
              replace applicable food safety requirements.
            </p>
          </div>

        </div>

      </div>
    </section>
  )
}

export default HowItWorks
