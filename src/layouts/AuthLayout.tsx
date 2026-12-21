import type { ReactNode } from 'react'
import { ShieldCheck, PackageSearch, ReceiptText, CheckCircle2 } from 'lucide-react'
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
          <BrandLogo dark />
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">
            Precision inventory and dispensing for modern chemists.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            Manage medicine stock, verify batch expiry dates, search by brand or generic name,
            and record transactional sales directly against your Our Chemist Spring Boot API.
          </p>

          <ul className="space-y-3.5 pt-2 text-sm text-slate-200">
            <li className="flex items-start gap-3">
              <PackageSearch className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
              <span>Instant brand name, generic name, and ID lookup</span>
            </li>
            <li className="flex items-start gap-3">
              <ReceiptText className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
              <span>Atomic multi-item sales with live stock deduction</span>
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
              <span>BCrypt-protected chemist accounts backed by MongoDB</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <CheckCircle2 className="h-4 w-4 text-teal-400" />
          <span>Connected directly to the Our Chemist REST API</span>
        </div>
      </aside>

      {/* Right form column */}
      <main className="flex flex-col items-center justify-center bg-slate-50 px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <BrandLogo />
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
