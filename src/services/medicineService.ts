import { apiClient } from './apiClient'
import type {
  AddMedicineRequest,
  AddMedicineResponse,
  MedicineDetails,
  MedicineSearchItem,
} from '../types/api'

export const medicineService = {
  /**
   * POST /api/drug/add-drug
   * Returns 201 Created with AddMedicineResponse (no ApiResponse wrapper).
   */
  async addMedicine(payload: AddMedicineRequest): Promise<AddMedicineResponse> {
    const { data } = await apiClient.post<AddMedicineResponse>('/api/drug/add-drug', payload)
    return data
  },

  /**
   * GET /api/drug/search-brand-name?brandName=...
   * Case-insensitive partial match. Returns JSON array.
   */
  async searchByBrandName(brandName: string): Promise<MedicineSearchItem[]> {
    const { data } = await apiClient.get<MedicineSearchItem[]>('/api/drug/search-brand-name', {
      params: { brandName: brandName.trim() },
    })
    return Array.isArray(data) ? data : []
  },

  /**
   * GET /api/drug/drugs/search-drug?genericName=...
   * Note the backend's exact path includes /drug/drugs/search-drug.
   */
  async searchByGenericName(genericName: string): Promise<MedicineSearchItem[]> {
    const { data } = await apiClient.get<MedicineSearchItem[]>('/api/drug/drugs/search-drug', {
      params: { genericName: genericName.trim() },
    })
    return Array.isArray(data) ? data : []
  },

  /**
   * GET /api/drug/{id}
   * Retrieves full medicine details including batchNumber, manufactureDate, and expiryDate.
   */
  async getById(id: string): Promise<MedicineDetails> {
    const { data } = await apiClient.get<MedicineDetails>(
      `/api/drug/${encodeURIComponent(id.trim())}`,
    )
    return data
  },
}
