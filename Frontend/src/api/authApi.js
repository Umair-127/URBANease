import api from './axios'

/**
 * Login an existing user
 * POST /api/auth/login
 */
export const loginUser = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password })
  return data // { success, token, user: { id, name, email, role } }
}

/**
 * Register a new user
 * POST /api/auth/register
 */
export const registerUser = async (name, email, password, role = 'customer') => {
  const { data } = await api.post('/auth/register', { name, email, password, role })
  return data // { success, token, user: { id, name, email, role } }
}

/**
 * Get current authenticated user
 * GET /api/auth/me
 */
export const getMe = async () => {
  const { data } = await api.get('/auth/me')
  return data // { success, data: user }
}
