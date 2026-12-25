import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, PackageSearch, ReceiptText, CheckCircle2, ArrowLeft } from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left clinical brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #14b8a6 0%, transparent 45%), radial-gradient(circle at 85% 85%, #0f766e 0%, transparent 40%)',
          }}
        />
        <div className="relative z-10">
          <Link to="/welcome" className="inline-flex focus:outline-none">
            <BrandLogo dark />
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">
            Calm, accurate counter operations for modern pharmacies.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            Find medicines in seconds, catch expiring stock before it leaves the shelf, and give
            every patient a clear, itemized receipt at checkout.
          </p>

          <ul className="space-y-3.5 pt-2 text-sm text-slate-200">
            <li className="flex items-start gap-3">
              <PackageSearch className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
              <span>Instant lookup by brand name, generic name, or reference ID</span>
            </li>
            <li className="flex items-start gap-3">
              <ReceiptText className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
              <span>Seamless multi-item checkout with automatic stock updates</span>
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
              <span>Individual chemist accounts for clear shift accountability</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <CheckCircle2 className="h-4 w-4 text-teal-400" />
          <span>Built for everyday community pharmacy workflows</span>
        </div>
      </aside>

      {/* Right form column */}
      <main className="flex flex-col items-center justify-center bg-slate-50 px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between lg:mb-5">
            <Link to="/welcome" className="inline-flex lg:hidden">
              <BrandLogo />
            </Link>
            <Link
              to="/welcome"
              className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-teal-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to home
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
              <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
            </div>
            {children}
          </div>

          {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
