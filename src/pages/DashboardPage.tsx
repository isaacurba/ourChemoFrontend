import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Info,
  PackagePlus,
  Pill,
  ReceiptText,
  Search,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react'
import { Card, CardHeader, StatCard } from '../components/Card'
import { Button } from '../components/Button'
import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/States'
import { StockBadge } from '../components/StatusBadges'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppDataContext'
import { formatDateTime, formatMoney, formatNumber, getStockStatus } from '../utils/format'

export function DashboardPage() {
  const { session } = useAuth()
  const { recentMedicines, recentSales, settings, cartItemCount } = useAppData()
  const navigate = useNavigate()

  const [searchMode, setSearchMode] = useState<'brand' | 'generic' | 'id'>('brand')
  const [searchQuery, setSearchQuery] = useState('')

  const sessionRevenue = recentSales.reduce((sum, sale) => sum + sale.totalAmount, 0)
  const lowOrOutCount = recentMedicines.filter(
    (m) => getStockStatus(m.quantityInStock, settings.lowStockThreshold).status !== 'in-stock',
  ).length

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    if (!trimmed) return
    if (searchMode === 'id') {
      navigate(`/medicines/${encodeURIComponent(trimmed)}`)
      return
    }
    navigate(`/medicines?mode=${searchMode}&q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${session?.fullName || session?.userName || 'Chemist'}`}
        description="Search inventory, add medicine batches, and dispense transactional sales."
        actions={
          <>
            <Link to="/medicines/new">
              <Button variant="outline" leftIcon={<PackagePlus className="h-4 w-4" />}>
                Add Medicine
              </Button>
            </Link>
            <Link to="/sales/new">
              <Button leftIcon={<ShoppingCart className="h-4 w-4" />}>
                New Sale{cartItemCount > 0 ? ` (${cartItemCount})` : ''}
              </Button>
            </Link>
          </>
        }
      />

      {/* Quick search strip */}
      <Card className="p-4 sm:p-5">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex shrink-0 rounded-lg bg-slate-100 p-1">
            {(
              [
                { value: 'brand', label: 'Brand' },
                { value: 'generic', label: 'Generic' },
                { value: 'id', label: 'ID' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSearchMode(option.value)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  searchMode === option.value
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                searchMode === 'brand'
                  ? 'Search medicines by brand name (e.g. Panadol)…'
                  : searchMode === 'generic'
                    ? 'Search medicines by generic name (e.g. Paracetamol)…'
                    : 'Enter exact MongoDB medicine ID…'
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
      </Card>

      {/* KPI cards reflecting real activity cached on this device */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tracked Medicines"
          value={formatNumber(recentMedicines.length)}
          hint="Added or inspected on this device"
          icon={<Pill className="h-5 w-5" />}
          tone="teal"
        />
        <StatCard
          label="Sales Recorded"
          value={formatNumber(recentSales.length)}
          hint="Recent receipts on this device"
          icon={<ReceiptText className="h-5 w-5" />}
          tone="slate"
        />
        <StatCard
          label="Tracked Sales Total"
          value={formatMoney(sessionRevenue, settings.currency)}
          hint="Sum of recent device receipts"
          icon={<TrendingUp className="h-5 w-5" />}
          tone="emerald"
        />
        <StatCard
          label="Low / Out of Stock"
          value={formatNumber(lowOrOutCount)}
          hint={`Threshold: ≤ ${settings.lowStockThreshold} units`}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone={lowOrOutCount > 0 ? 'amber' : 'slate'}
        />
      </div>

      {/* Recent tables */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader
            title="Recent Medicines"
            description="Items added or opened during this device session"
            action={
              <Link
                to="/medicines"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                Browse inventory <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {recentMedicines.length === 0 ? (
            <EmptyState
              icon={<Pill className="h-5 w-5" />}
              title="No medicines tracked yet"
              description="Add a new medicine batch or search existing records to keep them at your fingertips."
              action={
                <Link to="/medicines/new">
                  <Button size="sm" leftIcon={<PackagePlus className="h-4 w-4" />}>
                    Add Medicine
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentMedicines.slice(0, 6).map((med) => (
                <Link
                  key={med.id}
                  to={`/medicines/${encodeURIComponent(med.id)}`}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{med.brandName}</p>
                    <p className="truncate text-xs text-slate-500">
                      {med.genericName}
                      {med.strength ? ` · ${med.strength} mg` : ''}
                      {med.dosageForm ? ` · ${med.dosageForm}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StockBadge
                      quantity={med.quantityInStock}
                      lowStockThreshold={settings.lowStockThreshold}
                    />
                    <span className="tabular-nums text-xs text-slate-500">
                      {formatNumber(med.quantityInStock)} units
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <CardHeader
            title="Recent Sales"
            description="Receipts created or retrieved during this device session"
            action={
              <Link
                to="/sales"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                Lookup sale <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {recentSales.length === 0 ? (
            <EmptyState
              icon={<ReceiptText className="h-5 w-5" />}
              title="No sales recorded yet"
              description="Process a customer order in Point of Sale or look up an existing receipt by ID."
              action={
                <Link to="/sales/new">
                  <Button size="sm" leftIcon={<ShoppingCart className="h-4 w-4" />}>
                    Open Point of Sale
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentSales.slice(0, 6).map((sale) => (
                <Link
                  key={sale.id}
                  to={`/sales/${encodeURIComponent(sale.id)}`}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-semibold text-slate-900">
                      {sale.id}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDateTime(sale.dateTime)} · {sale.items.length}{' '}
                      {sale.items.length === 1 ? 'item' : 'items'} · @{sale.username}
                    </p>
                  </div>
                  <span className="tabular-nums shrink-0 text-sm font-semibold text-slate-900">
                    {formatMoney(sale.totalAmount, settings.currency)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Honest transparency notice about backend scope */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-slate-800">About these metrics:</strong> The Our
          Chemist backend supports targeted medicine search and individual sale/medicine lookups
          rather than global list or reporting endpoints. Summary figures above reflect real records
          added, dispensed, or viewed in this browser and are never estimated or mocked.
        </p>
      </div>
    </div>
  )
}
