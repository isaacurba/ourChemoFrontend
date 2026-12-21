import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Eye, PackagePlus, Plus } from 'lucide-react'
import { Card, CardHeader } from '../components/Card'
import { Input } from '../components/Input'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { PageHeader } from '../components/PageHeader'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import { medicineService } from '../services/medicineService'
import { parseApiError } from '../services/apiClient'
import type { AddMedicineResponse } from '../types/api'
import { todayIsoDate } from '../utils/format'

const DOSAGE_SUGGESTIONS = [
  'Tablet',
  'Capsule',
  'Syrup',
  'Suspension',
  'Injection',
  'Cream',
  'Ointment',
  'Drops',
  'Inhaler',
  'Powder',
  'Sachet',
]

interface FormState {
  brandName: string
  genericName: string
  strength: string
  dosageForm: string
  manufacturer: string
  batchNumber: string
  manufactureDate: string
  expiryDate: string
  unitPrice: string
  quantityInStock: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

const INITIAL_FORM: FormState = {
  brandName: '',
  genericName: '',
  strength: '',
  dosageForm: 'Tablet',
  manufacturer: '',
  batchNumber: '',
  manufactureDate: todayIsoDate(),
  expiryDate: '',
  unitPrice: '',
  quantityInStock: '',
}

export function AddMedicinePage() {
  const { session } = useAuth()
  const { recordMedicine, settings } = useAppData()
  const toast = useToast()

  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState<AddMedicineResponse | null>(null)

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function validate(): boolean {
    const next: FormErrors = {}
    const today = todayIsoDate()

    if (!form.brandName.trim()) next.brandName = 'Brand name is required.'
    if (!form.genericName.trim()) next.genericName = 'Generic name is required.'
    if (!form.dosageForm.trim()) next.dosageForm = 'Dosage form is required.'
    if (!form.manufacturer.trim()) next.manufacturer = 'Manufacturer is required.'

    const strength = Number(form.strength)
    if (!form.strength.trim() || !Number.isInteger(strength) || strength <= 0) {
      next.strength = 'Strength must be a positive whole number.'
    }

    const batchNumber = Number(form.batchNumber)
    if (!form.batchNumber.trim() || !Number.isInteger(batchNumber) || batchNumber <= 0) {
      next.batchNumber = 'Batch number must be a positive whole number.'
    }

    const unitPrice = Number(form.unitPrice)
    if (form.unitPrice.trim() === '' || !Number.isInteger(unitPrice) || unitPrice < 0) {
      next.unitPrice = 'Unit price must be a non-negative whole number.'
    }

    const quantityInStock = Number(form.quantityInStock)
    if (
      form.quantityInStock.trim() === '' ||
      !Number.isInteger(quantityInStock) ||
      quantityInStock < 0
    ) {
      next.quantityInStock = 'Quantity in stock must be a non-negative whole number.'
    }

    if (!form.manufactureDate) {
      next.manufactureDate = 'Manufacture date is required.'
    }

    if (!form.expiryDate) {
      next.expiryDate = 'Expiry date is required.'
    } else {
      if (form.manufactureDate && form.expiryDate <= form.manufactureDate) {
        next.expiryDate = 'Expiry date must be after the manufacture date.'
      } else if (form.expiryDate < today) {
        next.expiryDate = 'Expiry date cannot be in the past.'
      }
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setApiError(null)
    if (!validate()) return
    if (!session?.userName) {
      setApiError('You must be signed in to add medicines.')
      return
    }

    setSubmitting(true)
    try {
      const response = await medicineService.addMedicine({
        userName: session.userName,
        brandName: form.brandName.trim(),
        genericName: form.genericName.trim(),
        strength: Number(form.strength),
        dosageForm: form.dosageForm.trim(),
        manufacturer: form.manufacturer.trim(),
        batchNumber: Number(form.batchNumber),
        manufactureDate: form.manufactureDate,
        expiryDate: form.expiryDate,
        unitPrice: Number(form.unitPrice),
        quantityInStock: Number(form.quantityInStock),
      })

      recordMedicine({
        id: response.id,
        brandName: response.brandName,
        genericName: response.genericName,
        strength: Number(form.strength),
        dosageForm: form.dosageForm.trim(),
        manufacturer: form.manufacturer.trim(),
        unitPrice: Number(form.unitPrice),
        quantityInStock: response.quantityInStock,
        expiryDate: form.expiryDate,
        addedAt: new Date().toISOString(),
      })

      setCreated(response)
      toast.success('Medicine added', `${response.brandName} saved to inventory.`)
    } catch (error) {
      setApiError(parseApiError(error).message)
    } finally {
      setSubmitting(false)
    }
  }

  function handleAddAnother() {
    setCreated(null)
    setApiError(null)
    setErrors({})
    setForm(INITIAL_FORM)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        breadcrumb={
          <Link
            to="/medicines"
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Inventory
          </Link>
        }
        title="Add Medicine"
        description="Register a new medicine batch in MongoDB via POST /api/drug/add-drug."
      />

      {created ? (
        <Card className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Medicine added to inventory</h2>
          <p className="mt-1.5 text-sm text-slate-500">
            <strong>{created.brandName}</strong> ({created.genericName}) with{' '}
            <strong className="tabular-nums">{created.quantityInStock}</strong> units in stock.
          </p>
          <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700">
            <span className="text-slate-400">ID:</span>
            {created.id}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to={`/medicines/${encodeURIComponent(created.id)}`}>
              <Button leftIcon={<Eye className="h-4 w-4" />}>View Medicine Details</Button>
            </Link>
            <Button
              variant="outline"
              onClick={handleAddAnother}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Add Another Medicine
            </Button>
          </div>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {apiError && (
            <Alert tone="error" title="Could not save medicine">
              {apiError}
            </Alert>
          )}

          <Card>
            <CardHeader
              title="Medicine Identity"
              description="Brand and generic naming used for pharmacy searches"
            />
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Input
                label="Brand name"
                name="brandName"
                placeholder="e.g. Panadol Extra"
                value={form.brandName}
                onChange={(e) => updateField('brandName', e.target.value)}
                error={errors.brandName}
                required
              />
              <Input
                label="Generic name"
                name="genericName"
                placeholder="e.g. Paracetamol"
                value={form.genericName}
                onChange={(e) => updateField('genericName', e.target.value)}
                error={errors.genericName}
                required
              />
              <div className="sm:col-span-2">
                <Input
                  label="Manufacturer"
                  name="manufacturer"
                  placeholder="e.g. GlaxoSmithKline"
                  value={form.manufacturer}
                  onChange={(e) => updateField('manufacturer', e.target.value)}
                  error={errors.manufacturer}
                  required
                />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Formulation & Batch"
              description="Strength, dosage form, and batch identifier"
            />
            <div className="grid gap-4 p-5 sm:grid-cols-3">
              <Input
                label="Strength"
                name="strength"
                type="number"
                min={1}
                step={1}
                placeholder="500"
                hint="Positive integer (e.g. mg)"
                value={form.strength}
                onChange={(e) => updateField('strength', e.target.value)}
                error={errors.strength}
                required
              />
              <div>
                <Input
                  label="Dosage form"
                  name="dosageForm"
                  list="dosage-form-options"
                  placeholder="Tablet"
                  value={form.dosageForm}
                  onChange={(e) => updateField('dosageForm', e.target.value)}
                  error={errors.dosageForm}
                  required
                />
                <datalist id="dosage-form-options">
                  {DOSAGE_SUGGESTIONS.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>
              <Input
                label="Batch number"
                name="batchNumber"
                type="number"
                min={1}
                step={1}
                placeholder="12345"
                hint="Positive integer"
                value={form.batchNumber}
                onChange={(e) => updateField('batchNumber', e.target.value)}
                error={errors.batchNumber}
                required
              />
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Dates, Pricing & Stock"
              description="Backend enforces integer values for price and quantity, and valid future expiry dates"
            />
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Input
                label="Manufacture date"
                name="manufactureDate"
                type="date"
                value={form.manufactureDate}
                onChange={(e) => updateField('manufactureDate', e.target.value)}
                error={errors.manufactureDate}
                required
              />
              <Input
                label="Expiry date"
                name="expiryDate"
                type="date"
                min={todayIsoDate()}
                value={form.expiryDate}
                onChange={(e) => updateField('expiryDate', e.target.value)}
                error={errors.expiryDate}
                required
              />
              <Input
                label={`Unit price (${settings.currency === 'NONE' ? 'integer' : settings.currency})`}
                name="unitPrice"
                type="number"
                min={0}
                step={1}
                placeholder="500"
                hint="Stored as a whole integer by the backend"
                value={form.unitPrice}
                onChange={(e) => updateField('unitPrice', e.target.value)}
                error={errors.unitPrice}
                required
              />
              <Input
                label="Quantity in stock"
                name="quantityInStock"
                type="number"
                min={0}
                step={1}
                placeholder="100"
                hint="Opening stock count"
                value={form.quantityInStock}
                onChange={(e) => updateField('quantityInStock', e.target.value)}
                error={errors.quantityInStock}
                required
              />
            </div>
          </Card>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Recording as <span className="font-semibold text-slate-700">@{session?.userName}</span>
            </p>
            <div className="flex items-center justify-end gap-3">
              <Link to="/medicines">
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button
                type="submit"
                loading={submitting}
                leftIcon={<PackagePlus className="h-4 w-4" />}
              >
                {submitting ? 'Saving…' : 'Save Medicine'}
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
