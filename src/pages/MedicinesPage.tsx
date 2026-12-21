import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Download,
  Eye,
  PackagePlus,
  Pill,
  Search,
  ShoppingCart,
} from 'lucide-react'
import { Card, CardHeader } from '../components/Card'
import { Button } from '../components/Button'
import { PageHeader } from '../components/PageHeader'
import { Alert } from '../components/Alert'
import { EmptyState, LoadingState } from '../components/States'
import { StockBadge } from '../components/StatusBadges'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import { medicineService } from '../services/medicineService'
import { parseApiError } from '../services/apiClient'
import type { MedicineSearchItem } from '../types/api'
import { downloadCsv, formatMoney, formatNumber } from '../utils/format'

type SearchMode = 'brand' | 'generic' | 'id'

export function MedicinesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { settings, addToCart, cart, recentMedicines } = useAppData()

  const initialMode = (searchParams.get('mode') as SearchMode | null) ?? 'brand'
  const initialQuery = searchParams.get('q') ?? ''

  const [mode, setMode] = useState<SearchMode>(
    initialMode === 'generic' || initialMode === 'id' ? initialMode : 'brand',
  )
  const [query, setQuery] = useState(initialQuery)
  const [results, setResults] = useState<MedicineSearchItem[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [lastSearchedTerm, setLastSearchedTerm] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    const paramMode = (searchParams.get('mode') as SearchMode | null) ?? 'brand'
    const paramQ = searchParams.get('q') ?? ''
    if (!paramQ.trim() || (paramMode !== 'brand' && paramMode !== 'generic')) {
      return
    }
    let cancelled = false
    const trimmed = paramQ.trim()
    const request =
      paramMode === 'brand'
        ? medicineService.searchByBrandName(trimmed)
        : medicineService.searchByGenericName(trimmed)

    request
      .then((data) => {
        if (cancelled) return
        setMode(paramMode)
        setQuery(paramQ)
        setResults(data)
        setHasSearched(true)
        setLastSearchedTerm(trimmed)
        setErrorMessage(null)
      })
      .catch((error) => {
        if (cancelled) return
        setMode(paramMode)
        setQuery(paramQ)
        setErrorMessage(parseApiError(error).message)
        setResults([])
        setHasSearched(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [searchParams])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) {
      setErrorMessage('Enter a search term before searching.')
      return
    }
    if (mode === 'id') {
      navigate(`/medicines/${encodeURIComponent(trimmed)}`)
      return
    }
    setLoading(true)
    setErrorMessage(null)
    if (searchParams.get('mode') === mode && searchParams.get('q') === trimmed) {
      medicineService[mode === 'brand' ? 'searchByBrandName' : 'searchByGenericName'](trimmed)
        .then((data) => {
          setResults(data)
          setHasSearched(true)
          setLastSearchedTerm(trimmed)
        })
        .catch((error) => {
          setErrorMessage(parseApiError(error).message)
          setResults([])
          setHasSearched(true)
        })
        .finally(() => setLoading(false))
      return
    }
    setSearchParams({ mode, q: trimmed })
  }

  function handleAddToCart(medicine: MedicineSearchItem) {
    const outcome = addToCart(medicine, 1)
    if (outcome.added) {
      toast.success('Added to cart', `${medicine.brandName} added to Point of Sale.`)
    } else {
      toast.info('Not added', outcome.reason)
    }
  }

  function handleExportCsv() {
    if (results.length === 0) return
    downloadCsv(
      `medicines-${lastSearchedTerm || 'search'}.csv`,
      [
        'ID',
        'Brand Name',
        'Generic Name',
        'Strength',
        'Dosage Form',
        'Manufacturer',
        'Unit Price',
        'Quantity In Stock',
      ],
      results.map((item) => [
        item.id,
        item.brandName,
        item.genericName,
        item.strength,
        item.dosageForm,
        item.manufacturer,
        item.unitPrice,
        item.quantityInStock,
      ]),
    )
    toast.success('Export complete', `Downloaded ${results.length} medicine records as CSV.`)
  }

  const cartIds = new Set(cart.map((item) => item.medicineId))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Inventory"
        description="Search pharmacy stock by brand name, generic name, or MongoDB ID."
        actions={
          <Link to="/medicines/new">
            <Button leftIcon={<PackagePlus className="h-4 w-4" />}>Add Medicine</Button>
          </Link>
        }
      />

      <Card className="p-4 sm:p-5">
        <form onSubmit={handleSubmit} className="space-y-3">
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
                  setErrorMessage(null)
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === option.value
                    ? 'border-teal-600 bg-teal-50 text-teal-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  mode === 'brand'
                    ? 'Case-insensitive partial brand match (e.g. Amoxil)…'
                    : mode === 'generic'
                      ? 'Case-insensitive partial generic match (e.g. Amoxicillin)…'
                      : 'Paste the exact MongoDB medicine ID…'
                }
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
            <Button type="submit" loading={loading}>
              {mode === 'id' ? 'Open Details' : 'Search'}
            </Button>
          </div>
        </form>
      </Card>

      {errorMessage && (
        <Alert tone="error" title="Search error">
          {errorMessage}
        </Alert>
      )}

      {/* Search Results */}
      {(loading || hasSearched) && (
        <Card className="overflow-hidden">
          <CardHeader
            title={
              hasSearched
                ? `Search results (${results.length})`
                : 'Searching inventory…'
            }
            description={
              hasSearched && lastSearchedTerm
                ? `Matching ${mode === 'brand' ? 'brand' : 'generic'} name containing "${lastSearchedTerm}"`
                : undefined
            }
            action={
              results.length > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleExportCsv}
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                >
                  Export CSV
                </Button>
              )
            }
          />

          {loading ? (
            <LoadingState label="Querying backend inventory…" />
          ) : results.length === 0 ? (
            <EmptyState
              icon={<Pill className="h-5 w-5" />}
              title="No matching medicines found"
              description="Try a shorter partial name, switch between Brand and Generic search, or add a new medicine."
              action={
                <Link to="/medicines/new">
                  <Button size="sm" leftIcon={<PackagePlus className="h-4 w-4" />}>
                    Add Medicine
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Medicine</th>
                    <th className="px-4 py-3">Form &amp; Strength</th>
                    <th className="px-4 py-3">Manufacturer</th>
                    <th className="px-4 py-3 text-right">Unit Price</th>
                    <th className="px-4 py-3 text-right">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((item) => {
                    const inCart = cartIds.has(item.id)
                    return (
                      <tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <Link
                            to={`/medicines/${encodeURIComponent(item.id)}`}
                            className="font-semibold text-slate-900 hover:text-teal-700"
                          >
                            {item.brandName}
                          </Link>
                          <p className="text-xs text-slate-500">{item.genericName}</p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {item.dosageForm}{' '}
                          <span className="tabular-nums text-xs text-slate-500">
                            · {formatNumber(item.strength)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{item.manufacturer}</td>
                        <td className="tabular-nums px-4 py-3.5 text-right font-medium text-slate-900">
                          {formatMoney(item.unitPrice, settings.currency)}
                        </td>
                        <td className="tabular-nums px-4 py-3.5 text-right text-slate-700">
                          {formatNumber(item.quantityInStock)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StockBadge
                            quantity={item.quantityInStock}
                            lowStockThreshold={settings.lowStockThreshold}
                          />
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            <Link to={`/medicines/${encodeURIComponent(item.id)}`}>
                              <Button
                                size="sm"
                                variant="outline"
                                leftIcon={<Eye className="h-3.5 w-3.5" />}
                              >
                                Details
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant={inCart ? 'ghost' : 'primary'}
                              disabled={item.quantityInStock <= 0 || inCart}
                              onClick={() => handleAddToCart(item)}
                              leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}
                            >
                              {inCart ? 'In cart' : 'Add'}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Recently added / inspected medicines on this device */}
      {!hasSearched && !loading && (
        <Card className="overflow-hidden">
          <CardHeader
            title="Recently Tracked on This Device"
            description="Quick access to medicines you recently added or opened"
          />
          {recentMedicines.length === 0 ? (
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="Search inventory to get started"
              description="The backend exposes brand-name search, generic-name search, and direct ID lookup. Enter a query above to inspect matching medicines."
              action={
                <Link to="/medicines/new">
                  <Button size="sm" leftIcon={<PackagePlus className="h-4 w-4" />}>
                    Add First Medicine
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Medicine</th>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3 text-right">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentMedicines.map((med) => (
                    <tr key={med.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{med.brandName}</p>
                        <p className="text-xs text-slate-500">{med.genericName}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">{med.id}</td>
                      <td className="tabular-nums px-4 py-3.5 text-right text-slate-700">
                        {formatNumber(med.quantityInStock)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StockBadge
                          quantity={med.quantityInStock}
                          lowStockThreshold={settings.lowStockThreshold}
                        />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link to={`/medicines/${encodeURIComponent(med.id)}`}>
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                          >
                            View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
