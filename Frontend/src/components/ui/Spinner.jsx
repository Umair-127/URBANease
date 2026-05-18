const sizes = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-[3px]',
  xl: 'w-16 h-16 border-4',
}

export default function Spinner({ size = 'md', className = '', color = 'primary' }) {
  const colorClass = color === 'white' ? 'border-white border-t-transparent' : 'border-primary-500 border-t-transparent'
  return (
    <div
      className={`${sizes[size]} ${colorClass} rounded-full animate-spin ${className}`}
      role="status"
      aria-label="Loading"
    />
  )
}
