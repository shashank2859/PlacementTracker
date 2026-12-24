const AUTH_TOKEN_KEY = 'placetrack.auth.token'

export function getAuthToken() {
  return window.sessionStorage.getItem(AUTH_TOKEN_KEY)
}

export function setAuthToken(token) {
  window.sessionStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function clearAuthToken() {
  window.sessionStorage.removeItem(AUTH_TOKEN_KEY)
}
