import api from './axios'

/**
 * Get all services with optional filters
 * GET /api/services?category=...&search=...&location=...
 */
export const fetchServices = async ({ category, search, location } = {}) => {
  const params = {}
  if (category && category !== 'All') params.category = category
  if (search) params.search = search
  if (location) params.location = location

  const { data } = await api.get('/services', { params })
  return data // { success, count, data: [...services] }
}

/**
 * Get a single service by ID
 * GET /api/services/:id
 */
export const fetchServiceById = async (id) => {
  const { data } = await api.get(`/services/${id}`)
  return data // { success, data: service }
}
