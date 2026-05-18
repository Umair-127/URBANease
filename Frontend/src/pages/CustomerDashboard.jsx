import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LayoutDashboard, Calendar, History, Star, Search, Bell, AlertCircle } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import StatsCard from '../components/shared/StatsCard'
import BookingCard from '../components/shared/BookingCard'
import ServiceCard from '../components/shared/ServiceCard'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import { SkeletonCard } from '../components/ui/Skeleton'
import { getCustomerBookings } from '../api/bookingsApi'
import { fetchServices } from '../api/servicesApi'
import { useNavigate, useLocation } from 'react-router-dom'

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', href: '/customer' },
  { icon: Calendar, label: 'Active Bookings', href: '/customer/active' },
  { icon: History, label: 'Past Bookings', href: '/customer/history' },
  { icon: Search, label: 'Find Services', href: '/services' },
]

export default function CustomerDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Determine active tab from URL
  const currentTab = location.pathname.endsWith('/active')
    ? 'active'
    : location.pathname.endsWith('/history')
    ? 'history'
    : 'overview'

  const [bookings, setBookings] = useState([])
  const [bookingsLoading, setBookingsLoading] = useState(true)
  const [recommendedServices, setRecommendedServices] = useState([])
  const [servicesLoading, setServicesLoading] = useState(true)

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const result = await getCustomerBookings()
        setBookings(result.data || [])
      } catch (err) {
        console.error('Failed to load bookings:', err)
      } finally {
        setBookingsLoading(false)
      }
    }

    const loadRecommended = async () => {
      try {
        const result = await fetchServices({ category: 'Cleaning' })
        setRecommendedServices((result.data || []).slice(0, 2))
      } catch (err) {
        console.error('Failed to load recommended services:', err)
      } finally {
        setServicesLoading(false)
      }
    }

    loadBookings()
    loadRecommended()
  }, [])

  const activeBookings = bookings.filter(b => ['pending', 'confirmed', 'in-progress'].includes(b.status))
  const pastBookings = bookings.filter(b => ['completed', 'cancelled'].includes(b.status))
  const activeCount = activeBookings.length
  const completedCount = bookings.filter(b => b.status === 'completed').length

  return (
    <div className="pt-16 min-h-screen bg-surface-900 flex text-slate-200">
      <Sidebar navItems={navItems} role="customer" />

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-6xl mx-auto">

          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-heading font-bold text-white">Hello, {user?.name?.split(' ')[0]} 👋</h1>
              <p className="text-slate-400 mt-1">Here is what is happening with your home services today.</p>
            </div>
            <Button variant="primary" icon={<Search size={16} />} onClick={() => navigate('/services')}>Book a Service</Button>
          </header>

          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <StatsCard index={0} title="Active Bookings" value={bookingsLoading ? '...' : String(activeCount)} icon={Calendar} color="primary" />
            <StatsCard index={1} title="Completed Services" value={bookingsLoading ? '...' : String(completedCount)} icon={History} color="success" />
            <StatsCard index={2} title="Loyalty Points" value={String(completedCount * 50 + activeCount * 10)} icon={Star} color="warning" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Left Column - Bookings */}
            <div className="lg:col-span-2 space-y-8">
              {currentTab === 'overview' && (
                <>
                  <section>
                    <div className="flex items-center justify-between mb-4 mt-2">
                      <h2 className="text-xl font-heading font-semibold text-white">Recent Bookings</h2>
                      <button className="text-sm text-primary-400 hover:text-primary-300 font-medium" onClick={() => navigate('/services')}>Book More</button>
                    </div>

                    {bookingsLoading ? (
                      <div className="space-y-4">
                        {[1, 2].map(i => <SkeletonCard key={i} />)}
                      </div>
                    ) : bookings.length > 0 ? (
                      <div className="space-y-4">
                        {bookings.slice(0, 5).map((booking, i) => (
                          <motion.div key={booking._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                            <BookingCard booking={booking} />
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-surface-800 rounded-2xl p-8 text-center border border-surface-700 border-dashed">
                        <Calendar className="mx-auto text-slate-500 mb-3" size={32} />
                        <p className="text-white font-medium mb-1">No bookings yet</p>
                        <p className="text-sm text-slate-400 mb-4">Book your first service today!</p>
                        <Button variant="primary" size="sm" onClick={() => navigate('/services')}>Browse Services</Button>
                      </div>
                    )}
                  </section>

                  <section>
                    <div className="flex items-center justify-between mb-4 mt-2">
                      <h2 className="text-xl font-heading font-semibold text-white">Recommended for you</h2>
                    </div>
                    {servicesLoading ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {[1, 2].map(i => <SkeletonCard key={i} />)}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {recommendedServices.map(service => (
                          <ServiceCard key={service._id} service={service} />
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {currentTab === 'active' && (
                <section>
                  <div className="flex items-center justify-between mb-4 mt-2">
                    <h2 className="text-xl font-heading font-semibold text-white">Active Bookings</h2>
                  </div>

                  {bookingsLoading ? (
                    <div className="space-y-4">
                      {[1, 2].map(i => <SkeletonCard key={i} />)}
                    </div>
                  ) : activeBookings.length > 0 ? (
                    <div className="space-y-4">
                      {activeBookings.map((booking, i) => (
                        <motion.div key={booking._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                          <BookingCard booking={booking} />
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-surface-800 rounded-2xl p-8 text-center border border-surface-700 border-dashed">
                      <Calendar className="mx-auto text-slate-500 mb-3" size={32} />
                      <p className="text-white font-medium mb-1">No active bookings</p>
                      <p className="text-sm text-slate-400 mb-4">All caught up! Book a new service when you need one.</p>
                      <Button variant="primary" size="sm" onClick={() => navigate('/services')}>Browse Services</Button>
                    </div>
                  )}
                </section>
              )}

              {currentTab === 'history' && (
                <section>
                  <div className="flex items-center justify-between mb-4 mt-2">
                    <h2 className="text-xl font-heading font-semibold text-white">Past Bookings</h2>
                  </div>

                  {bookingsLoading ? (
                    <div className="space-y-4">
                      {[1, 2].map(i => <SkeletonCard key={i} />)}
                    </div>
                  ) : pastBookings.length > 0 ? (
                    <div className="space-y-4">
                      {pastBookings.map((booking, i) => (
                        <motion.div key={booking._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                          <BookingCard booking={booking} />
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-surface-800 rounded-2xl p-8 text-center border border-surface-700 border-dashed">
                      <History className="mx-auto text-slate-500 mb-3" size={32} />
                      <p className="text-white font-medium mb-1">No past bookings</p>
                      <p className="text-sm text-slate-400 mb-4">Your completed and cancelled bookings will appear here.</p>
                    </div>
                  )}
                </section>
              )}
            </div>

            {/* Right Column - Updates & Profile */}
            <div className="space-y-6">

              {/* Notifications */}
              <div className="bg-surface-800 rounded-2xl border border-surface-700 p-5 shadow-card">
                <div className="flex items-center gap-2 mb-4 text-white font-semibold">
                  <Bell size={18} className="text-primary-400" /> Need Attention
                </div>

                <div className="space-y-4">
                  {completedCount > 0 && (
                    <div className="bg-surface-900 p-3.5 rounded-xl border border-surface-600/50">
                      <p className="text-sm text-white font-medium mb-1">Rate your last service!</p>
                      <p className="text-xs text-slate-400 mb-2">How was your most recent service?</p>
                      <div className="flex gap-1 text-slate-600 hover:text-warning cursor-pointer transition-colors">
                        {[1, 2, 3, 4, 5].map(s => <Star key={s} size={16} />)}
                      </div>
                    </div>
                  )}

                  <div className="bg-primary-900/30 p-3.5 rounded-xl border border-primary-800/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-primary-600 rounded-full blur-2xl opacity-20" />
                    <p className="text-sm text-primary-300 font-semibold mb-1">Summer Sale!</p>
                    <p className="text-xs text-slate-300 mb-3">Get 20% off on all deep cleaning services.</p>
                    <Button size="sm" variant="primary" className="py-1.5 text-xs w-full" onClick={() => navigate('/services?query=cleaning')}>Claim Offer</Button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  )
}
