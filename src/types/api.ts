export interface ApiResponse<T> {
  data: T
  successful: boolean
}

export interface RegisterChemistRequest {
  userName: string
  password: string
  fullName: string
}

export interface RegisterChemistResponse {
  userName: string
  fullName: string
}

export interface LoginChemistRequest {
  userName: string
  password: string
}

export interface LoginChemistResponse {
  userName: string
  loggedIn: boolean
}

export interface LogoutChemistRequest {
  userName: string
}

export interface LogoutChemistResponse {
  loggedIn: boolean
}

export interface AuthSession {
  userName: string
  fullName?: string
  loggedIn: boolean
  loggedInAt: string
}

export interface AddMedicineRequest {
  userName: string
  genericName: string
  brandName: string
  strength: number
  dosageForm: string
  manufacturer: string
  batchNumber: number
  manufactureDate: string // yyyy-MM-dd
  expiryDate: string // yyyy-MM-dd
  unitPrice: number
  quantityInStock: number
}

export interface AddMedicineResponse {
  id: string
  brandName: string
  genericName: string
  quantityInStock: number
}

export interface MedicineSearchItem {
  id: string
  brandName: string
  genericName: string
  strength: number
  dosageForm: string
  manufacturer: string
  unitPrice: number
  quantityInStock: number
}

export interface MedicineDetails extends MedicineSearchItem {
  batchNumber: number
  manufactureDate: string // yyyy-MM-dd
  expiryDate: string // yyyy-MM-dd
}

export interface SaleItemRequest {
  medicineId: string
  quantity: number
}

export interface CreateSaleRequest {
  userName: string
  items: SaleItemRequest[]
}

export interface SaleItemResponse {
  medicineId: string
  brandName: string
  genericName: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

export interface SaleResponse {
  id: string
  username: string
  items: SaleItemResponse[]
  dateTime: string
  totalAmount: number
}

export interface CartItem {
  medicineId: string
  brandName: string
  genericName: string
  strength: number
  dosageForm: string
  unitPrice: number
  quantityInStock: number
  expiryDate?: string
  quantity: number
}

export type CurrencyCode = 'NGN' | 'USD' | 'EUR' | 'GBP' | 'NONE'

export interface AppSettings {
  currency: CurrencyCode
  lowStockThreshold: number
}

export interface SessionMedicineRecord {
  id: string
  brandName: string
  genericName: string
  strength?: number
  dosageForm?: string
  manufacturer?: string
  unitPrice?: number
  quantityInStock: number
  expiryDate?: string
  addedAt: string
}

export interface ApiErrorInfo {
  message: string
  status?: number
  isNetworkError: boolean
}
