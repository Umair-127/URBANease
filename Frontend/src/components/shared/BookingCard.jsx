import { motion } from 'framer-motion'
import { Calendar, User, ArrowRight } from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { useNavigate } from 'react-router-dom'

export default function BookingCard({ booking }) {
  const navigate = useNavigate()
  const { _id, service, status, scheduledAt, address } = booking

  const dateObj = scheduledAt ? new Date(scheduledAt) : null
  const dateStr = dateObj ? dateObj.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'TBD'
  const timeStr = dateObj ? dateObj.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }) : ''

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="bg-surface-800 rounded-2xl border border-surface-700 hover:border-surface-600 p-4 transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary-900 flex items-center justify-center flex-shrink-0">
            <span className="text-primary-400 text-sm font-bold">{service?.icon || service?.title?.[0] || 'S'}</span>
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white text-sm truncate">{service?.title || 'Service'}</p>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <Calendar size={11} />
                {dateStr}
                {timeStr && ` · ${timeStr}`}
              </span>
              {address && (
                <span className="text-xs text-slate-400 truncate max-w-[150px]">
                  📍 {address}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <Badge status={status} />
          <span className="text-sm font-bold text-white">₹{booking.amount || service?.price || 0}</span>
        </div>
      </div>
      <div className="flex gap-2 mt-3 pt-3 border-t border-surface-700">
        <Button size="sm" variant="ghost" className="flex-1" onClick={() => navigate(`/tracking/${_id}`)}>
          Track
        </Button>
        <Button size="sm" variant="secondary" className="flex-1" icon={<ArrowRight size={13} />} onClick={() => navigate(`/tracking/${_id}`)}>
          Details
        </Button>
      </div>
    </motion.div>
  )
}
