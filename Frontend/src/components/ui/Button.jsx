import { motion } from 'framer-motion'

const variants = {
  primary:   'bg-primary-600 hover:bg-primary-500 text-white shadow-glow-sm hover:shadow-glow',
  secondary: 'bg-surface-700 hover:bg-surface-600 text-white border border-surface-600',
  ghost:     'bg-transparent hover:bg-surface-800 text-primary-400 border border-primary-600 hover:border-primary-400',
  accent:    'bg-accent-500 hover:bg-accent-400 text-surface-900 font-semibold',
  danger:    'bg-danger hover:bg-red-400 text-white',
  outline:   'border border-surface-600 hover:border-primary-500 text-slate-300 hover:text-white bg-transparent',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3.5 text-base rounded-xl',
  xl: 'px-9 py-4 text-lg rounded-2xl',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  icon,
  onClick,
  type = 'button',
  ...props
}) {
  return (
    <motion.button
      type={type}
      whileHover={{ scale: disabled || loading ? 1 : 1.03 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2 font-medium
        transition-all duration-200 cursor-pointer select-none
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : icon ? (
        <span className="flex-shrink-0">{icon}</span>
      ) : null}
      {children}
    </motion.button>
  )
}
