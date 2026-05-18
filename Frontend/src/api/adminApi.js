import api from './axios'

/**
 * Get platform-wide stats (admin only)
 * GET /api/admin/stats
 */
export const getPlatformStats = async () => {
  const { data } = await api.get('/admin/stats')
  return data
}

/**
 * Get all users (admin only, paginated)
 * GET /api/admin/users?page=1&limit=20&role=...&search=...
 */
export const getAllUsers = async ({ page = 1, limit = 20, role, search } = {}) => {
  const params = { page, limit }
  if (role && role !== 'all') params.role = role
  if (search) params.search = search
  const { data } = await api.get('/admin/users', { params })
  return data
}

/**
 * Update a user's role (admin only)
 * PATCH /api/admin/users/:id/role
 */
export const updateUserRole = async (userId, role) => {
  const { data } = await api.patch(`/admin/users/${userId}/role`, { role })
  return data
}

/**
 * Delete a user (admin only)
 * DELETE /api/admin/users/:id
 */
export const deleteUser = async (userId) => {
  const { data } = await api.delete(`/admin/users/${userId}`)
  return data
}

/**
 * Get all bookings (admin only, paginated)
 * GET /api/admin/bookings?page=1&limit=20&status=...
 */
export const getAdminBookings = async ({ page = 1, limit = 20, status } = {}) => {
  const params = { page, limit }
  if (status && status !== 'all') params.status = status
  const { data } = await api.get('/admin/bookings', { params })
  return data
}

/**
 * Update booking status (admin only)
 * PATCH /api/admin/bookings/:id/status
 */
export const updateBookingStatus = async (bookingId, status) => {
  const { data } = await api.patch(`/admin/bookings/${bookingId}/status`, { status })
  return data
}

/**
 * Admin service CRUD — uses existing service routes with auth
 */
export const getAdminServices = async () => {
  const { data } = await api.get('/services/admin')
  return data
}

export const createServiceAdmin = async (formData) => {
  const { data } = await api.post('/services', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export const updateServiceAdmin = async (id, formData) => {
  const { data } = await api.put(`/services/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export const deleteServiceAdmin = async (id) => {
  const { data } = await api.delete(`/services/${id}`)
  return data
}
