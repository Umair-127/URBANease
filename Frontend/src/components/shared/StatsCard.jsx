import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'

export default function StatsCard({ title, value, icon: Icon, trend, trendValue, color = 'primary', index = 0 }) {
  const colorMap = {
    primary: { bg: 'bg-primary-900/50', icon: 'text-primary-400', border: 'border-primary-800' },
    success: { bg: 'bg-emerald-900/50', icon: 'text-emerald-400', border: 'border-emerald-800' },
    warning: { bg: 'bg-amber-900/50', icon: 'text-amber-400', border: 'border-amber-800' },
    info:    { bg: 'bg-blue-900/50', icon: 'text-blue-400', border: 'border-blue-800' },
    danger:  { bg: 'bg-red-900/50', icon: 'text-red-400', border: 'border-red-800' },
  }
  const c = colorMap[color] || colorMap.primary

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -3 }}
      className={`bg-surface-800 rounded-2xl p-5 border ${c.border} flex items-start gap-4`}
    >
      <div className={`p-2.5 rounded-xl ${c.bg}`}>
        <Icon size={20} className={c.icon} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-heading font-bold text-white mt-0.5">{value}</p>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 mt-1 text-xs ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            <span>{Math.abs(trend)}% {trendValue || 'vs last month'}</span>
          </div>
        )}
      </div>
    </motion.div>
  )
}
