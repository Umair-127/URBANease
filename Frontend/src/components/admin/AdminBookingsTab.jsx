import { useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight, Calendar, User, Clock } from 'lucide-react'
import Button from '../ui/Button'
import { SkeletonCard } from '../ui/Skeleton'
import { getAdminBookings, updateBookingStatus } from '../../api/adminApi'
import { toast } from 'react-hot-toast'

const statusColors = {
  pending: 'bg-amber-900/30 text-amber-400 border-amber-800/50',
  confirmed: 'bg-blue-900/30 text-blue-400 border-blue-800/50',
  'in-progress': 'bg-primary-900/30 text-primary-400 border-primary-800/50',
  completed: 'bg-emerald-900/30 text-emerald-400 border-emerald-800/50',
  cancelled: 'bg-red-900/30 text-red-400 border-red-800/50',
}

const allStatuses = ['all', 'pending', 'confirmed', 'in-progress', 'completed', 'cancelled']
const nextActions = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['in-progress', 'cancelled'],
  'in-progress': ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

export default function AdminBookingsTab() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState({ total: 0, pages: 1 })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getAdminBookings({ page, limit: 15, status: statusFilter })
      setBookings(result.data)
      setMeta({ total: result.total, pages: result.pages })
    } catch { toast.error('Failed to load bookings') }
    finally { setLoading(false) }
  }, [page, statusFilter])

  useEffect(() => { load() }, [load])

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await updateBookingStatus(bookingId, newStatus)
      toast.success(`Status updated to ${newStatus}`)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    }
  }

  return (
    <div className="space-y-6">
      {/* Status Filters */}
      <div className="flex gap-2 flex-wrap">
        {allStatuses.map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1) }}
            className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-colors ${statusFilter === s ? 'bg-primary-600 text-white' : 'bg-surface-800 text-slate-400 border border-surface-600 hover:text-white'}`}
          >{s}</button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="bg-surface-800 rounded-2xl border border-surface-700 overflow-hidden">
        {loading ? <div className="p-6"><SkeletonCard /></div> : bookings.length === 0 ? (
          <div className="text-center py-16 text-slate-400">No bookings found for this filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-400 uppercase bg-surface-900 border-b border-surface-700">
                <tr>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Scheduled</th>
                  <th className="px-4 py-3">Address</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-700">
                {bookings.map(b => {
                  const actions = nextActions[b.status] || []
                  return (
                    <tr key={b._id} className="hover:bg-surface-900/50 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-white font-medium">{b.service?.title || 'Unknown'}</p>
                          <p className="text-xs text-slate-500">{b.service?.category} • ₹{b.service?.price}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <User size={14} className="text-slate-500" />
                          <div>
                            <p className="text-white text-sm">{b.user?.name || 'N/A'}</p>
                            <p className="text-xs text-slate-500">{b.user?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Calendar size={13} className="text-slate-500" />
                          <span className="text-xs">{b.scheduledAt ? new Date(b.scheduledAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500 mt-0.5">
                          <Clock size={12} />
                          <span className="text-xs">{b.scheduledAt ? new Date(b.scheduledAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs max-w-[200px] truncate">{b.address}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusColors[b.status]}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {actions.length > 0 ? (
                          <div className="flex gap-1.5 justify-end">
                            {actions.map(a => (
                              <button key={a} onClick={() => handleStatusChange(b._id, a)}
                                className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors ${
                                  a === 'cancelled' ? 'text-red-400 bg-red-900/20 hover:bg-red-900/40' : 'text-primary-300 bg-primary-900/20 hover:bg-primary-900/40'
                                }`}
                              >{a}</button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-600">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {meta.pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-surface-700">
            <span className="text-xs text-slate-500">{meta.total} bookings total</span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)} icon={<ChevronLeft size={14} />}>Prev</Button>
              <span className="text-sm text-slate-300 flex items-center px-2">{page} / {meta.pages}</span>
              <Button variant="ghost" size="sm" disabled={page >= meta.pages} onClick={() => setPage(p => p + 1)} icon={<ChevronRight size={14} />}>Next</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
