import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../utils/format'

export type AlertTone = 'info' | 'success' | 'warning' | 'error'

const styles: Record<AlertTone, { wrap: string; icon: string; title: string; body: string }> = {
  info: {
    wrap: 'border-sky-200 bg-sky-50/70',
    icon: 'text-sky-600',
    title: 'text-sky-900',
    body: 'text-sky-800',
  },
  success: {
    wrap: 'border-emerald-200 bg-emerald-50/70',
    icon: 'text-emerald-600',
    title: 'text-emerald-900',
    body: 'text-emerald-800',
  },
  warning: {
    wrap: 'border-amber-200 bg-amber-50/70',
    icon: 'text-amber-600',
    title: 'text-amber-900',
    body: 'text-amber-800',
  },
  error: {
    wrap: 'border-rose-200 bg-rose-50/70',
    icon: 'text-rose-600',
    title: 'text-rose-900',
    body: 'text-rose-800',
  },
}

export function Alert({
  tone = 'info',
  title,
  children,
  action,
  className,
}: {
  tone?: AlertTone
  title?: string
  children: ReactNode
  action?: ReactNode
  className?: string
}) {
  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
        ? AlertTriangle
        : tone === 'error'
          ? AlertCircle
          : Info
  const s = styles[tone]

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-xl border p-3.5', s.wrap, className)}
    >
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', s.icon)} />
      <div className="min-w-0 flex-1 text-sm">
        {title && <p className={cn('font-semibold', s.title)}>{title}</p>}
        <div className={cn(title && 'mt-0.5', 'leading-relaxed', s.body)}>{children}</div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
