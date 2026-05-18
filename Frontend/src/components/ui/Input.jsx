import { forwardRef } from 'react'

const Input = forwardRef(function Input(
  { label, error, icon, className = '', type = 'text', hint, ...props },
  ref
) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-slate-300">{label}</label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          type={type}
          className={`
            w-full bg-surface-800 border rounded-xl px-4 py-2.5 text-sm text-white
            placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-600
            transition-all duration-200
            ${error ? 'border-red-500 focus:ring-red-500' : 'border-surface-600 hover:border-surface-500'}
            ${icon ? 'pl-10' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
})

export default Input
