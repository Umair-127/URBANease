import api from './axios'

export const createReview = async ({ bookingId, rating, comment }) => {
  const { data } = await api.post('/reviews', { bookingId, rating, comment })
  return data
}

export const getServiceReviews = async (serviceId) => {
  const { data } = await api.get(`/reviews/service/${serviceId}`)
  return data
}

export const getBookingReview = async (bookingId) => {
  const { data } = await api.get(`/reviews/booking/${bookingId}`)
  return data
}
