const AUTH_TOKEN_KEY = 'placetrack.auth.token'
const AUTH_EXPIRY_KEY = 'placetrack.auth.expiresAt'

export function getAuthToken() {
  return window.sessionStorage.getItem(AUTH_TOKEN_KEY)
}

export function setAuthToken(token) {
  window.sessionStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function clearAuthToken() {
  window.sessionStorage.removeItem(AUTH_TOKEN_KEY)
  window.sessionStorage.removeItem(AUTH_EXPIRY_KEY)
}

export function setAuthExpiry(expiresInMs) {
  if (!Number.isFinite(expiresInMs) || expiresInMs <= 0) {
    window.sessionStorage.removeItem(AUTH_EXPIRY_KEY)
    return
  }
  window.sessionStorage.setItem(
    AUTH_EXPIRY_KEY,
    String(Date.now() + expiresInMs),
  )
}

export function getAuthExpiry() {
  const value = window.sessionStorage.getItem(AUTH_EXPIRY_KEY)
  if (!value) {
    return null
  }
  const expiresAt = Number(value)
  return Number.isFinite(expiresAt) ? expiresAt : null
}

export function isAuthSessionExpired() {
  const expiresAt = getAuthExpiry()
  return expiresAt != null && expiresAt <= Date.now()
}
