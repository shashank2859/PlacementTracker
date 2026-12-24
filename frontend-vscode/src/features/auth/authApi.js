import apiClient from '../../services/apiClient.js'

export async function login(credentials) {
  const response = await apiClient.post('/auth/login', credentials)
  return response.data
}

export async function register(registration) {
  const response = await apiClient.post('/auth/register', registration)
  return response.data
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me')
  return response.data
}
