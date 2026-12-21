import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Server, ShieldAlert, Trash2, CheckCircle2 } from 'lucide-react'
import { Card, CardHeader } from '../components/Card'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { PageHeader } from '../components/PageHeader'
import { Input } from '../components/Input'
import { Badge } from '../components/Badge'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import { API_BASE_URL } from '../services/apiClient'
import type { CurrencyCode } from '../types/api'
import { CURRENCY_OPTIONS, formatDateTime } from '../utils/format'

export function SettingsPage() {
  const { session, logout } = useAuth()
  const { settings, updateSettings, clearActivityHistory, recentMedicines, recentSales } =
    useAppData()
  const toast = useToast()
  const navigate = useNavigate()

  const [currency, setCurrency] = useState<CurrencyCode>(settings.currency)
  const [threshold, setThreshold] = useState(String(settings.lowStockThreshold))
  const [loggingOut, setLoggingOut] = useState(false)

  function handleSavePreferences(e: React.FormEvent) {
    e.preventDefault()
    const parsedThreshold = Number(threshold)
    if (!Number.isInteger(parsedThreshold) || parsedThreshold < 0) {
      toast.error('Invalid threshold', 'Low-stock threshold must be a non-negative integer.')
      return
    }
    updateSettings({ currency, lowStockThreshold: parsedThreshold })
    toast.success('Preferences saved', 'Display settings have been updated for this device.')
  }

  function handleClearHistory() {
    clearActivityHistory()
    toast.success(
      'Local history cleared',
      'Cached medicine and sale shortcuts removed from this browser.',
    )
  }

  async function handleLogout() {
    setLoggingOut(true)
    const result = await logout()
    setLoggingOut(false)
    if (result.backendSynced) {
      toast.success('Signed out', 'Your session has been ended.')
    } else {
      toast.info('Signed out locally', result.warning)
    }
    navigate('/login', { replace: true })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Account & Settings"
        description="Review your chemist session, configure local display preferences, and inspect API status."
      />

      <Card>
        <CardHeader
          title="Chemist Account"
          description="Active session stored locally and mirrored to the backend loggedIn flag"
          action={<Badge tone="emerald">Signed in</Badge>}
        />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-500">Username</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">@{session?.userName}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Full Name</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {session?.fullName || 'Not provided by login endpoint'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Signed In At</p>
            <p className="mt-1 text-sm text-slate-700">{formatDateTime(session?.loggedInAt)}</p>
          </div>
          <div className="flex items-end sm:justify-end">
            <Button
              variant="outline"
              loading={loggingOut}
              onClick={() => void handleLogout()}
              leftIcon={<LogOut className="h-4 w-4 text-rose-600" />}
            >
              Sign out
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Display Preferences"
          description="Saved in this browser only — the backend stores unitPrice as an integer with no currency."
        />
        <form onSubmit={handleSavePreferences} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="currency-select" className="block text-sm font-medium text-slate-700">
                Display Currency Symbol
              </label>
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                {CURRENCY_OPTIONS.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Low-stock threshold"
              name="lowStockThreshold"
              type="number"
              min={0}
              step={1}
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              hint="Items at or below this count show an amber badge"
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" leftIcon={<CheckCircle2 className="h-4 w-4" />}>
              Save Preferences
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader
          title="API Connection & Security"
          description="Runtime configuration of the Spring Boot backend integration"
        />
        <div className="space-y-4 p-5">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
            <Server className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
            <div className="min-w-0">
              <p className="font-semibold text-slate-900">Active API Base URL</p>
              <p className="mt-0.5 break-all font-mono text-xs text-slate-600">
                {API_BASE_URL || '(Same-origin /api via Vite dev proxy → http://localhost:8080)'}
              </p>
            </div>
          </div>

          <Alert tone="warning" title="Prototype authentication notice">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Per the backend README, the Spring Boot API currently tracks login state using a{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5 text-xs">loggedIn</code> flag
                rather than issuing JWTs or session tokens. Do not expose this API publicly without
                adding proper token/session authentication and CORS controls.
              </p>
            </div>
          </Alert>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Local Device Cache"
          description="Clear cached recent medicine and sale shortcuts stored in localStorage"
        />
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            Currently caching <strong>{recentMedicines.length}</strong> medicines and{' '}
            <strong>{recentSales.length}</strong> sales. This does not delete any records in MongoDB.
          </p>
          <Button
            variant="outline"
            onClick={handleClearHistory}
            disabled={recentMedicines.length === 0 && recentSales.length === 0}
            leftIcon={<Trash2 className="h-4 w-4 text-rose-600" />}
          >
            Clear Cache
          </Button>
        </div>
      </Card>
    </div>
  )
}
