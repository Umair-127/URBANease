import { useState, useEffect } from 'react'
import { LayoutDashboard, Users, Briefcase, CalendarCheck, IndianRupee, Activity, UserCog, AlertCircle, RefreshCw } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import StatsCard from '../components/shared/StatsCard'
import { SkeletonCard } from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import { getPlatformStats } from '../api/adminApi'
import AdminUsersTab from '../components/admin/AdminUsersTab'
import AdminServicesTab from '../components/admin/AdminServicesTab'
import AdminBookingsTab from '../components/admin/AdminBookingsTab'
import { useLocation } from 'react-router-dom'

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', href: '/admin' },
  { icon: Users, label: 'Users', href: '/admin/users' },
  { icon: Briefcase, label: 'Services', href: '/admin/services' },
  { icon: CalendarCheck, label: 'Bookings', href: '/admin/bookings' },
]

const fmt = (val) => {
  if (!val) return '0'
  if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`
  if (val >= 1000) return `${(val / 1000).toFixed(1)}K`
  return String(val)
}

export default function AdminDashboard() {
  const location = useLocation()
  const path = location.pathname

  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadStats = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getPlatformStats()
      setStats(result.data)
    } catch (err) {
      setError('Failed to load stats.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadStats() }, [])

  // Determine active tab from URL
  let activeTab = 'overview'
  if (path.includes('/admin/users')) activeTab = 'users'
  else if (path.includes('/admin/services')) activeTab = 'services'
  else if (path.includes('/admin/bookings')) activeTab = 'bookings'

  return (
    <div className="pt-16 min-h-screen bg-surface-900 flex text-slate-200">
      <Sidebar navItems={navItems} role="admin" />

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-8">

          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-heading font-bold text-white">
                {activeTab === 'overview' && 'Admin Control Panel'}
                {activeTab === 'users' && 'User Management'}
                {activeTab === 'services' && 'Service Management'}
                {activeTab === 'bookings' && 'Booking Management'}
              </h1>
              <p className="text-slate-400 mt-1">
                {activeTab === 'overview' && 'Platform overview and statistics.'}
                {activeTab === 'users' && 'Manage all registered users and their roles.'}
                {activeTab === 'services' && 'Add, edit, and manage all services.'}
                {activeTab === 'bookings' && 'View and manage all customer bookings.'}
              </p>
            </div>
            {activeTab === 'overview' && (
              <div className="flex items-center gap-3">
                <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={loadStats}>Refresh</Button>
                <div className="flex items-center gap-2 bg-surface-800 px-3 py-1.5 rounded-lg border border-surface-700">
                  <Activity size={16} className="text-emerald-400" />
                  <span className="text-sm font-medium">System: Healthy</span>
                </div>
              </div>
            )}
          </header>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <>
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
                </div>
              ) : error ? (
                <div className="flex items-center gap-3 p-4 bg-red-900/20 border border-red-900/50 rounded-2xl text-red-400">
                  <AlertCircle size={20} /> {error}
                  <Button variant="ghost" size="sm" onClick={loadStats} className="ml-auto">Retry</Button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatsCard title="Total Revenue" value={`₹${fmt(stats?.totalRevenue)}`} icon={IndianRupee} color="success" trend={12} />
                    <StatsCard title="Customers" value={fmt(stats?.totalUsers)} icon={Users} color="primary" trend={8} />
                    <StatsCard title="Providers" value={fmt(stats?.totalProviders)} icon={UserCog} color="warning" />
                    <StatsCard title="Total Bookings" value={fmt(stats?.totalBookings)} icon={CalendarCheck} color="info" trend={18} />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Status Breakdown */}
                    <div className="bg-surface-800 rounded-3xl p-6 border border-surface-700">
                      <h2 className="text-lg font-heading font-bold text-white mb-6">Booking Status</h2>
                      <div className="space-y-3">
                        {[
                          { key: 'pending', label: 'Pending', color: 'bg-amber-500' },
                          { key: 'confirmed', label: 'Confirmed', color: 'bg-blue-500' },
                          { key: 'in-progress', label: 'In Progress', color: 'bg-primary-500' },
                          { key: 'completed', label: 'Completed', color: 'bg-emerald-500' },
                          { key: 'cancelled', label: 'Cancelled', color: 'bg-red-500' },
                        ].map(s => {
                          const count = stats?.statusBreakdown?.[s.key] || 0
                          const total = stats?.totalBookings || 1
                          const pct = Math.round((count / total) * 100)
                          return (
                            <div key={s.key}>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-slate-300">{s.label}</span>
                                <span className="text-white font-medium">{count} ({pct}%)</span>
                              </div>
                              <div className="h-2 bg-surface-700 rounded-full overflow-hidden">
                                <div className={`h-full ${s.color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Platform Summary */}
                    <div className="bg-surface-800 rounded-3xl p-6 border border-surface-700">
                      <h2 className="text-lg font-heading font-bold text-white mb-6">Platform Summary</h2>
                      <dl className="space-y-4">
                        {[
                          { label: 'Total Services', value: stats?.totalServices ?? 0, color: 'text-primary-400' },
                          { label: 'Total Customers', value: stats?.totalUsers ?? 0, color: 'text-emerald-400' },
                          { label: 'Total Providers', value: stats?.totalProviders ?? 0, color: 'text-amber-400' },
                          { label: 'All Bookings', value: stats?.totalBookings ?? 0, color: 'text-blue-400' },
                          { label: 'Recent (7d)', value: stats?.recentBookings ?? 0, color: 'text-cyan-400' },
                        ].map(item => (
                          <div key={item.label} className="flex justify-between items-center p-3 bg-surface-900 rounded-xl border border-surface-700">
                            <dt className="text-sm text-slate-400">{item.label}</dt>
                            <dd className={`font-bold text-lg ${item.color}`}>{item.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* Other Tabs */}
          {activeTab === 'users' && <AdminUsersTab />}
          {activeTab === 'services' && <AdminServicesTab />}
          {activeTab === 'bookings' && <AdminBookingsTab />}

        </div>
      </main>
    </div>
  )
}
