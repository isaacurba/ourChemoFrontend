import { apiClient } from './apiClient'
import type { CreateSaleRequest, SaleResponse } from '../types/api'

export const saleService = {
  /**
   * POST /api/sales
   * Runs inside a MongoDB transaction on the backend; rejects expired medicines,
   * duplicate medicineIds, missing records, or insufficient stock.
   */
  async createSale(payload: CreateSaleRequest): Promise<SaleResponse> {
    const { data } = await apiClient.post<SaleResponse>('/api/sales', payload)
    return data
  },

  /**
   * GET /api/sales/{id}
   * Retrieves a previously recorded sale by MongoDB ID.
   */
  async getById(id: string): Promise<SaleResponse> {
    const { data } = await apiClient.get<SaleResponse>(
      `/api/sales/${encodeURIComponent(id.trim())}`,
    )
    return data
  },
}
