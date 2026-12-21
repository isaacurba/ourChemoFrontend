import axios, { AxiosError } from 'axios'
import type { ApiErrorInfo } from '../types/api'

const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '')

export const API_BASE_URL = configuredBaseUrl

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/plain, */*',
  },
})

/**
 * Extracts a clean, user-friendly error message from backend responses.
 * The Spring Boot GlobalExceptionHandler returns plain-text error messages
 * for 400, 401, 404, and 409 responses.
 */
export function parseApiError(error: unknown): ApiErrorInfo {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<unknown>
    if (!axiosError.response) {
      return {
        message:
          'Unable to reach the pharmacy backend server. Make sure the Spring Boot API is running and accessible.',
        isNetworkError: true,
      }
    }

    const { status, data } = axiosError.response
    let message = ''

    if (typeof data === 'string' && data.trim()) {
      message = data.trim()
    } else if (data && typeof data === 'object') {
      const record = data as Record<string, unknown>
      if (typeof record.message === 'string' && record.message.trim()) {
        message = record.message.trim()
      } else if (typeof record.error === 'string' && record.error.trim()) {
        message = record.error.trim()
      }
    }

    if (!message) {
      switch (status) {
        case 400:
          message = 'The request data is invalid or incomplete.'
          break
        case 401:
          message = 'Authentication required or invalid credentials.'
          break
        case 404:
          message = 'The requested record could not be found.'
          break
        case 409:
          message = 'The request could not be completed due to a conflict with current data.'
          break
        case 500:
          message = 'A server error occurred while processing your request.'
          break
        case 502:
        case 503:
        case 504:
          message =
            'Unable to reach the pharmacy backend server. Make sure the Spring Boot API is running on port 8080.'
          break
        default:
          message = `Request failed with status ${status}.`
      }
    }

    return {
      message,
      status,
      isNetworkError: false,
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return { message: error.message.trim(), isNetworkError: false }
  }

  return { message: 'An unexpected error occurred.', isNetworkError: false }
}
