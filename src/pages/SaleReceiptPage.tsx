import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Copy, Printer, RefreshCw, ShoppingCart } from 'lucide-react'
import { Card } from '../components/Card'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { BrandLogo } from '../components/BrandLogo'
import { LoadingState } from '../components/States'
import { useAppData } from '../context/AppDataContext'
import { useCopyToClipboard } from '../hooks/useCopyToClipboard'
import { saleService } from '../services/saleService'
import { parseApiError } from '../services/apiClient'
import type { SaleResponse } from '../types/api'
import { formatDateTime, formatMoney, formatNumber } from '../utils/format'

export function SaleReceiptPage() {
  const { id } = useParams<{ id: string }>()
  const { settings, recordSale } = useAppData()
  const { copy, copiedKey } = useCopyToClipboard()

  const [sale, setSale] = useState<SaleResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const loadSale = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setErrorMessage(null)
    try {
      const data = await saleService.getById(id)
      setSale(data)
      recordSale(data)
    } catch (error) {
      setErrorMessage(parseApiError(error).message)
      setSale(null)
    } finally {
      setLoading(false)
    }
  }, [id, recordSale])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    saleService
      .getById(id)
      .then((data) => {
        if (cancelled) return
        setSale(data)
        setErrorMessage(null)
        recordSale(data)
      })
      .catch((error) => {
        if (cancelled) return
        setErrorMessage(parseApiError(error).message)
        setSale(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, recordSale])

  if (loading) {
    return (
      <Card>
        <LoadingState label="Loading sale receipt…" />
      </Card>
    )
  }

  if (errorMessage || !sale) {
    return (
      <div className="space-y-4">
        <Link
          to="/sales"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Sales Lookup
        </Link>
        <Alert
          tone="error"
          title="Receipt not found"
          action={
            <Button
              size="sm"
              variant="outline"
              onClick={() => void loadSale()}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Retry
            </Button>
          }
        >
          {errorMessage || 'Could not retrieve the requested sale.'}
        </Alert>
      </div>
    )
  }

  const totalUnits = sale.items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/sales"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Sales Lookup
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void copy(sale.id, 'Sale ID')}
            leftIcon={
              copiedKey === sale.id ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )
            }
          >
            {copiedKey === sale.id ? 'Copied' : 'Copy ID'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            leftIcon={<Printer className="h-3.5 w-3.5" />}
          >
            Print Receipt
          </Button>
          <Link to="/sales/new">
            <Button size="sm" leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}>
              New Sale
            </Button>
          </Link>
        </div>
      </div>

      <Card className="overflow-hidden print-reset">
        <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-6 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <BrandLogo />
            <div className="sm:text-right">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Sales Receipt
              </p>
              <p className="mt-1 font-mono text-xs text-slate-700">{sale.id}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-t border-slate-200/80 pt-5 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Date &amp; Time</p>
              <p className="mt-0.5 font-medium text-slate-900">{formatDateTime(sale.dateTime)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Dispensed By</p>
              <p className="mt-0.5 font-medium text-slate-900">@{sale.username}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-medium text-slate-500">Total Units</p>
              <p className="tabular-nums mt-0.5 font-medium text-slate-900">
                {formatNumber(totalUnits)}
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto px-6 py-5 sm:px-8">
          <table className="w-full min-w-[500px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <th className="pb-3">Medicine</th>
                <th className="pb-3 text-right">Qty</th>
                <th className="pb-3 text-right">Unit Price</th>
                <th className="pb-3 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sale.items.map((item) => (
                <tr key={item.medicineId}>
                  <td className="py-3.5 pr-4">
                    <Link
                      to={`/medicines/${encodeURIComponent(item.medicineId)}`}
                      className="font-semibold text-slate-900 hover:text-teal-700"
                    >
                      {item.brandName}
                    </Link>
                    <p className="text-xs text-slate-500">{item.genericName}</p>
                  </td>
                  <td className="tabular-nums py-3.5 text-right text-slate-700">
                    {formatNumber(item.quantity)}
                  </td>
                  <td className="tabular-nums py-3.5 text-right text-slate-700">
                    {formatMoney(item.unitPrice, settings.currency)}
                  </td>
                  <td className="tabular-nums py-3.5 text-right font-semibold text-slate-900">
                    {formatMoney(item.lineTotal, settings.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-5 flex items-center justify-between border-t-2 border-slate-900 pt-4">
            <span className="text-sm font-semibold text-slate-700 uppercase">Total Amount</span>
            <span className="tabular-nums text-2xl font-bold text-slate-900">
              {formatMoney(sale.totalAmount, settings.currency)}
            </span>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Prices and totals are snapshotted at the time of sale. Thank you for using Our Chemist.
          </p>
        </div>
      </Card>
    </div>
  )
}
