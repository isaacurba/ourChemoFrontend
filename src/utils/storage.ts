import type { AppSettings, AuthSession, CartItem, SaleResponse, SessionMedicineRecord } from '../types/api'

const KEYS = {
  auth: 'our_chemist_auth',
  knownNames: 'our_chemist_known_names',
  settings: 'our_chemist_settings',
  cart: 'our_chemist_cart',
  recentMedicines: 'our_chemist_recent_medicines',
  recentSales: 'our_chemist_recent_sales',
} as const

const MAX_RECENT_ITEMS = 30

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'NGN',
  lowStockThreshold: 10,
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export const storage = {
  getAuth(): AuthSession | null {
    return readJson<AuthSession | null>(KEYS.auth, null)
  },
  setAuth(session: AuthSession | null): void {
    if (!session) {
      localStorage.removeItem(KEYS.auth)
      return
    }
    writeJson(KEYS.auth, session)
  },

  getKnownFullName(userName: string): string | undefined {
    const map = readJson<Record<string, string>>(KEYS.knownNames, {})
    return map[userName.trim().toLowerCase()]
  },
  setKnownFullName(userName: string, fullName: string): void {
    const map = readJson<Record<string, string>>(KEYS.knownNames, {})
    map[userName.trim().toLowerCase()] = fullName.trim()
    writeJson(KEYS.knownNames, map)
  },

  getSettings(): AppSettings {
    const saved = readJson<Partial<AppSettings>>(KEYS.settings, {})
    return {
      currency: saved.currency ?? DEFAULT_SETTINGS.currency,
      lowStockThreshold:
        typeof saved.lowStockThreshold === 'number' && saved.lowStockThreshold >= 0
          ? saved.lowStockThreshold
          : DEFAULT_SETTINGS.lowStockThreshold,
    }
  },
  setSettings(settings: AppSettings): void {
    writeJson(KEYS.settings, settings)
  },

  getCart(): CartItem[] {
    return readJson<CartItem[]>(KEYS.cart, [])
  },
  setCart(items: CartItem[]): void {
    writeJson(KEYS.cart, items)
  },

  getRecentMedicines(): SessionMedicineRecord[] {
    return readJson<SessionMedicineRecord[]>(KEYS.recentMedicines, [])
  },
  setRecentMedicines(items: SessionMedicineRecord[]): void {
    writeJson(KEYS.recentMedicines, items.slice(0, MAX_RECENT_ITEMS))
  },

  getRecentSales(): SaleResponse[] {
    return readJson<SaleResponse[]>(KEYS.recentSales, [])
  },
  setRecentSales(items: SaleResponse[]): void {
    writeJson(KEYS.recentSales, items.slice(0, MAX_RECENT_ITEMS))
  },

  clearActivityHistory(): void {
    localStorage.removeItem(KEYS.recentMedicines)
    localStorage.removeItem(KEYS.recentSales)
  },
}
