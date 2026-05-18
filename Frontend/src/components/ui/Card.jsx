import { motion } from 'framer-motion'

export default function Card({ children, className = '', hover = true, glow = false, onClick, ...props }) {
  return (
    <motion.div
      whileHover={hover ? { y: -4, boxShadow: '0 12px 40px rgba(0,0,0,0.5)' } : {}}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={`
        bg-surface-800 rounded-2xl border border-surface-700
        ${glow ? 'hover:border-primary-600 hover:shadow-glow-sm' : 'hover:border-surface-600'}
        transition-colors duration-200
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.div>
  )
}
