import api from './axios'

/**
 * Create a new booking (customer only)
 * POST /api/bookings
 */
export const createBooking = async ({ serviceId, date, time, address }) => {
  const { data } = await api.post('/bookings', { serviceId, date, time, address })
  return data // { success, data: booking }
}

/**
 * Get all bookings for the logged-in customer
 * GET /api/bookings/customer
 */
export const getCustomerBookings = async () => {
  const { data } = await api.get('/bookings/customer')
  return data // { success, count, data: [...bookings] }
}

/**
 * Get all jobs for the logged-in provider
 * GET /api/bookings/provider
 */
export const getProviderJobs = async () => {
  const { data } = await api.get('/bookings/provider')
  return data // { success, count, data: [...bookings] }
}

/**
 * Get a single booking by ID
 * GET /api/bookings/:id
 */
export const getBookingById = async (id) => {
  const { data } = await api.get(`/bookings/${id}`)
  return data // { success, data: booking }
}

/**
 * Update booking status (confirm/cancel/in-progress/completed)
 * PATCH /api/bookings/:id/status
 */
export const updateBookingStatus = async (id, status) => {
  const { data } = await api.patch(`/bookings/${id}/status`, { status })
  return data // { success, data: booking }
}

/**
 * Accept a booking (provider only)
 * PATCH /api/bookings/:id/accept
 */
export const acceptBooking = async (id) => {
  const { data } = await api.patch(`/bookings/${id}/accept`)
  return data
}
