import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Factory,
  Hash,
  Pill,
  RefreshCw,
  ShoppingCart,
} from 'lucide-react'
import { Card, CardHeader } from '../components/Card'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { PageHeader } from '../components/PageHeader'
import { LoadingState } from '../components/States'
import { ExpiryBadge, StockBadge } from '../components/StatusBadges'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import { useCopyToClipboard } from '../hooks/useCopyToClipboard'
import { medicineService } from '../services/medicineService'
import { parseApiError } from '../services/apiClient'
import type { MedicineDetails } from '../types/api'
import { formatDate, formatMoney, formatNumber, getExpiryStatus } from '../utils/format'

export function MedicineDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const { copy, copiedKey } = useCopyToClipboard()
  const { settings, addToCart, cart, recordMedicine } = useAppData()

  const [medicine, setMedicine] = useState<MedicineDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const loadMedicine = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setErrorMessage(null)
    try {
      const data = await medicineService.getById(id)
      setMedicine(data)
      recordMedicine({
        id: data.id,
        brandName: data.brandName,
        genericName: data.genericName,
        strength: data.strength,
        dosageForm: data.dosageForm,
        manufacturer: data.manufacturer,
        unitPrice: data.unitPrice,
        quantityInStock: data.quantityInStock,
        expiryDate: data.expiryDate,
        addedAt: new Date().toISOString(),
      })
    } catch (error) {
      setErrorMessage(parseApiError(error).message)
      setMedicine(null)
    } finally {
      setLoading(false)
    }
  }, [id, recordMedicine])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    medicineService
      .getById(id)
      .then((data) => {
        if (cancelled) return
        setMedicine(data)
        setErrorMessage(null)
        recordMedicine({
          id: data.id,
          brandName: data.brandName,
          genericName: data.genericName,
          strength: data.strength,
          dosageForm: data.dosageForm,
          manufacturer: data.manufacturer,
          unitPrice: data.unitPrice,
          quantityInStock: data.quantityInStock,
          expiryDate: data.expiryDate,
          addedAt: new Date().toISOString(),
        })
      })
      .catch((error) => {
        if (cancelled) return
        setErrorMessage(parseApiError(error).message)
        setMedicine(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, recordMedicine])

  if (loading) {
    return (
      <Card>
        <LoadingState label="Loading medicine record…" />
      </Card>
    )
  }

  if (errorMessage || !medicine) {
    return (
      <div className="space-y-4">
        <Link
          to="/medicines"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Inventory
        </Link>
        <Alert
          tone="error"
          title="Could not load medicine"
          action={
            <Button
              size="sm"
              variant="outline"
              onClick={() => void loadMedicine()}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Retry
            </Button>
          }
        >
          {errorMessage || 'Medicine record not found.'}
        </Alert>
      </div>
    )
  }

  const expiry = getExpiryStatus(medicine.expiryDate)
  const isExpired = expiry.status === 'expired'
  const inCart = cart.some((item) => item.medicineId === medicine.id)
  const stockValue = medicine.unitPrice * medicine.quantityInStock

  function handleAddToSale() {
    if (!medicine) return
    if (isExpired) {
      toast.error('Cannot sell expired medicine', 'The backend rejects expired stock in sales.')
      return
    }
    const outcome = addToCart(medicine, 1)
    if (outcome.added) {
      toast.success('Added to cart', `${medicine.brandName} added to Point of Sale.`)
      navigate('/sales/new')
    } else {
      toast.info('Not added', outcome.reason)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={
          <Link
            to="/medicines"
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Inventory
          </Link>
        }
        title={medicine.brandName}
        description={`${medicine.genericName} · ${medicine.dosageForm} · Strength ${formatNumber(medicine.strength)}`}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => void copy(medicine.id, 'Medicine ID')}
              leftIcon={
                copiedKey === medicine.id ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )
              }
            >
              {copiedKey === medicine.id ? 'Copied ID' : 'Copy ID'}
            </Button>
            <Button
              variant="outline"
              onClick={() => void loadMedicine()}
              leftIcon={<RefreshCw className="h-4 w-4" />}
            >
              Refresh
            </Button>
            <Button
              onClick={handleAddToSale}
              disabled={isExpired || medicine.quantityInStock <= 0 || inCart}
              leftIcon={<ShoppingCart className="h-4 w-4" />}
            >
              {inCart ? 'Already in Cart' : isExpired ? 'Expired' : 'Add to Sale'}
            </Button>
          </>
        }
      />

      {isExpired && (
        <Alert tone="error" title="Expired medicine batch">
          This batch expired on <strong>{formatDate(medicine.expiryDate)}</strong>. The backend
          transaction rules prohibit selling expired medicines.
        </Alert>
      )}

      {expiry.status === 'expiring-soon' && (
        <Alert tone="warning" title="Expiring soon">
          This batch expires on <strong>{formatDate(medicine.expiryDate)}</strong> ({expiry.label}).
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500">Unit Price</p>
          <p className="tabular-nums mt-2 text-2xl font-semibold text-slate-900">
            {formatMoney(medicine.unitPrice, settings.currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Integer price stored by API</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500">Quantity in Stock</p>
          <div className="mt-2 flex items-center gap-2.5">
            <span className="tabular-nums text-2xl font-semibold text-slate-900">
              {formatNumber(medicine.quantityInStock)}
            </span>
            <StockBadge
              quantity={medicine.quantityInStock}
              lowStockThreshold={settings.lowStockThreshold}
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">Units currently available</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500">Estimated Stock Value</p>
          <p className="tabular-nums mt-2 text-2xl font-semibold text-slate-900">
            {formatMoney(stockValue, settings.currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Unit price × stock count</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500">Expiry Status</p>
          <div className="mt-2.5">
            <ExpiryBadge expiryDate={medicine.expiryDate} />
          </div>
          <p className="mt-2 text-xs text-slate-500">{formatDate(medicine.expiryDate)}</p>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Batch & Formulation Details"
          description="Complete record returned from GET /api/drug/{id}"
        />
        <dl className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0">
          {[
            { icon: Hash, label: 'Medicine ID (MongoDB)', value: medicine.id, mono: true },
            { icon: Pill, label: 'Brand Name', value: medicine.brandName },
            { icon: Pill, label: 'Generic Name', value: medicine.genericName },
            { icon: Factory, label: 'Manufacturer', value: medicine.manufacturer },
            { icon: Hash, label: 'Strength', value: formatNumber(medicine.strength), tabular: true },
            { icon: Pill, label: 'Dosage Form', value: medicine.dosageForm },
            { icon: Hash, label: 'Batch Number', value: String(medicine.batchNumber), mono: true },
            {
              icon: Calendar,
              label: 'Manufacture Date',
              value: formatDate(medicine.manufactureDate),
            },
            { icon: Calendar, label: 'Expiry Date', value: formatDate(medicine.expiryDate) },
          ].map((row) => {
            const Icon = row.icon
            return (
              <div
                key={row.label}
                className="flex items-start gap-3 border-b border-slate-100 px-5 py-4 last:border-b-0 sm:odd:border-r"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-slate-500">{row.label}</dt>
                  <dd
                    className={`mt-0.5 break-all text-sm font-medium text-slate-900 ${
                      row.mono ? 'font-mono text-xs' : ''
                    } ${row.tabular ? 'tabular-nums' : ''}`}
                  >
                    {row.value}
                  </dd>
                </div>
              </div>
            )
          })}
        </dl>
      </Card>
    </div>
  )
}
