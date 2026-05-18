import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Filter, Search, X, AlertCircle, MapPin } from 'lucide-react'
import ServiceCard from '../components/shared/ServiceCard'
import { SkeletonCard } from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import { useSearchParams } from 'react-router-dom'
import { fetchServices } from '../api/servicesApi'

const categories = ['All', 'Plumbing', 'Electrical', 'Cleaning', 'AC Repair', 'Painting', 'Pest Control', 'Carpentry', 'Landscaping', 'Home Repairs', 'Security', 'Other']

export default function ServiceListing() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('query') || ''
  const initialLocation = searchParams.get('loc') || ''
  const initialCategory = searchParams.get('category') || 'All'

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState(initialQuery)
  const [locationInput, setLocationInput] = useState(initialLocation)
  const [selectedCat, setSelectedCat] = useState(initialCategory)
  const [services, setServices] = useState([])
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  // Sync selectedCat when URL category param changes (e.g. from landing page category click)
  useEffect(() => {
    const urlCat = searchParams.get('category') || 'All'
    setSelectedCat(urlCat)
  }, [searchParams])

  const loadServices = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchServices({
        category: selectedCat !== 'All' ? selectedCat : undefined,
        search: searchParams.get('query') || undefined,
        location: searchParams.get('loc') || undefined,
      })
      setServices(result.data)
    } catch (err) {
      console.error('Failed to fetch services:', err)
      setError('Failed to load services. Please try again.')
      setServices([])
    } finally {
      setLoading(false)
    }
  }, [selectedCat, searchParams])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = {}
    if (query.trim()) params.query = query.trim()
    if (locationInput.trim()) params.loc = locationInput.trim()
    if (selectedCat !== 'All') params.category = selectedCat
    setSearchParams(params)
  }

  const clearSearch = () => {
    setQuery('')
    setLocationInput('')
    setSelectedCat('All')
    setSearchParams({})
  }

  const clearField = (field) => {
    const params = Object.fromEntries(searchParams.entries())
    delete params[field]
    if (field === 'query') setQuery('')
    if (field === 'loc') setLocationInput('')
    if (field === 'category') setSelectedCat('All')
    setSearchParams(params)
  }

  const handleCategoryClick = (cat) => {
    setSelectedCat(cat)
    setMobileFilterOpen(false)
    const params = Object.fromEntries(searchParams.entries())
    if (cat === 'All') {
      delete params.category
    } else {
      params.category = cat
    }
    setSearchParams(params)
  }

  const currentQuery = searchParams.get('query') || ''
  const currentLocation = searchParams.get('loc') || ''
  const currentCategory = searchParams.get('category') || ''
  const hasActiveFilters = currentQuery || currentLocation || currentCategory

  return (
    <div className="pt-20 lg:pt-24 min-h-screen bg-surface-900">
      {/* Mobile filter drawer backdrop */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileFilterOpen(false)} />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        {/* Header & Search */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-heading font-bold text-white mb-4">Book Services</h1>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-3xl">
            {/* Service search input */}
            <div className="relative flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Search size={18} /></span>
              <input
                type="text"
                placeholder="Search for 'AC Repair' or 'Cleaning'..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-surface-800 border border-surface-600 rounded-xl py-3 pl-11 pr-10 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500 focus:outline-none focus:border-primary-500 transition-colors"
              />
              {query && (
                <button type="button" onClick={() => { setQuery(''); clearField('query'); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              )}
            </div>
            {/* Location input */}
            <div className="relative flex-1 sm:max-w-[240px]">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><MapPin size={18} /></span>
              <input
                type="text"
                placeholder="Location..."
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                className="w-full bg-surface-800 border border-surface-600 rounded-xl py-3 pl-11 pr-10 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500 focus:outline-none focus:border-primary-500 transition-colors"
              />
              {locationInput && (
                <button type="button" onClick={() => { setLocationInput(''); clearField('loc'); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              )}
            </div>
            <Button type="submit" variant="primary" className="hidden sm:flex shrink-0">Search</Button>
            <Button type="button" variant="secondary" className="lg:hidden" onClick={() => setMobileFilterOpen(true)} icon={<Filter size={18} />}>
              Filters
            </Button>
          </form>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="text-xs text-slate-500">Active filters:</span>
              {currentQuery && (
                <span className="inline-flex items-center gap-1.5 text-xs bg-primary-900/30 text-primary-300 border border-primary-800/50 px-2.5 py-1 rounded-full">
                  <Search size={11} /> "{currentQuery}"
                  <button onClick={() => clearField('query')} className="ml-0.5 hover:text-white"><X size={12} /></button>
                </span>
              )}
              {currentLocation && (
                <span className="inline-flex items-center gap-1.5 text-xs bg-emerald-900/30 text-emerald-300 border border-emerald-800/50 px-2.5 py-1 rounded-full">
                  <MapPin size={11} /> {currentLocation}
                  <button onClick={() => clearField('loc')} className="ml-0.5 hover:text-white"><X size={12} /></button>
                </span>
              )}
              {currentCategory && (
                <span className="inline-flex items-center gap-1.5 text-xs bg-accent-900/30 text-accent-300 border border-accent-800/50 px-2.5 py-1 rounded-full">
                  {currentCategory}
                  <button onClick={() => clearField('category')} className="ml-0.5 hover:text-white"><X size={12} /></button>
                </span>
              )}
              <button onClick={clearSearch} className="text-xs text-slate-500 hover:text-white underline ml-1">Clear all</button>
            </div>
          )}
        </div>

        {/* Content Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">

          {/* Sidebar / Filters */}
          <aside className={`
            fixed lg:static top-0 left-0 h-full lg:h-auto w-64 lg:w-56 bg-surface-800 lg:bg-transparent z-50 p-6 lg:p-0 border-r border-surface-700 lg:border-none
            transition-transform duration-300 ${mobileFilterOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}>
            <div className="flex items-center justify-between mb-6 lg:hidden">
              <h2 className="text-lg font-heading font-bold text-white">Filters</h2>
              <button onClick={() => setMobileFilterOpen(false)}><X size={20} className="text-slate-400" /></button>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-4">Categories</h3>
              <ul className="space-y-1">
                {categories.map(cat => (
                  <li key={cat}>
                    <button
                      onClick={() => handleCategoryClick(cat)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCat === cat ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white hover:bg-surface-800'}`}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Grid */}
          <main className="flex-1 w-full relative min-h-[400px]">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => <SkeletonCard key={i} />)}
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center p-12 text-center bg-surface-800 rounded-3xl border border-red-900/50 border-dashed">
                <AlertCircle size={48} className="text-red-500 mb-4" />
                <h3 className="text-xl font-heading font-medium text-white mb-2">Failed to Load</h3>
                <p className="text-slate-400 mb-6">{error}</p>
                <Button variant="primary" onClick={loadServices}>Retry</Button>
              </div>
            ) : services.length > 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {services.map((service, i) => (
                  <motion.div key={service._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <ServiceCard service={service} />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 text-center bg-surface-800 rounded-3xl border border-surface-700 border-dashed h-full">
                <Search size={48} className="text-surface-600 mb-4" />
                <h3 className="text-xl font-heading font-medium text-white mb-2">No services found</h3>
                <p className="text-slate-400">Try adjusting your filters or search query.</p>
                <Button variant="ghost" onClick={clearSearch} className="mt-6">Clear Selection</Button>
              </div>
            )}
          </main>

        </div>
      </div>
    </div>
  )
}
