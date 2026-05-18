import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Phone, MessageSquare, Check, Ban, AlertCircle, Star } from 'lucide-react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { SkeletonCard } from '../components/ui/Skeleton'
import { getBookingById, updateBookingStatus } from '../api/bookingsApi'
import { createReview, getBookingReview } from '../api/reviewsApi'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix default marker icon (Leaflet + bundlers issue)
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const STATUS_STEPS = [
  { id: 'pending', label: 'Booking Confirmed', desc: 'We have received your request.' },
  { id: 'confirmed', label: 'Provider Assigned', desc: 'A provider has been assigned to your job.' },
  { id: 'in-progress', label: 'In Progress', desc: 'Service is currently ongoing.' },
  { id: 'completed', label: 'Completed', desc: 'Service finished successfully.' },
]

const getStepIndex = (status) => {
  const map = { pending: 0, confirmed: 1, 'in-progress': 2, completed: 3, cancelled: -1 }
  return map[status] ?? 0
}

const DEFAULT_CENTER = [20.5937, 78.9629]

export default function BookingTracking() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER)
  const [mapReady, setMapReady] = useState(false)
  const [review, setReview] = useState(null)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewHover, setReviewHover] = useState(0)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)

  useEffect(() => {
    const loadBooking = async () => {
      try {
        const result = await getBookingById(bookingId)
        setBooking(result.data)

        // Geocode the address to get lat/lng
        if (result.data?.address) {
          try {
            const resp = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(result.data.address)}&limit=1`,
              { headers: { 'Accept-Language': 'en' } }
            )
            const geo = await resp.json()
            if (geo.length > 0) {
              setMapCenter([parseFloat(geo[0].lat), parseFloat(geo[0].lon)])
            }
          } catch { /* use default */ }
        }
        setMapReady(true)

        // Check if review exists
        if (result.data?.status === 'completed') {
          try {
            const rev = await getBookingReview(bookingId)
            if (rev.data) setReview(rev.data)
          } catch { /* no review yet */ }
        }
      } catch (err) {
        setError(err.response?.status === 404 ? 'Booking not found.' : 'Failed to load booking details.')
      } finally {
        setLoading(false)
      }
    }
    if (bookingId) loadBooking()
  }, [bookingId])

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    setCancelling(true)
    try {
      await updateBookingStatus(bookingId, 'cancelled')
      toast.success('Booking cancelled.')
      navigate('/customer')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking.')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <div className="pt-20 lg:pt-24 min-h-screen bg-surface-900 px-4">
        <div className="max-w-5xl mx-auto"><SkeletonCard /></div>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="pt-20 lg:pt-24 min-h-screen bg-surface-900 flex items-center justify-center px-4">
        <div className="text-center">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-heading font-bold text-white mb-2">Booking Not Found</h2>
          <p className="text-slate-400 mb-6">{error}</p>
          <Button variant="primary" onClick={() => navigate('/customer')}>Go to Dashboard</Button>
        </div>
      </div>
    )
  }

  const currentStep = getStepIndex(booking.status)
  const isCancelled = booking.status === 'cancelled'
  const canCancel = ['pending', 'confirmed'].includes(booking.status)

  return (
    <div className="pt-20 lg:pt-24 min-h-screen bg-surface-900 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">

        <header className="mb-8 p-6 bg-surface-800 rounded-3xl border border-surface-700 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-heading font-bold text-white">{booking.service?.title || 'Service'}</h1>
              <Badge status={booking.status}>{booking.status}</Badge>
            </div>
            <p className="text-sm text-slate-400">ID: {booking._id.slice(-8).toUpperCase()} · {new Date(booking.scheduledAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })} · {new Date(booking.scheduledAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
          {canCancel && (
            <Button size="sm" variant="danger" className="bg-red-900/30 text-red-400 border-red-900" icon={<Ban size={14} />} loading={cancelling} onClick={handleCancel}>
              Cancel
            </Button>
          )}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div className="lg:col-span-1">
            <div className="bg-surface-800 rounded-3xl p-6 sm:p-8 border border-surface-700 h-full">
              <h2 className="text-lg font-heading font-bold text-white mb-6 pl-2">Tracking Status</h2>
              {isCancelled ? (
                <div className="text-center py-8">
                  <Ban size={40} className="text-red-500 mx-auto mb-3" />
                  <p className="text-red-400 font-semibold">Booking Cancelled</p>
                </div>
              ) : (
                <div className="relative pl-6 space-y-8">
                  <div className="absolute top-2 bottom-2 left-8 w-[2px] bg-surface-700" />
                  {STATUS_STEPS.map((step, index) => {
                    const isCompleted = index <= currentStep
                    const isActive = index === currentStep
                    return (
                      <motion.div key={step.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }} className="relative z-10">
                        <div className={`absolute -left-5 top-0.5 w-6 h-6 rounded-full flex items-center justify-center border-4 border-surface-800 ${isCompleted ? 'bg-primary-500' : 'bg-surface-600'}`}>
                          {isCompleted && !isActive && <Check size={12} className="text-white" />}
                          {isActive && <div className="w-2 h-2 rounded-full bg-white animate-pulse" />}
                        </div>
                        <div>
                          <p className={`font-semibold text-sm ${isActive ? 'text-primary-400' : isCompleted ? 'text-white' : 'text-slate-500'}`}>{step.label}</p>
                          <p className="text-xs text-slate-400 mt-1">{step.desc}</p>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-8">
            {/* Real OpenStreetMap */}
            <div className="bg-surface-800 rounded-3xl p-2 border border-surface-700 h-64 md:h-72 relative overflow-hidden">
              {mapReady ? (
                <MapContainer
                  center={mapCenter}
                  zoom={14}
                  scrollWheelZoom={false}
                  className="w-full h-full rounded-2xl z-0"
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={mapCenter}>
                    <Popup>
                      <div className="text-sm font-medium">{booking.address}</div>
                    </Popup>
                  </Marker>
                </MapContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500">
                  <MapPin size={24} className="animate-pulse" />
                </div>
              )}
            </div>

            {booking.provider ? (
              <div className="bg-surface-800 rounded-3xl p-6 border border-surface-700 flex flex-col sm:flex-row items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-surface-700 flex items-center justify-center border-2 border-surface-600">
                  <span className="text-3xl font-bold text-white">{booking.provider.name?.charAt(0)}</span>
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-lg font-bold text-white">{booking.provider.name}</h3>
                  <p className="text-sm text-slate-400 mt-1">Service Professional</p>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                  <Button variant="ghost" className="flex-1 sm:flex-none border-primary-900 text-primary-400 bg-primary-900/20" icon={<MessageSquare size={16} />}>Chat</Button>
                  <Button variant="secondary" className="flex-1 sm:flex-none" icon={<Phone size={16} />}>Call</Button>
                </div>
              </div>
            ) : (
              <div className="bg-surface-800 rounded-3xl p-6 border border-surface-700 text-center">
                <p className="text-slate-400 text-sm">A provider will be assigned shortly.</p>
              </div>
            )}

            <div className="bg-surface-800 rounded-3xl p-6 border border-surface-700">
              <h3 className="text-lg font-heading font-bold text-white mb-4">Booking Details</h3>
              <dl className="space-y-3">
                <div className="flex justify-between text-sm"><dt className="text-slate-400">Service</dt><dd className="text-white font-medium">{booking.service?.title}</dd></div>
                <div className="flex justify-between text-sm"><dt className="text-slate-400">Date & Time</dt><dd className="text-white font-medium">{new Date(booking.scheduledAt).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })} · {new Date(booking.scheduledAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</dd></div>
                <div className="flex justify-between text-sm"><dt className="text-slate-400">Address</dt><dd className="text-white font-medium text-right max-w-[60%]">{booking.address}</dd></div>
                <div className="flex justify-between text-sm pt-3 border-t border-surface-700">
                  <dt className="font-bold text-slate-400">Total</dt>
                  <dd className="text-primary-400 font-bold text-base">₹{booking.amount || ((booking.service?.price || 0) + 99)}</dd>
                </div>
              </dl>
            </div>

            {/* Review Section — only for completed bookings */}
            {booking.status === 'completed' && (
              <div className="bg-surface-800 rounded-3xl p-6 border border-surface-700">
                <h3 className="text-lg font-heading font-bold text-white mb-4">Rate This Service</h3>
                {review ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-1">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={22} className={s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'} />
                      ))}
                      <span className="text-sm text-slate-400 ml-2">{review.rating}/5</span>
                    </div>
                    {review.comment && <p className="text-sm text-slate-300 bg-surface-900 p-3 rounded-xl">{review.comment}</p>}
                    <p className="text-xs text-emerald-400">✓ Review submitted</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-1">
                      {[1,2,3,4,5].map(s => (
                        <button
                          key={s}
                          onMouseEnter={() => setReviewHover(s)}
                          onMouseLeave={() => setReviewHover(0)}
                          onClick={() => setReviewRating(s)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star size={28} className={s <= (reviewHover || reviewRating) ? 'text-amber-400 fill-amber-400' : 'text-slate-600'} />
                        </button>
                      ))}
                      {reviewRating > 0 && <span className="text-sm text-amber-400 ml-2 font-medium">{reviewRating}/5</span>}
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Share your experience (optional)..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full bg-surface-900 border border-surface-600 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-600 resize-none"
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={reviewRating === 0}
                      loading={reviewSubmitting}
                      onClick={async () => {
                        setReviewSubmitting(true)
                        try {
                          const result = await createReview({ bookingId: booking._id, rating: reviewRating, comment: reviewComment })
                          setReview(result.data)
                          toast.success('Review submitted!')
                        } catch (err) {
                          toast.error(err.response?.data?.message || 'Failed to submit review')
                        } finally {
                          setReviewSubmitting(false)
                        }
                      }}
                    >
                      Submit Review
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
