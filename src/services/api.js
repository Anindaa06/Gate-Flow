const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '')
export const AUTH_TOKEN_STORAGE_KEY = 'gate-flow.auth-token'

export class ApiError extends Error {
  constructor(message, { status = 0, data = null, cause } = {}) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

function readAuthToken() {
  if (typeof window === 'undefined') return null
  try {
    return window.sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
      || window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
  } catch { return null }
}

function getErrorMessage(data, fallback) {
  if (typeof data === 'string' && data.trim()) return data
  if (typeof data?.message === 'string') return data.message
  if (typeof data?.error === 'string') return data.error
  return fallback
}

/** JSON-oriented fetch helper for authenticated API requests. */
export async function apiFetch(path, options = {}) {
  if (!API_BASE_URL) throw new ApiError('VITE_API_BASE_URL is not configured.')

  const {
    method = 'GET',
    headers: inputHeaders,
    body,
    timeoutMs = 10000,
    signal: externalSignal,
    ...fetchOptions
  } = options

  const url = `${API_BASE_URL}/${String(path).replace(/^\/+/, '')}`
  const headers = new Headers(inputHeaders || {})
  if (!headers.has('Accept')) headers.set('Accept', 'application/json')

  const token = readAuthToken()
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`)

  let requestBody = body
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !isFormData && typeof body !== 'string') {
    requestBody = JSON.stringify(body)
    if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  }

  const controller = new AbortController()
  let timedOut = false
  const timeout = globalThis.setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  const abortFromCaller = () => controller.abort(externalSignal?.reason)
  if (externalSignal?.aborted) abortFromCaller()
  else externalSignal?.addEventListener('abort', abortFromCaller, { once: true })

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      method,
      headers,
      body: requestBody,
      signal: controller.signal,
    })

    let data = null
    if (response.status !== 204) {
      const contentType = (response.headers.get('content-type') || '').toLowerCase()
      if (contentType.includes('application/json')) data = await response.json().catch(() => null)
      else data = await response.text().catch(() => '')
    }

    if (!response.ok) {
      throw new ApiError(getErrorMessage(data, response.statusText || 'The request failed.'), { status: response.status, data })
    }
    return data
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (timedOut) throw new ApiError(`Request timed out after ${timeoutMs} ms.`, { cause: error })
    if (error?.name === 'AbortError') throw new ApiError('Request was cancelled.', { cause: error })
    throw new ApiError('Unable to reach the server.', { cause: error })
  } finally {
    globalThis.clearTimeout(timeout)
    externalSignal?.removeEventListener('abort', abortFromCaller)
  }
}

export default apiFetch
