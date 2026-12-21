import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  CheckCircle2,
  Pill,
} from 'lucide-react'
import { Card, CardHeader } from '../components/Card'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { PageHeader } from '../components/PageHeader'
import { EmptyState, LoadingState } from '../components/States'
import { ExpiryBadge, StockBadge } from '../components/StatusBadges'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import { medicineService } from '../services/medicineService'
import { saleService } from '../services/saleService'
import { parseApiError } from '../services/apiClient'
import type { MedicineSearchItem } from '../types/api'
import { formatMoney, formatNumber, getExpiryStatus } from '../utils/format'

type SearchMode = 'brand' | 'generic' | 'id'

export function PosPage() {
  const { session } = useAuth()
  const {
    cart,
    cartTotal,
    cartItemCount,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    recordSale,
    updateMedicineStockAfterSale,
    settings,
  } = useAppData()
  const toast = useToast()
  const navigate = useNavigate()

  const [mode, setMode] = useState<SearchMode>('brand')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<MedicineSearchItem[]>([])
  const [searching, setSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [addingId, setAddingId] = useState<string | null>(null)

  const [submittingSale, setSubmittingSale] = useState(false)
  const [saleError, setSaleError] = useState<string | null>(null)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) {
      setSearchError('Enter a medicine name or ID to search.')
      return
    }
    setSearchError(null)
    setSearching(true)
    try {
      if (mode === 'id') {
        const med = await medicineService.getById(trimmed)
        setResults([med])
      } else if (mode === 'brand') {
        setResults(await medicineService.searchByBrandName(trimmed))
      } else {
        setResults(await medicineService.searchByGenericName(trimmed))
      }
      setHasSearched(true)
    } catch (error) {
      setSearchError(parseApiError(error).message)
      setResults([])
      setHasSearched(true)
    } finally {
      setSearching(false)
    }
  }

  async function handleAddResult(item: MedicineSearchItem) {
    setAddingId(item.id)
    try {
      // Fetch full details to verify expiryDate before adding to cart, preventing surprises at checkout.
      const details = await medicineService.getById(item.id)
      const expiry = getExpiryStatus(details.expiryDate)
      if (expiry.status === 'expired') {
        toast.error(
          'Expired medicine blocked',
          `${details.brandName} expired on ${details.expiryDate} and cannot be sold.`,
        )
        return
      }
      const outcome = addToCart(details, 1)
      if (outcome.added) {
        toast.success('Added to cart', `${details.brandName} ready to dispense.`)
      } else {
        toast.info('Not added', outcome.reason)
      }
    } catch (error) {
      toast.error('Failed to add item', parseApiError(error).message)
    } finally {
      setAddingId(null)
    }
  }

  async function handleCompleteSale() {
    setSaleError(null)
    if (!session?.userName) {
      setSaleError('You must be signed in to complete a sale.')
      return
    }
    if (cart.length === 0) {
      setSaleError('Add at least one medicine to the cart first.')
      return
    }

    setSubmittingSale(true)
    try {
      const sale = await saleService.createSale({
        userName: session.userName,
        items: cart.map((item) => ({
          medicineId: item.medicineId,
          quantity: item.quantity,
        })),
      })
      recordSale(sale)
      updateMedicineStockAfterSale(sale)
      clearCart()
      toast.success(
        'Sale completed',
        `Receipt ${sale.id} recorded (${formatMoney(sale.totalAmount, settings.currency)}).`,
      )
      navigate(`/sales/${encodeURIComponent(sale.id)}`)
    } catch (error) {
      setSaleError(parseApiError(error).message)
    } finally {
      setSubmittingSale(false)
    }
  }

  const cartIds = new Set(cart.map((item) => item.medicineId))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Point of Sale"
        description="Select medicines, set quantities, and complete a transactional sale with automatic stock deduction."
      />

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Medicine Picker */}
        <div className="space-y-4 lg:col-span-7">
          <Card className="p-4 sm:p-5">
            <form onSubmit={handleSearch} className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { value: 'brand', label: 'Brand Name' },
                    { value: 'generic', label: 'Generic Name' },
                    { value: 'id', label: 'Medicine ID' },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setMode(option.value)
                      setSearchError(null)
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      mode === option.value
                        ? 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      mode === 'brand'
                        ? 'Search brand name to add…'
                        : mode === 'generic'
                          ? 'Search generic name to add…'
                          : 'Enter exact medicine ID…'
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                </div>
                <Button type="submit" loading={searching}>
                  Find
                </Button>
              </div>
            </form>
          </Card>

          {searchError && (
            <Alert tone="error" title="Lookup error">
              {searchError}
            </Alert>
          )}

          <Card className="overflow-hidden">
            <CardHeader
              title={hasSearched ? `Available Matches (${results.length})` : 'Find Medicines'}
              description="Each medicine may appear once per sale (enforced by the backend)"
            />

            {searching ? (
              <LoadingState label="Searching inventory…" />
            ) : !hasSearched ? (
              <EmptyState
                icon={<Search className="h-5 w-5" />}
                title="Search for a medicine"
                description="Search by brand name, generic name, or exact ID to check stock and expiry before adding to the cart."
              />
            ) : results.length === 0 ? (
              <EmptyState
                icon={<Pill className="h-5 w-5" />}
                title="No matching medicines"
                description="Try another search term or verify the medicine exists in inventory."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {results.map((item) => {
                  const inCart = cartIds.has(item.id)
                  const outOfStock = item.quantityInStock <= 0
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-900">{item.brandName}</p>
                          <StockBadge
                            quantity={item.quantityInStock}
                            lowStockThreshold={settings.lowStockThreshold}
                          />
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.genericName} · {item.dosageForm} · {formatNumber(item.strength)} ·{' '}
                          {item.manufacturer}
                        </p>
                        <p className="tabular-nums mt-1 text-xs font-medium text-slate-700">
                          {formatMoney(item.unitPrice, settings.currency)} / unit ·{' '}
                          {formatNumber(item.quantityInStock)} available
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant={inCart ? 'ghost' : 'primary'}
                        loading={addingId === item.id}
                        disabled={outOfStock || inCart}
                        onClick={() => void handleAddResult(item)}
                        leftIcon={<Plus className="h-3.5 w-3.5" />}
                      >
                        {inCart ? 'In cart' : outOfStock ? 'Out of stock' : 'Add'}
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Dispensing Cart */}
        <div className="lg:col-span-5 lg:sticky lg:top-22">
          <Card className="overflow-hidden">
            <CardHeader
              title={`Sale Cart (${cartItemCount} ${cartItemCount === 1 ? 'unit' : 'units'})`}
              description={`Dispensing chemist: @${session?.userName ?? '—'}`}
              action={
                cart.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    Clear all
                  </button>
                )
              }
            />

            {saleError && (
              <div className="px-5 pt-4">
                <Alert tone="error" title="Sale rejected">
                  {saleError}
                </Alert>
              </div>
            )}

            {cart.length === 0 ? (
              <EmptyState
                icon={<ShoppingCart className="h-5 w-5" />}
                title="Cart is empty"
                description="Add medicines from the left panel to prepare a dispensing transaction."
              />
            ) : (
              <>
                <div className="divide-y divide-slate-100">
                  {cart.map((item) => {
                    const lineTotal = item.unitPrice * item.quantity
                    return (
                      <div key={item.medicineId} className="space-y-3 px-5 py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {item.brandName}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {item.genericName} ·{' '}
                              {formatMoney(item.unitPrice, settings.currency)} each
                            </p>
                            {item.expiryDate && (
                              <div className="mt-1.5">
                                <ExpiryBadge expiryDate={item.expiryDate} />
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.medicineId)}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Remove ${item.brandName}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.medicineId, item.quantity - 1)
                              }
                              disabled={item.quantity <= 1}
                              className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <input
                              type="number"
                              min={1}
                              max={item.quantityInStock}
                              value={item.quantity}
                              onChange={(e) => {
                                const parsed = Number(e.target.value)
                                if (Number.isInteger(parsed) && parsed >= 1) {
                                  updateCartQuantity(item.medicineId, parsed)
                                }
                              }}
                              aria-label={`Quantity for ${item.brandName}`}
                              className="tabular-nums h-8 w-14 border-x border-slate-200 text-center text-sm font-semibold text-slate-900 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.medicineId, item.quantity + 1)
                              }
                              disabled={item.quantity >= item.quantityInStock}
                              className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="text-right">
                            <p className="tabular-nums text-sm font-semibold text-slate-900">
                              {formatMoney(lineTotal, settings.currency)}
                            </p>
                            <p className="tabular-nums text-[11px] text-slate-400">
                              Max {formatNumber(item.quantityInStock)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="space-y-4 border-t border-slate-100 bg-slate-50/70 p-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Distinct items</span>
                    <span className="tabular-nums font-medium text-slate-900">{cart.length}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                    <span className="text-sm font-semibold text-slate-900">Estimated Total</span>
                    <span className="tabular-nums text-xl font-bold text-slate-900">
                      {formatMoney(cartTotal, settings.currency)}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Final prices and totals are calculated authoritatively on the server inside a
                    MongoDB transaction.
                  </p>
                  <Button
                    size="lg"
                    loading={submittingSale}
                    onClick={() => void handleCompleteSale()}
                    leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    className="w-full"
                  >
                    {submittingSale ? 'Recording Sale…' : 'Complete Sale'}
                  </Button>
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
