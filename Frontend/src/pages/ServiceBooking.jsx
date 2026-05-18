import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar as CalendarIcon, Clock, MapPin, CheckCircle2, ChevronRight, ShieldCheck, AlertCircle, Navigation } from 'lucide-react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { SkeletonCard } from '../components/ui/Skeleton'
import { fetchServiceById } from '../api/servicesApi'
import { createBooking } from '../api/bookingsApi'
import { useAuth } from '../context/AuthContext'

export default function ServiceBooking() {
  const { serviceId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'provider' ? '/provider' : '/customer'
  const [step, setStep] = useState(1) // 1: Date/Time, 2: Address, 3: Success

  // Service state
  const [service, setService] = useState(null)
  const [serviceLoading, setServiceLoading] = useState(true)
  const [serviceError, setServiceError] = useState(null)

  // Form states
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [addressMode, setAddressMode] = useState('current') // 'current' or 'manual'
  const [fetchingLocation, setFetchingLocation] = useState(false)
  const [manualAddress, setManualAddress] = useState({
    street: '',
    locality: '',
    district: '',
    state: '',
    pincode: ''
  })
  const [address, setAddress] = useState('')
  const [bookingLoading, setBookingLoading] = useState(false)
  const [createdBookingId, setCreatedBookingId] = useState(null)

  // Load service details
  useEffect(() => {
    const load = async () => {
      setServiceLoading(true)
      try {
        const result = await fetchServiceById(serviceId)
        setService(result.data)
      } catch (err) {
        console.error('Failed to load service:', err)
        setServiceError('Service not found or unavailable.')
      } finally {
        setServiceLoading(false)
      }
    }
    if (serviceId) load()
  }, [serviceId])

  const handleGetCurrentLocation = () => {
    setFetchingLocation(true)

    const fallbackToIP = async (originalErrorMsg) => {
      try {
        const res = await fetch('https://ipapi.co/json/')
        const data = await res.json()
        if (data.error) throw new Error(data.reason)
        const addressStr = `${data.city}, ${data.region}, ${data.country_name} - ${data.postal}`
        setAddress(addressStr)
        toast.success('Approximate location found via IP!')
      } catch (err) {
        toast.error(originalErrorMsg || 'Could not determine location. Please enter manually.')
      } finally {
        setFetchingLocation(false)
      }
    }

    if (!navigator.geolocation) {
      fallbackToIP('Geolocation is not supported. Using approximate location...')
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`)
          const data = await res.json()
          setAddress(data.display_name)
          toast.success('Precise location updated!')
          setFetchingLocation(false)
        } catch (err) {
          fallbackToIP('Failed to get precise address. Using approximate location...')
        }
      },
      (error) => {
        console.warn("Geolocation Error:", error.code, error.message)
        let msg = 'Location access denied.'
        if (error.code === 2) msg = 'Device location unavailable. Ensure Windows/OS Location Services are ON.'
        if (error.code === 3) msg = 'Location request timed out.'
        
        // Attempt IP fallback when GPS fails
        fallbackToIP(`${msg} Trying approximate location...`)
      },
      { timeout: 10000, enableHighAccuracy: true }
    )
  }

  const handleConfirmBooking = async () => {
    let finalAddress = address
    if (addressMode === 'manual') {
      const { street, locality, district, state, pincode } = manualAddress
      if (!street || !locality || !district || !state || !pincode) {
        toast.error('Please fill all address fields.')
        return
      }
      finalAddress = `${street}, ${locality}, ${district}, ${state} - ${pincode}`
    } else {
      if (finalAddress.length < 5) {
        toast.error('Please fetch your current location or enter manually.')
        return
      }
    }

    if (!date || !time) return
    setBookingLoading(true)
    try {
      const result = await createBooking({ serviceId, date, time, address: finalAddress })
      setCreatedBookingId(result.data._id)
      setStep(3)
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Booking failed. Please try again.'
      toast.error(msg)
    } finally {
      setBookingLoading(false)
    }
  }

  const handleNext = () => setStep(s => Math.min(s + 1, 3))

  if (serviceLoading) {
    return (
      <div className="pt-20 lg:pt-24 min-h-screen bg-surface-900 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2"><SkeletonCard /></div>
            <div><SkeletonCard /></div>
          </div>
        </div>
      </div>
    )
  }

  if (serviceError || !service) {
    return (
      <div className="pt-20 lg:pt-24 min-h-screen bg-surface-900 flex items-center justify-center px-4">
        <div className="text-center">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-heading font-bold text-white mb-2">Service Unavailable</h2>
          <p className="text-slate-400 mb-6">{serviceError}</p>
          <Button variant="primary" onClick={() => navigate('/services')}>Browse Services</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-20 lg:pt-24 min-h-screen bg-surface-900 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto pb-16">

        {/* Stepper Header */}
        <div className="flex items-center justify-between mb-12">
          {[
            { num: 1, label: 'Schedule' },
            { num: 2, label: 'Address & Pay' },
            { num: 3, label: 'Confirm' }
          ].map((s, i, arr) => (
            <div key={s.num} className="flex flex-col sm:flex-row items-center gap-3 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${step >= s.num ? 'bg-primary-600 text-white shadow-glow-sm' : 'bg-surface-800 text-slate-500 border border-surface-700'}`}>
                {step > s.num ? <CheckCircle2 size={16} /> : s.num}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${step >= s.num ? 'text-white' : 'text-slate-500'}`}>{s.label}</span>
              {i < arr.length - 1 && <div className={`hidden sm:block h-px flex-1 mx-4 transition-colors ${step > s.num ? 'bg-primary-600' : 'bg-surface-700'}`} />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main Content Area */}
          <div className="lg:col-span-2">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface-800 rounded-3xl p-6 md:p-8 border border-surface-700 shadow-card"
            >

              {/* STEP 1: Schedule */}
              {step === 1 && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-xl font-heading font-bold text-white mb-2">When do you need this?</h2>
                    <p className="text-slate-400 text-sm">Select a preferred date and time for the service.</p>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-sm font-medium text-slate-300">Select Date</label>
                    <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                      {[1, 2, 3, 4, 5].map(i => {
                        const d = new Date(); d.setDate(d.getDate() + i);
                        const dateStr = d.toISOString().split('T')[0]
                        const isSelected = date === dateStr
                        return (
                          <button key={i} onClick={() => setDate(dateStr)} className={`flex-shrink-0 w-20 h-24 rounded-2xl flex flex-col items-center justify-center border transition-all ${isSelected ? 'border-primary-500 bg-primary-900/30' : 'border-surface-600 bg-surface-900 hover:border-surface-500'}`}>
                            <span className={`text-xs ${isSelected ? 'text-primary-300' : 'text-slate-500'}`}>{d.toLocaleDateString('en', { weekday: 'short' })}</span>
                            <span className={`text-2xl font-bold mt-1 ${isSelected ? 'text-white' : 'text-slate-300'}`}>{d.getDate()}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-sm font-medium text-slate-300">Select Time</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'].map(t => (
                        <button key={t} onClick={() => setTime(t)} className={`py-3 rounded-xl border text-sm font-medium transition-all ${time === t ? 'border-primary-500 bg-primary-900/30 text-white flex gap-2 items-center justify-center' : 'border-surface-600 bg-surface-900 text-slate-400 hover:border-surface-500'}`}>
                          {time === t && <CheckCircle2 size={14} className="text-primary-400" />} {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button className="w-full mt-4" size="lg" disabled={!date || !time} onClick={handleNext}>
                    Continue <ChevronRight size={18} />
                  </Button>
                </div>
              )}

              {/* STEP 2: Address */}
              {step === 2 && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-xl font-heading font-bold text-white mb-2">Service Location</h2>
                    <p className="text-slate-400 text-sm">Where should the professional arrive?</p>
                  </div>

                  <div className="flex gap-2 p-1 bg-surface-900 rounded-xl border border-surface-700">
                    <button onClick={() => setAddressMode('current')} className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${addressMode === 'current' ? 'bg-surface-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}>Current Location</button>
                    <button onClick={() => setAddressMode('manual')} className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${addressMode === 'manual' ? 'bg-surface-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}>Enter Manually</button>
                  </div>

                  {addressMode === 'current' ? (
                    <div className="space-y-4">
                      <Button variant="secondary" className="w-full py-4 border-dashed border-2 border-primary-900/50 hover:border-primary-500 bg-primary-900/10 hover:bg-primary-900/20 text-primary-400" icon={<Navigation size={18} />} onClick={handleGetCurrentLocation} loading={fetchingLocation}>
                        {address ? 'Update Current Location' : 'Use Current Location'}
                      </Button>
                      {address && (
                        <div className="p-4 bg-surface-800 border border-surface-700 rounded-xl">
                          <p className="text-xs font-semibold text-slate-400 mb-1">Selected Location:</p>
                          <p className="text-sm text-white">{address}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4 bg-surface-800 p-5 rounded-2xl border border-surface-700">
                      <Input label="House/Flat No. & Street" placeholder="e.g. 101, Silver Springs" value={manualAddress.street} onChange={(e) => setManualAddress({...manualAddress, street: e.target.value})} />
                      <Input label="Locality / Area" placeholder="e.g. Andheri West" value={manualAddress.locality} onChange={(e) => setManualAddress({...manualAddress, locality: e.target.value})} />
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="District / City" placeholder="e.g. Mumbai" value={manualAddress.district} onChange={(e) => setManualAddress({...manualAddress, district: e.target.value})} />
                        <Input label="State" placeholder="e.g. Maharashtra" value={manualAddress.state} onChange={(e) => setManualAddress({...manualAddress, state: e.target.value})} />
                      </div>
                      <Input label="Pincode" placeholder="e.g. 400053" value={manualAddress.pincode} onChange={(e) => setManualAddress({...manualAddress, pincode: e.target.value})} />
                    </div>
                  )}

                  <div className="bg-surface-900 p-4 rounded-2xl border border-surface-700 flex gap-4">
                    <ShieldCheck size={24} className="text-emerald-500 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-white mb-1">Safe & Secure Payments</p>
                      <p className="text-xs text-slate-400">You will pay securely after the service is completed to your satisfaction.</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button variant="secondary" size="lg" onClick={() => setStep(1)}>Back</Button>
                    <Button
                      className="flex-1"
                      size="lg"
                      loading={bookingLoading}
                      onClick={handleConfirmBooking}
                    >
                      Confirm Booking
                    </Button>
                  </div>
                </div>
              )}

              {/* STEP 3: Success */}
              {step === 3 && (
                <div className="text-center py-8">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-24 h-24 mx-auto bg-emerald-900/30 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 size={48} className="text-emerald-500" />
                  </motion.div>
                  <h2 className="text-2xl font-heading font-bold text-white mb-3">Booking Confirmed!</h2>
                  <p className="text-slate-400 mb-8 max-w-sm mx-auto">Your booking for <strong>{service.title}</strong> has been successfully placed.</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button variant="secondary" onClick={() => navigate(dashboardPath)}>Go to Dashboard</Button>
                    {createdBookingId && (
                      <Button variant="primary" onClick={() => navigate(`/tracking/${createdBookingId}`)}>Track Order</Button>
                    )}
                  </div>
                </div>
              )}

            </motion.div>
          </div>

          {/* Sticky Order Summary Column */}
          <div className="lg:col-span-1">
            <div className="bg-surface-800 rounded-3xl p-6 border border-surface-700 sticky top-24">
              <h3 className="font-heading font-bold text-lg text-white mb-4">Order Summary</h3>

              <div className="pb-4 border-b border-surface-700 mb-4">
                <p className="font-semibold text-white">{service.title}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><Clock size={12} /> {service.duration}</span>
                  {date && <span className="flex items-center gap-1"><CalendarIcon size={12} /> {new Date(date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span>}
                </div>
                {service.category && (
                  <span className="mt-2 inline-block text-xs bg-primary-900/30 text-primary-400 border border-primary-900/50 px-2 py-0.5 rounded-full">{service.category}</span>
                )}
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Item total</span>
                  <span className="text-white">₹{service.price}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Taxes & Fee</span>
                  <span className="text-white">₹99</span>
                </div>
              </div>

              <div className="pt-4 border-t border-surface-700 flex justify-between items-center mb-6">
                <span className="font-bold text-white">Total</span>
                <span className="font-bold text-xl text-primary-400">₹{service.price + 99}</span>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
