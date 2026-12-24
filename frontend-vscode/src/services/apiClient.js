import axios from 'axios'
import { getAuthToken } from '../utils/storage.js'
import {
  isCurrentSessionAuthenticationFailure,
  parseApiError,
} from './apiError.js'

const apiClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ??
    'http://localhost:8080/api/v1',
  timeout: 10000,
})

let authTokenProvider = getAuthToken
let unauthorizedHandler

export function setAuthTokenProvider(provider) {
  authTokenProvider = provider
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

apiClient.interceptors.request.use((config) => {
  const token = authTokenProvider()

  if (token) {
    config.sessionToken = token
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = parseApiError(error)

    if (isCurrentSessionAuthenticationFailure(error, authTokenProvider())) {
      unauthorizedHandler?.()
    }

    return Promise.reject(apiError)
  },
)

export default apiClient
