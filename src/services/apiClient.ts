import axios, { AxiosError } from 'axios'
import type { ApiErrorInfo } from '../types/api'

const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '')

if (import.meta.env.PROD && !configuredBaseUrl) {
  throw new Error('VITE_API_BASE_URL must be set to the backend origin in production.')
}

export const API_BASE_URL = configuredBaseUrl

const NETWORK_ERROR_MESSAGE =
  'Unable to connect to the server. Please check your connection or try again later.'
const SERVER_ERROR_MESSAGE = 'Something went wrong on our end. Please try again in a moment.'
const GENERIC_ERROR_MESSAGE = 'An unexpected error occurred. Please try again.'

const STATUS_FALLBACK_MESSAGES: Record<number, string> = {
  400: 'Please check the information you entered and try again.',
  401: 'Your username or password is incorrect, or your session has expired. Please sign in again.',
  403: "You don't have permission to perform this action.",
  404: "We couldn't find what you were looking for. Please check the details and try again.",
  409: "This action couldn't be completed because it conflicts with existing records.",
  422: 'Please review your entries and try again.',
  429: 'Too many requests right now. Please wait a moment and try again.',
}

const TECHNICAL_PATTERNS: RegExp[] = [
  /localhost/i,
  /\b127\.0\.0\.1\b/,
  /\b0\.0\.0\.0\b/,
  /https?:\/\//i,
  /:\d{2,5}\b/,
  /<!doctype|<html|<body|<head|<pre\b/i,
  /\n\s*at\s+/,
  /\b(exception|stacktrace|traceback|throwable|nullpointer|sqlexception|mongo\w*exception)\b/i,
  /\b(java|javax|jakarta|org\.springframework|com\.mongodb|node_modules)\./i,
  /\b(econnrefused|econnreset|etimedout|enotfound|econn\w+|err_network|econnaborted)\b/i,
  /\b(network error|socket hang up|bad gateway|proxy|upstream|gateway timeout|fetch failed)\b/i,
  /\b(spring boot|mongodb|rest api|axioserror|typeerror|syntaxerror|referenceerror)\b/i,
]

const MAX_DISPLAY_MESSAGE_LENGTH = 200

/**
 * Normalized, UI-safe error thrown by the global Axios response interceptor.
 * Raw technical details are strictly logged to console.error().
 */
export class AppApiError extends Error {
  readonly info: ApiErrorInfo

  constructor(info: ApiErrorInfo) {
    super(info.message)
    this.name = 'AppApiError'
    this.info = info
  }
}

function getStatusFallback(status?: number): string {
  if (!status) return NETWORK_ERROR_MESSAGE
  if (status === 502 || status === 503 || status === 504) return NETWORK_ERROR_MESSAGE
  if (status >= 500) return SERVER_ERROR_MESSAGE
  return STATUS_FALLBACK_MESSAGES[status] ?? 'Unable to complete your request. Please try again.'
}

function isSafeDisplayMessage(candidate: string): boolean {
  const trimmed = candidate.trim()
  if (!trimmed || trimmed.length > MAX_DISPLAY_MESSAGE_LENGTH) return false
  if (trimmed.includes('\n')) return false
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    return false
  }
  return !TECHNICAL_PATTERNS.some((pattern) => pattern.test(trimmed))
}

function extractRawMessage(data: unknown): string {
  if (typeof data === 'string') return data.trim()
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    if (typeof record.message === 'string') return record.message.trim()
    if (typeof record.error === 'string') return record.error.trim()
  }
  return ''
}

function buildSafeErrorInfo(error: AxiosError<unknown>): ApiErrorInfo {
  const status = error.response?.status
  const isNetworkFailure =
    !error.response ||
    error.code === 'ERR_NETWORK' ||
    error.code === 'ECONNABORTED' ||
    error.code === 'ETIMEDOUT' ||
    status === 502 ||
    status === 503 ||
    status === 504

  if (isNetworkFailure) {
    return {
      message: NETWORK_ERROR_MESSAGE,
      status,
      isNetworkError: true,
    }
  }

  // Never expose backend error details for 5xx responses.
  if (status !== undefined && status >= 500) {
    return {
      message: SERVER_ERROR_MESSAGE,
      status,
      isNetworkError: false,
    }
  }

  const rawMessage = extractRawMessage(error.response?.data)
  const message = isSafeDisplayMessage(rawMessage) ? rawMessage : getStatusFallback(status)

  return {
    message,
    status,
    isNetworkError: false,
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/plain, */*',
  },
})

// Global response interceptor: log technical diagnostics strictly to console.error
// and reject with a sanitized, UI-safe AppApiError across the entire application.
apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<unknown>
      console.error('[API Error]', {
        method: axiosError.config?.method?.toUpperCase(),
        url: axiosError.config?.url,
        status: axiosError.response?.status,
        code: axiosError.code,
        message: axiosError.message,
        data: axiosError.response?.data,
        error: axiosError,
      })
      return Promise.reject(new AppApiError(buildSafeErrorInfo(axiosError)))
    }

    console.error('[Unexpected API Error]', error)
    return Promise.reject(
      new AppApiError({
        message: GENERIC_ERROR_MESSAGE,
        isNetworkError: false,
      }),
    )
  },
)

/**
 * Returns a clean, UI-safe error object for any caught error.
 * Works seamlessly with AppApiError from the global interceptor as well as
 * any unexpected non-Axios errors.
 */
export function parseApiError(error: unknown): ApiErrorInfo {
  if (error instanceof AppApiError) {
    return error.info
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<unknown>
    console.error('[API Error]', {
      method: axiosError.config?.method?.toUpperCase(),
      url: axiosError.config?.url,
      status: axiosError.response?.status,
      code: axiosError.code,
      message: axiosError.message,
      data: axiosError.response?.data,
      error: axiosError,
    })
    return buildSafeErrorInfo(axiosError)
  }

  if (error !== undefined && error !== null) {
    console.error('[Unexpected Error]', error)
  }

  return {
    message: GENERIC_ERROR_MESSAGE,
    isNetworkError: false,
  }
}
