import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, Droplet, Zap, Sparkles, Wind, ArrowRight, Star, ShieldCheck, CalendarCheck, Home, CheckCircle2, Bug, Hammer, Paintbrush, Navigation, X } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

const categories = [
  { name: 'Plumbing', icon: Droplet, color: 'text-blue-400', bg: 'bg-blue-900/40' },
  { name: 'Electrical', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-900/40' },
  { name: 'Cleaning', icon: Sparkles, color: 'text-emerald-400', bg: 'bg-emerald-900/40' },
  { name: 'AC Repair', icon: Wind, color: 'text-cyan-400', bg: 'bg-cyan-900/40' },
  { name: 'Pest Control', icon: Bug, color: 'text-orange-400', bg: 'bg-orange-900/40' },
  { name: 'Carpentry', icon: Hammer, color: 'text-amber-400', bg: 'bg-amber-900/40' },
  { name: 'Painting', icon: Paintbrush, color: 'text-pink-400', bg: 'bg-pink-900/40' },
  { name: 'Home Repairs', icon: Home, color: 'text-violet-400', bg: 'bg-violet-900/40' },
]

const serviceSuggestions = [
  'AC Repair', 'AC Service', 'Deep Cleaning', 'Bathroom Cleaning',
  'Plumbing', 'Pipe Repair', 'Electrician', 'Wiring',
  'Pest Control', 'Termite Treatment', 'Carpentry', 'Painting',
  'Home Repairs', 'Fan Installation', 'Water Purifier',
]

const locationSuggestions = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai',
  'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Lucknow',
  'Noida', 'Gurgaon', 'Andheri', 'Bandra', 'Koramangala',
]

const steps = [
  { title: 'Select Service', desc: 'Choose from a variety of professional home services.', icon: Search },
  { title: 'Book Appointment', desc: 'Pick a date and time that works best for you.', icon: CalendarCheck },
  { title: 'Get Service', desc: 'Our verified professional will arrive and complete the job.', icon: Home },
]

const professionals = [
  { id: 1, name: 'Rahul Sharma', skill: 'Expert Plumber', rating: 4.9, jobs: 340, image: 'https://images.unsplash.com/photo-1543165365-ea93eb9d5924?w=400&q=80' },
  { id: 2, name: 'Amit Patel', skill: 'AC Technician', rating: 4.8, jobs: 215, image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80' },
  { id: 3, name: 'Sanjay Kumar', skill: 'Master Electrician', rating: 5.0, jobs: 450, image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&q=80' },
  { id: 4, name: 'Priya Singh', skill: 'Deep Cleaning', rating: 4.7, jobs: 180, image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80' },
]

const testimonials = [
  { id: 1, name: 'Neha Gupta', text: 'Amazing service! The plumber was very knowledgeable and fixed my sink in under 20 minutes.', rating: 5, role: 'Customer in Mumbai' },
  { id: 2, name: 'Vikram Singh', text: 'I always use urbanEase for home cleaning. Very reliable, polite, and they do fantastic work.', rating: 5, role: 'Customer in Delhi' },
  { id: 3, name: 'Anjali Verma', text: 'Booking was so easy and the electrician arrived right on time. Highly recommended!', rating: 4.5, role: 'Customer in Bangalore' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const routerLocation = useLocation()
  const [service, setService] = useState('')
  const [location, setLocation] = useState('')
  const [showServiceSuggestions, setShowServiceSuggestions] = useState(false)
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false)
  const [detectingLocation, setDetectingLocation] = useState(false)
  const serviceRef = useRef(null)
  const locationRef = useRef(null)

  // Handle hash scrolling for #about and #how-it-works
  useEffect(() => {
    if (routerLocation.hash) {
      setTimeout(() => {
        const id = routerLocation.hash.replace('#', '')
        const element = document.getElementById(id)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' })
        }
      }, 100)
    }
  }, [routerLocation])

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (serviceRef.current && !serviceRef.current.contains(e.target)) setShowServiceSuggestions(false)
      if (locationRef.current && !locationRef.current.contains(e.target)) setShowLocationSuggestions(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredServiceSuggestions = serviceSuggestions.filter(s =>
    s.toLowerCase().includes(service.toLowerCase())
  ).slice(0, 6)

  const filteredLocationSuggestions = locationSuggestions.filter(l =>
    l.toLowerCase().includes(location.toLowerCase())
  ).slice(0, 6)

  const handleDetectLocation = () => {
    if (!navigator.geolocation) return
    setDetectingLocation(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`)
          const data = await resp.json()
          const city = data.address?.city || data.address?.town || data.address?.village || data.address?.state || ''
          if (city) setLocation(city)
        } catch { /* silently fail */ }
        setDetectingLocation(false)
      },
      () => setDetectingLocation(false),
      { timeout: 8000 }
    )
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (service.trim()) params.set('query', service.trim())
    if (location.trim()) params.set('loc', location.trim())
    navigate(`/services${params.toString() ? '?' + params.toString() : ''}`)
  }

  return (
    <div className="pt-16 bg-surface-900 text-slate-200">
      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-[85vh] flex items-center bg-gradient-to-br from-surface-900 via-[#1e1b4b] to-surface-900">
        <div className="absolute top-0 right-0 w-[40vw] h-[40vw] bg-primary-900/30 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] bg-accent-900/20 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full py-16 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <Badge variant="primary" className="mb-6 mx-auto inline-flex px-4 py-1.5 text-sm">
                <ShieldCheck size={16} className="mr-2" /> 100% Verified Professionals
              </Badge>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-heading font-bold text-white leading-tight mb-6 tracking-tight">
                Book Trusted Home<br className="hidden sm:block" /> Services <span className="gradient-text border-b-2 border-primary-500 pb-2">Instantly</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto font-light">
                Your one-stop solution to find reliable, background-checked professionals for all your home maintenance needs.
              </p>

              {/* Search Bar (Service + Location) */}
              <form onSubmit={handleSearch} className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center gap-3 bg-surface-800/80 backdrop-blur-xl p-3 rounded-3xl sm:rounded-full border border-surface-600 shadow-card relative">
                {/* Service Input */}
                <div className="flex-1 flex items-center border-b sm:border-b-0 sm:border-r border-surface-600 px-4 py-2 w-full relative" ref={serviceRef}>
                  <Search size={20} className="text-slate-400 mr-3 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="E.g. AC Repair, Cleaning..."
                    className="w-full bg-transparent border-none focus:outline-none text-white placeholder:text-slate-500"
                    value={service}
                    onChange={(e) => { setService(e.target.value); setShowServiceSuggestions(true) }}
                    onFocus={() => setShowServiceSuggestions(true)}
                  />
                  {service && (
                    <button type="button" onClick={() => setService('')} className="text-slate-500 hover:text-white ml-2 flex-shrink-0">
                      <X size={16} />
                    </button>
                  )}
                  {/* Service Suggestions Dropdown */}
                  <AnimatePresence>
                    {showServiceSuggestions && service.length > 0 && filteredServiceSuggestions.length > 0 && (
                      <motion.ul
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute top-full left-0 right-0 mt-2 bg-surface-800 border border-surface-600 rounded-2xl shadow-xl overflow-hidden z-50"
                      >
                        {filteredServiceSuggestions.map(s => (
                          <li key={s}>
                            <button
                              type="button"
                              className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-primary-900/30 hover:text-white transition-colors flex items-center gap-2"
                              onClick={() => { setService(s); setShowServiceSuggestions(false) }}
                            >
                              <Search size={14} className="text-slate-500" /> {s}
                            </button>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>

                {/* Location Input */}
                <div className="flex-1 flex items-center px-4 py-2 w-full relative" ref={locationRef}>
                  <MapPin size={20} className="text-slate-400 mr-3 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Your Location..."
                    className="w-full bg-transparent border-none focus:outline-none text-white placeholder:text-slate-500"
                    value={location}
                    onChange={(e) => { setLocation(e.target.value); setShowLocationSuggestions(true) }}
                    onFocus={() => setShowLocationSuggestions(true)}
                  />
                  {location ? (
                    <button type="button" onClick={() => setLocation('')} className="text-slate-500 hover:text-white ml-2 flex-shrink-0">
                      <X size={16} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      title="Detect my location"
                      onClick={handleDetectLocation}
                      disabled={detectingLocation}
                      className="text-primary-400 hover:text-primary-300 ml-2 flex-shrink-0 transition-colors disabled:opacity-50"
                    >
                      <Navigation size={16} className={detectingLocation ? 'animate-pulse' : ''} />
                    </button>
                  )}
                  {/* Location Suggestions Dropdown */}
                  <AnimatePresence>
                    {showLocationSuggestions && filteredLocationSuggestions.length > 0 && (
                      <motion.ul
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute top-full left-0 right-0 mt-2 bg-surface-800 border border-surface-600 rounded-2xl shadow-xl overflow-hidden z-50"
                      >
                        {filteredLocationSuggestions.map(l => (
                          <li key={l}>
                            <button
                              type="button"
                              className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-primary-900/30 hover:text-white transition-colors flex items-center gap-2"
                              onClick={() => { setLocation(l); setShowLocationSuggestions(false) }}
                            >
                              <MapPin size={14} className="text-slate-500" /> {l}
                            </button>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>

                <Button type="submit" size="lg" className="w-full sm:w-auto rounded-2xl sm:rounded-full whitespace-nowrap">
                  Find Services
                </Button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-surface-900 border-t border-surface-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-white mb-4">Explore Categories</h2>
            <p className="text-slate-400">Discover a wide range of services tailored to your needs.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                onClick={() => navigate(`/services?category=${cat.name}`)}
              >
                <Card className="p-6 text-center group cursor-pointer hover:border-primary-500 overflow-hidden flex flex-col items-center justify-center">
                  <div className={`w-16 h-16 rounded-2xl ${cat.bg} flex items-center justify-center mb-4 transition-transform group-hover:scale-110 group-hover:rotate-3`}>
                    <cat.icon size={28} className={cat.color} />
                  </div>
                  <h3 className="font-semibold text-white group-hover:text-primary-300 transition-colors">{cat.name}</h3>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold text-white mb-4">How it works</h2>
            <p className="text-slate-400">Get your home sorted in three simple steps.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-[40px] left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-surface-700 via-primary-500 to-surface-700" />
            
            {steps.map((step, i) => (
              <motion.div key={step.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.2 }} className="relative z-10 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-surface-900 border-4 border-surface-800 flex items-center justify-center mb-6 shadow-glow-sm relative">
                  <step.icon size={32} className="text-primary-400" />
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent-500 flex items-center justify-center text-surface-900 font-bold border-4 border-surface-900">
                    {i + 1}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                <p className="text-slate-400">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Professionals */}
      <section className="py-20 bg-surface-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
           <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-12">
            <div>
              <h2 className="text-3xl font-heading font-bold text-white mb-2">Featured Professionals</h2>
              <p className="text-slate-400">Highly rated heroes ready to un-complicate your life.</p>
            </div>
            <Button variant="ghost" icon={<ArrowRight size={16} />} className="flex-row-reverse" onClick={() => navigate('/services')}>View All</Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {professionals.map((pro, i) => (
              <motion.div key={pro.id} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Card className="overflow-hidden border border-surface-700 hover:border-primary-600 transition-colors p-5">
                  <div className="relative mb-5 inline-block">
                    <img src={pro.image} alt={pro.name} className="w-24 h-24 rounded-full object-cover border-4 border-surface-700" />
                    <div className="absolute bottom-0 right-0 bg-emerald-500 w-5 h-5 rounded-full border-2 border-surface-800 flex items-center justify-center">
                      <CheckCircle2 size={12} className="text-white" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">{pro.name}</h3>
                  <p className="text-sm font-medium text-primary-400 mb-4">{pro.skill}</p>
                  
                  <div className="flex items-center justify-between text-sm text-slate-400 pt-4 border-t border-surface-700/50">
                    <span className="flex items-center gap-1.5"><Star size={16} className="text-accent-500 fill-accent-500" /> {pro.rating}</span>
                    <span>{pro.jobs} Jobs</span>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-surface-800 border-t border-surface-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold text-white mb-4">What Our Clients Say</h2>
            <p className="text-slate-400">Don't just take our word for it.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {testimonials.map((test, i) => (
                <motion.div key={test.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}>
                  <Card className="p-8 h-full bg-surface-900 border-surface-700 flex flex-col">
                    <div className="flex gap-1 mb-6 text-accent-500">
                      {[...Array(5)].map((_, idx) => (
                        <Star key={idx} size={18} className={idx < Math.floor(test.rating) ? 'fill-accent-500' : ''} />
                      ))}
                    </div>
                    <p className="text-slate-300 italic mb-8 flex-1 text-lg">"{test.text}"</p>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary-900 flex items-center justify-center text-primary-300 font-bold text-xl">
                        {test.name[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-white leading-tight">{test.name}</h4>
                        <p className="text-xs text-slate-500 mt-1">{test.role}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
             ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary-900/30" />
        <div className="absolute inset-0 bg-hero-gradient opacity-90" />
        
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-white mb-6">Ready to upgrade your home?</h2>
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">Join thousands of satisfied customers who trust us with their home service needs.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="xl" onClick={() => navigate('/services')} className="w-full sm:w-auto">Book a Service Now</Button>
            <Button size="xl" variant="outline" onClick={() => navigate('/auth?tab=signup&role=provider')} className="w-full sm:w-auto">Become a Professional</Button>
          </div>
        </div>
      </section>
      
      {/* Note: The main layout already wraps LandingPage inside <main> and places <Footer /> below it, so Footer is automatically present globally. */}
    </div>
  )
}

function Badge({ children, className = '', variant = 'primary' }) {
  const variants = {
    primary: 'bg-primary-900/50 text-primary-300 border border-primary-700/50',
  }
  return <span className={`inline-flex items-center rounded-full ${variants[variant]} ${className}`}>{children}</span>
}
