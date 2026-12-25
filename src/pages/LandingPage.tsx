import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Menu,
  PackageSearch,
  ReceiptText,
  ShieldCheck,
  X,
} from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { Button } from '../components/Button'
import { useAuth } from '../context/AuthContext'
import heroPharmacyImg from '../assets/hero-pharmacy.jpg'
import inventoryWorkflowImg from '../assets/inventory-workflow.jpg'
import counterCheckoutImg from '../assets/counter-checkout.jpg'

const CURRENT_YEAR = new Date().getFullYear()

const VALUE_PILLARS = [
  {
    icon: PackageSearch,
    title: 'Find any medicine in seconds',
    description:
      'Search your shelves by brand name, generic name, or reference ID—so patients never wait while you hunt for stock.',
  },
  {
    icon: ShieldCheck,
    title: 'Catch expiring batches early',
    description:
      'Batch numbers, manufacture dates, and expiry windows stay visible on every item, stopping expired stock before checkout.',
  },
  {
    icon: ReceiptText,
    title: 'Dispense & receipt in one flow',
    description:
      'Build multi-item baskets, review accurate totals, print crisp itemized receipts, and keep stock counts up to date automatically.',
  },
] as const

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Create your chemist account',
    description:
      'Register an operator profile in seconds and pick your preferred currency display and low-stock alert threshold.',
  },
  {
    number: '02',
    title: 'Add medicine batches clearly',
    description:
      'Record brand and generic names, dosage strength, manufacturer, batch number, dates, price, and opening stock.',
  },
  {
    number: '03',
    title: 'Serve patients with confidence',
    description:
      'Search stock, check expiry status automatically, complete counter sales, and print clean itemized receipts.',
  },
] as const

export function LandingPage() {
  const { isAuthenticated } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Sticky top navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/welcome" className="focus:outline-none">
            <BrandLogo />
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex"
          >
            <a href="#features" className="transition-colors hover:text-slate-900">
              Features
            </a>
            <a href="#workflow" className="transition-colors hover:text-slate-900">
              Workflow
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-slate-900">
              How it works
            </a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {isAuthenticated ? (
              <Link to="/">
                <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Open Console
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Get started
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-3 text-sm font-medium text-slate-700">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2 py-1.5 hover:bg-slate-50"
              >
                Features
              </a>
              <a
                href="#workflow"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2 py-1.5 hover:bg-slate-50"
              >
                Workflow
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2 py-1.5 hover:bg-slate-50"
              >
                How it works
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {isAuthenticated ? (
                  <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
                      Open Console
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Sign in
                      </Button>
                    </Link>
                    <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                      <Button className="w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
                        Get started
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-slate-50/90 via-white to-white pt-14 pb-20 sm:pt-20 sm:pb-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-teal-50/80 blur-3xl"
          />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/90 px-3.5 py-1 text-xs font-semibold text-teal-800">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                Built for community pharmacies
              </div>

              <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                Run every counter shift with calm precision.
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Find medicines in seconds, spot expiring batches before they leave the shelf, and
                hand every customer a clear, itemized receipt—all inside one focused workspace.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link to={isAuthenticated ? '/' : '/register'} className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full px-6 sm:w-auto"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {isAuthenticated ? 'Open Console' : 'Create free account'}
                  </Button>
                </Link>
                {!isAuthenticated && (
                  <Link to="/login" className="w-full sm:w-auto">
                    <Button variant="outline" size="lg" className="w-full px-6 sm:w-auto">
                      Sign in
                    </Button>
                  </Link>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-teal-700" />
                  Brand &amp; generic lookup
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-teal-700" />
                  Expiry safeguards built in
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-teal-700" />
                  Printable itemized receipts
                </span>
              </div>
            </div>

            {/* Hero photography showcase */}
            <div className="relative mx-auto mt-14 max-w-5xl">
              <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-100 shadow-[0_24px_70px_-24px_rgba(15,23,42,0.22)]">
                <img
                  src={heroPharmacyImg}
                  alt="Pharmacist reviewing neatly organized medicine stock behind a sunlit modern pharmacy counter"
                  className="aspect-video w-full object-cover object-center"
                />
              </div>

              {/* Minimal floating assurance card */}
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3 shadow-lg shadow-slate-900/6 backdrop-blur-sm sm:absolute sm:bottom-6 sm:left-6 sm:mt-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-slate-900">Expiry guard active</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Past-date batches are blocked automatically at checkout
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core value pillars */}
        <section id="features" className="border-t border-slate-100 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Why pharmacies switch
              </p>
              <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Everything a busy counter needs—nothing that slows it down.
              </h2>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {VALUE_PILLARS.map((pillar) => {
                const Icon = pillar.icon
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-7 transition-colors hover:border-teal-200/80 hover:bg-white"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-900">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {pillar.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Feature spotlights */}
        <section id="workflow" className="bg-slate-50/70 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl space-y-20 px-4 sm:px-6 lg:space-y-28 lg:px-8">
            {/* Spotlight 1 */}
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
                  <img
                    src={inventoryWorkflowImg}
                    alt="Pharmacist organizing unbranded white medicine boxes beside a tablet showing a clean inventory grid"
                    className="aspect-4/3 w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="lg:col-span-6">
                <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                  Stock &amp; Batch Control
                </p>
                <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
                  Know what is on your shelves—and when to reorder.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  Keep every batch organized with strength, dosage form, manufacturer, and expiry
                  dates right where your team expects them.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-700">
                  {[
                    'Register incoming medicine batches with clear validation',
                    'Surface low-stock and expiring-soon warnings at a glance',
                    'Export your current search results to CSV in one click',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                        <Check className="h-3 w-3 stroke-[2.75]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Spotlight 2 */}
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="order-2 lg:order-1 lg:col-span-6">
                <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                  Counter Checkout
                </p>
                <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
                  Shorter queues, clearer receipts, warmer care.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  Move smoothly from lookup to dispensing. Quantities stay within available stock,
                  totals update immediately, and every completed sale becomes a clean printable
                  receipt.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-700">
                  {[
                    'Check expiry dates before an item ever enters the basket',
                    'Deduct sold units automatically as soon as checkout completes',
                    'Pull up past receipts anytime with a quick sale ID lookup',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                        <Check className="h-3 w-3 stroke-[2.75]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-6">
                <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
                  <img
                    src={counterCheckoutImg}
                    alt="Smiling pharmacist handing a paper prescription bag to a customer at a bright modern counter"
                    className="aspect-4/3 w-full object-cover object-top"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-t border-slate-100 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                How it works
              </p>
              <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                From first sign-in to first receipt in minutes.
              </h2>
            </div>

            <div className="mt-14 grid gap-8 md:grid-cols-3">
              {WORKFLOW_STEPS.map((step) => (
                <div key={step.number} className="relative flex flex-col">
                  <span className="tabular-nums text-xs font-bold tracking-wider text-teal-700">
                    {step.number}
                  </span>
                  <div className="mt-3 h-px w-full bg-slate-200" />
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing high-contrast CTA */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-slate-900 px-6 py-14 text-center sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 15% 20%, #14b8a6 0%, transparent 45%), radial-gradient(circle at 85% 85%, #0f766e 0%, transparent 45%)',
              }}
            />
            <div className="relative z-10 mx-auto max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Spend less time chasing stock—and more time with your patients.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Create your chemist account today and bring clarity to every search, batch check,
                and counter checkout.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to={isAuthenticated ? '/' : '/register'}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-400 px-6 text-sm font-semibold text-slate-950 shadow-xs transition-colors hover:bg-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300/60 sm:w-auto"
                >
                  {isAuthenticated ? 'Open Console' : 'Create free account'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!isAuthenticated && (
                  <Link
                    to="/login"
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-slate-600 bg-transparent px-6 text-sm font-semibold text-white transition-colors hover:border-slate-400 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:w-auto"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <BrandLogo />
            <p className="text-xs text-slate-500">
              Clear inventory and counter checkout for modern chemists.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-600">
            <a href="#features" className="hover:text-teal-700">
              Features
            </a>
            <a href="#workflow" className="hover:text-teal-700">
              Workflow
            </a>
            <Link to="/login" className="hover:text-teal-700">
              Sign in
            </Link>
            <Link to="/register" className="hover:text-teal-700">
              Create account
            </Link>
          </div>

          <p className="text-xs text-slate-400">© {CURRENT_YEAR} Our Chemist</p>
        </div>
      </footer>
    </div>
  )
}
