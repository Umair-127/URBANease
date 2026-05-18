const variants = {
  primary:  'bg-primary-900 text-primary-300 border border-primary-700',
  success:  'bg-emerald-900 text-emerald-300 border border-emerald-700',
  danger:   'bg-red-900 text-red-300 border border-red-700',
  warning:  'bg-amber-900 text-amber-300 border border-amber-700',
  info:     'bg-blue-900 text-blue-300 border border-blue-700',
  neutral:  'bg-surface-700 text-slate-300 border border-surface-600',
}

const statusMap = {
  confirmed:   'primary',
  completed:   'success',
  cancelled:   'danger',
  pending:     'warning',
  'in-progress': 'info',
  active:      'success',
  inactive:    'neutral',
}

export default function Badge({ children, variant, status, className = '' }) {
  const v = variant || statusMap[status] || 'neutral'
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[v]} ${className}`}>
      {status && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children || status}
    </span>
  )
}
