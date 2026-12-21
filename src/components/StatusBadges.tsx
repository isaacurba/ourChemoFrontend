import { Badge } from './Badge'
import { getExpiryStatus, getStockStatus } from '../utils/format'

export function StockBadge({
  quantity,
  lowStockThreshold,
}: {
  quantity: number
  lowStockThreshold: number
}) {
  const { status, label } = getStockStatus(quantity, lowStockThreshold)
  const tone = status === 'out' ? 'rose' : status === 'low' ? 'amber' : 'emerald'
  const dot = status === 'out' ? 'bg-rose-500' : status === 'low' ? 'bg-amber-500' : 'bg-emerald-500'

  return (
    <Badge tone={tone}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </Badge>
  )
}

export function ExpiryBadge({ expiryDate }: { expiryDate?: string | null }) {
  const { status, label } = getExpiryStatus(expiryDate)
  const tone =
    status === 'expired'
      ? 'rose'
      : status === 'expiring-soon'
        ? 'amber'
        : status === 'valid'
          ? 'emerald'
          : 'neutral'

  return <Badge tone={tone}>{label}</Badge>
}
