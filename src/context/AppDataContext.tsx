import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type {
  AppSettings,
  CartItem,
  MedicineDetails,
  MedicineSearchItem,
  SaleResponse,
  SessionMedicineRecord,
} from '../types/api'
import { storage } from '../utils/storage'

interface AppDataContextValue {
  settings: AppSettings
  updateSettings: (next: AppSettings) => void

  cart: CartItem[]
  cartItemCount: number
  cartTotal: number
  addToCart: (medicine: MedicineSearchItem | MedicineDetails, quantity?: number) => {
    added: boolean
    reason?: string
  }
  updateCartQuantity: (medicineId: string, quantity: number) => void
  removeFromCart: (medicineId: string) => void
  clearCart: () => void

  recentMedicines: SessionMedicineRecord[]
  recordMedicine: (medicine: SessionMedicineRecord) => void
  updateMedicineStockAfterSale: (sale: SaleResponse) => void

  recentSales: SaleResponse[]
  recordSale: (sale: SaleResponse) => void

  clearActivityHistory: () => void
}

const AppDataContext = createContext<AppDataContextValue | null>(null)

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => storage.getSettings())
  const [cart, setCart] = useState<CartItem[]>(() => storage.getCart())
  const [recentMedicines, setRecentMedicines] = useState<SessionMedicineRecord[]>(() =>
    storage.getRecentMedicines(),
  )
  const [recentSales, setRecentSales] = useState<SaleResponse[]>(() => storage.getRecentSales())

  const updateSettings = useCallback((next: AppSettings) => {
    storage.setSettings(next)
    setSettings(next)
  }, [])

  const persistCart = useCallback((next: CartItem[]) => {
    storage.setCart(next)
    setCart(next)
  }, [])

  const addToCart = useCallback(
    (
      medicine: MedicineSearchItem | MedicineDetails,
      quantity = 1,
    ): { added: boolean; reason?: string } => {
      if (medicine.quantityInStock <= 0) {
        return { added: false, reason: `${medicine.brandName} is out of stock.` }
      }
      const existing = cart.find((item) => item.medicineId === medicine.id)
      if (existing) {
        return {
          added: false,
          reason: `${medicine.brandName} is already in the cart. Adjust quantity in POS.`,
        }
      }
      const expiryDate = 'expiryDate' in medicine ? medicine.expiryDate : undefined
      const safeQty = Math.min(Math.max(1, quantity), medicine.quantityInStock)
      const next: CartItem[] = [
        ...cart,
        {
          medicineId: medicine.id,
          brandName: medicine.brandName,
          genericName: medicine.genericName,
          strength: medicine.strength,
          dosageForm: medicine.dosageForm,
          unitPrice: medicine.unitPrice,
          quantityInStock: medicine.quantityInStock,
          expiryDate,
          quantity: safeQty,
        },
      ]
      persistCart(next)
      return { added: true }
    },
    [cart, persistCart],
  )

  const updateCartQuantity = useCallback(
    (medicineId: string, quantity: number) => {
      setCart((prev) => {
        const next = prev.map((item) => {
          if (item.medicineId !== medicineId) return item
          const clamped = Math.max(1, Math.min(quantity, item.quantityInStock))
          return { ...item, quantity: clamped }
        })
        storage.setCart(next)
        return next
      })
    },
    [],
  )

  const removeFromCart = useCallback((medicineId: string) => {
    setCart((prev) => {
      const next = prev.filter((item) => item.medicineId !== medicineId)
      storage.setCart(next)
      return next
    })
  }, [])

  const clearCart = useCallback(() => {
    persistCart([])
  }, [persistCart])

  const recordMedicine = useCallback((medicine: SessionMedicineRecord) => {
    setRecentMedicines((prev) => {
      const filtered = prev.filter((item) => item.id !== medicine.id)
      const next = [medicine, ...filtered].slice(0, 30)
      storage.setRecentMedicines(next)
      return next
    })
  }, [])

  const updateMedicineStockAfterSale = useCallback((sale: SaleResponse) => {
    const soldQtyMap = new Map(sale.items.map((item) => [item.medicineId, item.quantity]))
    setRecentMedicines((prev) => {
      const next = prev.map((med) => {
        const sold = soldQtyMap.get(med.id)
        if (!sold) return med
        return { ...med, quantityInStock: Math.max(0, med.quantityInStock - sold) }
      })
      storage.setRecentMedicines(next)
      return next
    })
  }, [])

  const recordSale = useCallback((sale: SaleResponse) => {
    setRecentSales((prev) => {
      const filtered = prev.filter((item) => item.id !== sale.id)
      const next = [sale, ...filtered].slice(0, 30)
      storage.setRecentSales(next)
      return next
    })
  }, [])

  const clearActivityHistory = useCallback(() => {
    storage.clearActivityHistory()
    setRecentMedicines([])
    setRecentSales([])
  }, [])

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  )
  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart],
  )

  const value = useMemo<AppDataContextValue>(
    () => ({
      settings,
      updateSettings,
      cart,
      cartItemCount,
      cartTotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      recentMedicines,
      recordMedicine,
      updateMedicineStockAfterSale,
      recentSales,
      recordSale,
      clearActivityHistory,
    }),
    [
      settings,
      updateSettings,
      cart,
      cartItemCount,
      cartTotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      recentMedicines,
      recordMedicine,
      updateMedicineStockAfterSale,
      recentSales,
      recordSale,
      clearActivityHistory,
    ],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext)
  if (!ctx) {
    throw new Error('useAppData must be used within an AppDataProvider')
  }
  return ctx
}
