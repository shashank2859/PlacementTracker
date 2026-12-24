import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import apiClient, {
  setAuthTokenProvider,
  setUnauthorizedHandler,
} from '../../services/apiClient.js'
import {
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from '../../utils/storage.js'
import { AuthContext } from './AuthContext.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const restoreStarted = useRef(false)

  const logout = useCallback(() => {
    clearAuthToken()
    setUser(null)
  }, [])

  useEffect(() => {
    setAuthTokenProvider(getAuthToken)
    setUnauthorizedHandler(logout)

    if (restoreStarted.current) {
      return
    }
    restoreStarted.current = true

    async function restoreSession() {
      if (!getAuthToken()) {
        setIsLoading(false)
        return
      }

      try {
        const response = await apiClient.get('/auth/me')
        setUser(response.data)
      } catch {
        logout()
      } finally {
        setIsLoading(false)
      }
    }

    restoreSession()
  }, [logout])

  const login = useCallback((authResponse) => {
    setAuthToken(authResponse.token)
    setUser(authResponse.user)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
    }),
    [isLoading, login, logout, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
