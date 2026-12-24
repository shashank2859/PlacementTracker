import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  setAuthTokenProvider,
  setUnauthorizedHandler,
} from '../../services/apiClient.js'
import { getCurrentUser } from '../../features/auth/authApi.js'
import {
  clearAuthToken,
  getAuthToken,
  isAuthSessionExpired,
  setAuthToken,
  setAuthExpiry,
} from '../../utils/storage.js'
import { AuthContext } from './AuthContext.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [restoreError, setRestoreError] = useState('')
  const [restoreAttempt, setRestoreAttempt] = useState(0)
  const restoreStarted = useRef(false)

  const logout = useCallback(() => {
    clearAuthToken()
    setUser(null)
    setRestoreError('')
  }, [])

  useEffect(() => {
    setAuthTokenProvider(getAuthToken)
    setUnauthorizedHandler(logout)

    if (restoreStarted.current && restoreAttempt === 0) {
      return
    }
    restoreStarted.current = true

    async function restoreSession() {
      setIsLoading(true)
      setRestoreError('')

      if (!getAuthToken()) {
        setUser(null)
        setIsLoading(false)
        return
      }
      if (isAuthSessionExpired()) {
        clearAuthToken()
        setUser(null)
        setIsLoading(false)
        return
      }

      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
      } catch (error) {
        if (error.status !== 401) {
          setRestoreError(error.message)
        } else {
          setUser(null)
        }
      } finally {
        setIsLoading(false)
      }
    }

    restoreSession()
  }, [logout, restoreAttempt])

  const login = useCallback((authResponse) => {
    if (!authResponse?.token || !authResponse?.user?.role) {
      throw new Error('The server returned an invalid sign-in response.')
    }

    setAuthToken(authResponse.token)
    setAuthExpiry(authResponse.expiresIn)
    setUser(authResponse.user)
    setRestoreError('')
  }, [])

  const retrySessionRestore = useCallback(() => {
    setRestoreAttempt((attempt) => attempt + 1)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      restoreError,
      login,
      logout,
      retrySessionRestore,
    }),
    [isLoading, login, logout, restoreError, retrySessionRestore, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
