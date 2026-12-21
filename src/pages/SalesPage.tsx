import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ReceiptText, Search, ShoppingCart } from 'lucide-react'
import { Card, CardHeader } from '../components/Card'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/States'
import { useAppData } from '../context/AppDataContext'
import { saleService } from '../services/saleService'
import { parseApiError } from '../services/apiClient'
import { formatDateTime, formatMoney } from '../utils/format'

export function SalesPage() {
  const { recentSales, recordSale, settings } = useAppData()
  const navigate = useNavigate()

  const [saleId, setSaleId] = useState('')
  const [lookingUp, setLookingUp] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = saleId.trim()
    if (!trimmed) {
      setErrorMessage('Enter a sale ID to retrieve its receipt.')
      return
    }
    setErrorMessage(null)
    setLookingUp(true)
    try {
      const sale = await saleService.getById(trimmed)
      recordSale(sale)
      navigate(`/sales/${encodeURIComponent(sale.id)}`)
    } catch (error) {
      setErrorMessage(parseApiError(error).message)
    } finally {
      setLookingUp(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Lookup"
        description="Retrieve any recorded sale by MongoDB ID via GET /api/sales/{id}."
        actions={
          <Link to="/sales/new">
            <Button leftIcon={<ShoppingCart className="h-4 w-4" />}>New Sale</Button>
          </Link>
        }
      />

      <Card className="p-4 sm:p-5">
        <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={saleId}
              onChange={(e) => setSaleId(e.target.value)}
              placeholder="Paste exact sale ID (MongoDB ObjectId)…"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <Button type="submit" loading={lookingUp}>
            Retrieve Receipt
          </Button>
        </form>
      </Card>

      {errorMessage && (
        <Alert tone="error" title="Sale lookup failed">
          {errorMessage}
        </Alert>
      )}

      <Card className="overflow-hidden">
        <CardHeader
          title={`Recent Sales on This Device (${recentSales.length})`}
          description="The backend does not provide a list-all-sales endpoint; this table caches receipts created or retrieved here."
        />
        {recentSales.length === 0 ? (
          <EmptyState
            icon={<ReceiptText className="h-5 w-5" />}
            title="No sales cached yet"
            description="Complete a sale in Point of Sale or look up an existing receipt ID above."
            action={
              <Link to="/sales/new">
                <Button size="sm" leftIcon={<ShoppingCart className="h-4 w-4" />}>
                  Go to Point of Sale
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Sale ID</th>
                  <th className="px-4 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Chemist</th>
                  <th className="px-4 py-3 text-right">Items</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-900">
                      {sale.id}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {formatDateTime(sale.dateTime)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">@{sale.username}</td>
                    <td className="tabular-nums px-4 py-3.5 text-right text-slate-700">
                      {sale.items.length}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-right font-semibold text-slate-900">
                      {formatMoney(sale.totalAmount, settings.currency)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/sales/${encodeURIComponent(sale.id)}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                      >
                        Receipt <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
