export class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function isCurrentSessionAuthenticationFailure(error, currentToken) {
  const response = error.response
  const requestToken = error.config?.sessionToken

  return (
    response?.status === 401 &&
    Boolean(currentToken) &&
    requestToken === currentToken &&
    response.data?.error === 'Unauthorized' &&
    response.data?.message === 'Authentication required'
  )
}

export function parseApiError(error) {
  const response = error.response
  const data = response?.data

  if (data && typeof data === 'object') {
    return new ApiError(
      data.message || data.error || 'Request failed',
      response?.status,
      data.error,
      data,
    )
  }

  if (error.code === 'ECONNABORTED') {
    return new ApiError('Request timed out', undefined, error.code, error)
  }

  if (!response && error.message === 'Network Error') {
    return new ApiError(
      'Unable to connect to the server. Check your connection and try again.',
      undefined,
      error.code,
      error,
    )
  }

  return new ApiError(
    error.message || 'Unable to reach the server',
    response?.status,
    error.code,
    error,
  )
}
