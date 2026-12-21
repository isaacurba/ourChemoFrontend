import type { CurrencyCode } from '../types/api'

const CURRENCY_META: Record<CurrencyCode, { symbol: string; label: string }> = {
  NGN: { symbol: '₦', label: 'Nigerian Naira (₦)' },
  USD: { symbol: '$', label: 'US Dollar ($)' },
  EUR: { symbol: '€', label: 'Euro (€)' },
  GBP: { symbol: '£', label: 'British Pound (£)' },
  NONE: { symbol: '', label: 'Numeric only (no symbol)' },
}

export const CURRENCY_OPTIONS: { code: CurrencyCode; label: string; symbol: string }[] = (
  Object.keys(CURRENCY_META) as CurrencyCode[]
).map((code) => ({
  code,
  label: CURRENCY_META[code].label,
  symbol: CURRENCY_META[code].symbol,
}))

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(amount)
  const symbol = CURRENCY_META[currency].symbol
  return symbol ? `${symbol}${formatted}` : formatted
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

export function formatDate(isoDate?: string | null): string {
  if (!isoDate) return '—'
  const parts = isoDate.split('-')
  if (parts.length !== 3) return isoDate
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  if (Number.isNaN(date.getTime())) return isoDate
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(isoDateTime?: string | null): string {
  if (!isoDateTime) return '—'
  const date = new Date(isoDateTime)
  if (Number.isNaN(date.getTime())) return isoDateTime
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function todayIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export type ExpiryStatus = 'expired' | 'expiring-soon' | 'valid' | 'unknown'

export function getExpiryStatus(expiryDate?: string | null): {
  status: ExpiryStatus
  label: string
  daysRemaining: number | null
} {
  if (!expiryDate) {
    return { status: 'unknown', label: 'Unknown', daysRemaining: null }
  }
  const parts = expiryDate.split('-')
  if (parts.length !== 3) {
    return { status: 'unknown', label: 'Unknown', daysRemaining: null }
  }
  const expiry = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  if (Number.isNaN(expiry.getTime())) {
    return { status: 'unknown', label: 'Unknown', daysRemaining: null }
  }
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffDays = Math.round((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    return { status: 'expired', label: 'Expired', daysRemaining: diffDays }
  }
  if (diffDays <= 90) {
    return {
      status: 'expiring-soon',
      label: diffDays === 0 ? 'Expires today' : `Expiring in ${diffDays}d`,
      daysRemaining: diffDays,
    }
  }
  return { status: 'valid', label: 'Valid', daysRemaining: diffDays }
}

export type StockStatus = 'out' | 'low' | 'in-stock'

export function getStockStatus(
  quantity: number,
  lowStockThreshold: number,
): { status: StockStatus; label: string } {
  if (quantity <= 0) return { status: 'out', label: 'Out of stock' }
  if (quantity <= lowStockThreshold) return { status: 'low', label: 'Low stock' }
  return { status: 'in-stock', label: 'In stock' }
}

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase()
}

export function getInitials(name: string): string {
  const cleaned = name.trim()
  if (!cleaned) return 'CH'
  const parts = cleaned.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return cleaned.slice(0, 2).toUpperCase()
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const text = value == null ? '' : String(value)
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const lines = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))]
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
