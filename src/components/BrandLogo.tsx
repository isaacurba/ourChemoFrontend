import { cn } from '../utils/format'

export function BrandLogo({
  compact = false,
  dark = false,
}: {
  compact?: boolean
  dark?: boolean
}) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M10.5 4.5h3a1 1 0 0 1 1 1v4h4a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-4v4a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-4h-4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h4v-4a1 1 0 0 1 1-1Z"
            fill="currentColor"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className={cn('text-sm font-bold tracking-tight', dark ? 'text-white' : 'text-slate-900')}>
            Our Chemist
          </p>
          <p className={cn('text-[11px] font-medium', dark ? 'text-teal-200' : 'text-slate-500')}>
            Pharmacy Console
          </p>
        </div>
      )}
    </div>
  )
}
