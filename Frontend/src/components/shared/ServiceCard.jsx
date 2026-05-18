import { motion } from 'framer-motion'
import { Star, Clock, MapPin, ShoppingCart } from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { useNavigate } from 'react-router-dom'

export default function ServiceCard({ service }) {
  const navigate = useNavigate()
  const { _id, title: name, category, price, rating, reviewCount, duration, image, popular } = service

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      className="bg-surface-800 rounded-2xl border border-surface-700 hover:border-primary-700 hover:shadow-glow-sm overflow-hidden group transition-all duration-300"
    >
      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        <img
          src={image || `https://picsum.photos/seed/${_id}/400/200`}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-900/80 to-transparent" />
        {popular && (
          <div className="absolute top-3 left-3">
            <Badge variant="accent" className="bg-accent-500 text-surface-900 border-0 font-semibold text-xs px-2.5 py-0.5 rounded-full">
              Popular
            </Badge>
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span className="bg-surface-900/80 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full border border-surface-600">
            {category}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <h3 className="font-heading font-semibold text-white text-base leading-snug">{name}</h3>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Star size={12} className="text-accent-500 fill-accent-500" />
            <span className="text-white font-medium">{rating?.toFixed(1) || '4.8'}</span>
            <span>({reviewCount || 0})</span>
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {duration || '60 min'}
          </span>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-xl font-bold text-white">₹{price}</span>
            <span className="text-xs text-slate-500 ml-1">onwards</span>
          </div>
          <Button
            size="sm"
            variant="primary"
            icon={<ShoppingCart size={13} />}
            onClick={() => navigate(`/book/${_id}`)}
          >
            Book Now
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
