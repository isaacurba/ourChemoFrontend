import { apiClient } from './apiClient'
import type {
  ApiResponse,
  LoginChemistRequest,
  LoginChemistResponse,
  LogoutChemistRequest,
  LogoutChemistResponse,
  RegisterChemistRequest,
  RegisterChemistResponse,
} from '../types/api'

export const authService = {
  /**
   * POST /api/auth/register
   * Returns 201 Created wrapped in ApiResponse<RegisterChemistResponse>.
   */
  async register(payload: RegisterChemistRequest): Promise<RegisterChemistResponse> {
    const { data } = await apiClient.post<ApiResponse<RegisterChemistResponse>>(
      '/api/auth/register',
      payload,
    )
    return data.data
  },

  /**
   * POST /api/auth/login
   * Returns 200 OK wrapped in ApiResponse<LoginChemistResponse>.
   */
  async login(payload: LoginChemistRequest): Promise<LoginChemistResponse> {
    const { data } = await apiClient.post<ApiResponse<LoginChemistResponse>>(
      '/api/auth/login',
      payload,
    )
    return data.data
  },

  /**
   * POST /api/auth/logout
   * NOTE: Backend DTO LogoutChemistRequest expects camelCase `userName` (not `username`).
   */
  async logout(payload: LogoutChemistRequest): Promise<LogoutChemistResponse> {
    const { data } = await apiClient.post<ApiResponse<LogoutChemistResponse>>(
      '/api/auth/logout',
      payload,
    )
    return data.data
  },
}
