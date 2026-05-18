import { useState, useEffect } from 'react'
import { LayoutDashboard, CheckSquare, IndianRupee, Star } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import StatsCard from '../components/shared/StatsCard'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { useAuth } from '../context/AuthContext'
import { SkeletonCard } from '../components/ui/Skeleton'
import { getProviderJobs, updateBookingStatus, acceptBooking } from '../api/bookingsApi'
import { toast } from 'react-hot-toast'
import { useLocation } from 'react-router-dom'

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', href: '/provider' },
  { icon: CheckSquare, label: 'My Jobs', href: '/provider/jobs' },
  { icon: IndianRupee, label: 'Earnings', href: '/provider/earnings' },
  { icon: Star, label: 'Reviews', href: '/provider/reviews' },
]

export default function ProviderDashboard() {
  const { user } = useAuth()
  const location = useLocation()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)

  // Determine active tab from URL
  const currentTab = location.pathname.endsWith('/jobs')
    ? 'jobs'
    : location.pathname.endsWith('/earnings')
    ? 'earnings'
    : location.pathname.endsWith('/reviews')
    ? 'reviews'
    : 'overview'

  const loadJobs = async () => {
    try {
      const result = await getProviderJobs()
      setJobs(result.data)
    } catch (err) {
      console.error('Failed to load jobs:', err)
      toast.error('Failed to load job requests.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadJobs()
  }, [])

  const handleStatusUpdate = async (bookingId, status) => {
    setUpdatingId(bookingId)
    try {
      if (status === 'confirmed') {
        await acceptBooking(bookingId)
      } else {
        await updateBookingStatus(bookingId, status)
      }
      toast.success(status === 'confirmed' ? 'Job accepted!' : 'Job status updated.')
      // Refresh jobs after update
      await loadJobs()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update job status.'
      toast.error(msg)
    } finally {
      setUpdatingId(null)
    }
  }

  const pendingJobs = jobs.filter(j => j.status === 'pending')
  const confirmedJobs = jobs.filter(j => j.status === 'confirmed' || j.status === 'in-progress')
  const completedJobs = jobs.filter(j => j.status === 'completed')
  const completedCount = completedJobs.length
  const totalEarnings = completedJobs.reduce((sum, j) => sum + (j.amount || j.service?.price || 0), 0)

  return (
    <div className="pt-16 min-h-screen bg-surface-900 flex text-slate-200">
      <Sidebar navItems={navItems} role="provider" />

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-8">

          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-heading font-bold text-white">Provider Hub</h1>
              <p className="text-slate-400 mt-1">Accept jobs, track earnings, and manage your profile.</p>
            </div>
            <div className="flex items-center gap-3 bg-emerald-900/20 border border-emerald-900/50 px-4 py-2 rounded-xl text-emerald-400 font-medium text-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Available for Jobs
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard index={0} title="Total Earnings" value={`₹${totalEarnings.toLocaleString()}`} icon={IndianRupee} color="success" />
            <StatsCard index={1} title="Pending Requests" value={loading ? '...' : String(pendingJobs.length)} icon={CheckSquare} color="warning" />
            <StatsCard index={2} title="Completed Jobs" value={loading ? '...' : String(completedCount)} icon={LayoutDashboard} color="primary" />
            <StatsCard index={3} title="Avg Rating" value="4.8" icon={Star} color="info" />
          </div>

          {/* Overview Tab */}
          {currentTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

              {/* New Job Requests */}
              <section className="bg-surface-800 rounded-3xl p-6 border border-surface-700">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-heading font-bold text-white">New Job Requests</h2>
                  <Badge variant="warning">{pendingJobs.length} Pending</Badge>
                </div>

                {loading ? (
                  <div className="space-y-4">{[1, 2].map(i => <SkeletonCard key={i} />)}</div>
                ) : pendingJobs.length === 0 ? (
                  <div className="text-center py-8 bg-surface-900 rounded-2xl border border-surface-700 border-dashed">
                    <CheckSquare size={32} className="mx-auto text-slate-500 mb-3" />
                    <p className="text-white font-medium mb-1">No pending requests</p>
                    <p className="text-sm text-slate-400">New job requests will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingJobs.map(job => (
                      <div key={job._id} className="bg-surface-900 rounded-2xl p-4 border border-surface-700">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-semibold text-white">{job.service?.title || 'Service'}</h3>
                            <p className="text-xs text-slate-400 mt-1">{job.address}</p>
                            <p className="text-xs text-slate-400">Customer: {job.user?.name || 'N/A'}</p>
                          </div>
                          <span className="font-bold text-primary-400">₹{job.amount || job.service?.price || 0}</span>
                        </div>
                        <p className="text-sm text-slate-300 mb-4 bg-surface-800 p-2 rounded-lg">
                          {new Date(job.scheduledAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })} · {new Date(job.scheduledAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            className="flex-1"
                            loading={updatingId === job._id}
                            onClick={() => handleStatusUpdate(job._id, 'confirmed')}
                          >
                            Accept
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            className="flex-1"
                            loading={updatingId === job._id}
                            onClick={() => handleStatusUpdate(job._id, 'cancelled')}
                          >
                            Decline
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Active Jobs */}
              <section className="bg-surface-800 rounded-3xl p-6 border border-surface-700">
                <h2 className="text-lg font-heading font-bold text-white mb-6">Active Jobs</h2>

                {loading ? (
                  <SkeletonCard />
                ) : confirmedJobs.length === 0 ? (
                  <div className="text-center py-8 bg-surface-900 rounded-2xl border border-surface-700 border-dashed">
                    <p className="text-slate-400 text-sm">No active jobs at the moment.</p>
                  </div>
                ) : (
                  <div className="relative pl-4 space-y-6">
                    <div className="absolute top-2 bottom-2 left-6 w-px bg-surface-700" />
                    {confirmedJobs.map((job, i) => (
                      <div key={job._id} className="relative flex gap-4">
                        <div className={`w-4 h-4 rounded-full mt-1 z-10 border-4 border-surface-800 ${i === 0 ? 'bg-primary-500' : 'bg-surface-600'}`} />
                        <div className={`flex-1 p-4 rounded-xl border ${i === 0 ? 'bg-surface-900 border-primary-900/50' : 'border-surface-700'}`}>
                          <span className={`text-xs font-bold mb-1 block ${i === 0 ? 'text-primary-400' : 'text-slate-500'}`}>
                            {job.status === 'in-progress' ? 'In Progress' : 'Confirmed'} · {new Date(job.scheduledAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <h4 className="font-semibold text-white">{job.service?.title}</h4>
                          <p className="text-sm text-slate-400 mt-1">{job.user?.name} · {new Date(job.scheduledAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</p>
                          {job.status === 'confirmed' && (
                            <Button
                              size="sm"
                              variant="primary"
                              className="mt-3 text-xs"
                              loading={updatingId === job._id}
                              onClick={() => handleStatusUpdate(job._id, 'completed')}
                            >
                              Mark Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* My Jobs Tab */}
          {currentTab === 'jobs' && (
            <div className="space-y-6">
              <h2 className="text-xl font-heading font-bold text-white">All Jobs</h2>
              {loading ? (
                <div className="space-y-4">{[1, 2, 3].map(i => <SkeletonCard key={i} />)}</div>
              ) : jobs.length === 0 ? (
                <div className="text-center py-12 bg-surface-800 rounded-2xl border border-surface-700 border-dashed">
                  <CheckSquare size={32} className="mx-auto text-slate-500 mb-3" />
                  <p className="text-white font-medium mb-1">No jobs yet</p>
                  <p className="text-sm text-slate-400">Jobs assigned to you will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {jobs.map(job => (
                    <div key={job._id} className="bg-surface-800 rounded-2xl p-5 border border-surface-700 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-white">{job.service?.title || 'Service'}</h3>
                        <p className="text-xs text-slate-400 mt-1">{job.address}</p>
                        <p className="text-xs text-slate-400">{new Date(job.scheduledAt).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })} · {new Date(job.scheduledAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-primary-400">₹{job.amount || job.service?.price || 0}</span>
                        <Badge status={job.status}>{job.status}</Badge>
                        {(job.status === 'confirmed' || job.status === 'in-progress') && (
                          <Button
                            size="sm"
                            variant="primary"
                            loading={updatingId === job._id}
                            onClick={() => handleStatusUpdate(job._id, 'completed')}
                          >
                            Complete
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Earnings Tab */}
          {currentTab === 'earnings' && (
            <div className="space-y-6">
              <h2 className="text-xl font-heading font-bold text-white">Earnings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-surface-800 rounded-2xl p-6 border border-surface-700">
                  <p className="text-sm text-slate-400 mb-2">Total Earnings</p>
                  <p className="text-3xl font-bold text-emerald-400">₹{totalEarnings.toLocaleString()}</p>
                </div>
                <div className="bg-surface-800 rounded-2xl p-6 border border-surface-700">
                  <p className="text-sm text-slate-400 mb-2">Jobs Completed</p>
                  <p className="text-3xl font-bold text-white">{completedCount}</p>
                </div>
              </div>
              {completedJobs.length > 0 ? (
                <div className="space-y-4">
                  <h3 className="text-lg font-heading font-semibold text-white">Payment History</h3>
                  {completedJobs.map(job => (
                    <div key={job._id} className="bg-surface-800 rounded-2xl p-5 border border-surface-700 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h4 className="font-semibold text-white">{job.service?.title || 'Service'}</h4>
                        <p className="text-xs text-slate-400 mt-1">{new Date(job.scheduledAt).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      </div>
                      <span className="font-bold text-emerald-400">+ ₹{job.amount || job.service?.price || 0}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-surface-800 rounded-2xl border border-surface-700 border-dashed">
                  <IndianRupee size={32} className="mx-auto text-slate-500 mb-3" />
                  <p className="text-white font-medium mb-1">No earnings yet</p>
                  <p className="text-sm text-slate-400">Complete jobs to start earning.</p>
                </div>
              )}
            </div>
          )}

          {/* Reviews Tab */}
          {currentTab === 'reviews' && (
            <div className="space-y-6">
              <h2 className="text-xl font-heading font-bold text-white">Reviews</h2>
              <div className="text-center py-12 bg-surface-800 rounded-2xl border border-surface-700 border-dashed">
                <Star size={32} className="mx-auto text-slate-500 mb-3" />
                <p className="text-white font-medium mb-1">No reviews yet</p>
                <p className="text-sm text-slate-400">Customer reviews will appear here after completed jobs.</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
