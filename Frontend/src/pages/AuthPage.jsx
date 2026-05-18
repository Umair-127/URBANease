import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, User, Briefcase, Zap } from 'lucide-react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'
import { loginUser, registerUser } from '../api/authApi'

export default function AuthPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { login, isAuthenticated, user } = useAuth()

  const initialTab = params.get('tab') === 'signup' ? 'signup' : 'login'
  const initialRole = params.get('role') === 'provider' ? 'provider' : 'customer'

  const [activeTab, setActiveTab] = useState(initialTab)
  const [role, setRole] = useState(initialRole)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', password: '' })

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      const redirect = user.role === 'admin' ? '/admin' : user.role === 'provider' ? '/provider' : '/customer'
      navigate(redirect, { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [activeTab])

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Basic validation
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields')
      return
    }
    if (activeTab === 'signup' && !formData.name) {
      toast.error('Please enter your name')
      return
    }
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      let result
      if (activeTab === 'login') {
        result = await loginUser(formData.email, formData.password)
      } else {
        result = await registerUser(formData.name, formData.email, formData.password, role)
      }

      login(result.user, result.token)
      toast.success(activeTab === 'login' ? `Welcome back, ${result.user.name.split(' ')[0]}!` : 'Account created successfully!')

      // Redirect based on role
      const redirect = result.user.role === 'admin' ? '/admin' : result.user.role === 'provider' ? '/provider' : '/customer'
      navigate(redirect, { replace: true })

    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.error || 'Something went wrong. Please try again.'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <div className="pt-16 min-h-screen flex text-slate-200">
      {/* Left side Image / Brand - Hidden on mobile */}
      <div className="hidden lg:flex flex-1 relative bg-surface-900 border-r border-surface-700 items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1200&q=80')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-hero-gradient opacity-90 mix-blend-multiply" />

        <div className="relative z-10 max-w-lg px-12">
          <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center mb-8 shadow-glow">
            <Zap size={32} className="text-white" />
          </div>
          <h1 className="text-5xl font-heading font-bold text-white mb-6">
            Your home's best friend.
          </h1>
          <p className="text-xl text-slate-300 leading-relaxed">
            Join the fastest growing network of home service professionals and customers discovering a better way to manage home maintenance.
          </p>
        </div>
      </div>

      {/* Right side form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-12 relative bg-surface-900">
        <div className="absolute top-1/4 right-0 w-[40rem] h-[40rem] bg-primary-900/20 blob pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md relative z-10"
        >
          {/* Logo for mobile */}
          <div className="flex lg:hidden items-center justify-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center shadow-glow">
              <Zap size={20} className="text-white" />
            </div>
            <span className="font-heading font-bold text-2xl text-white">urbanEase</span>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-heading font-bold text-white mb-2">
              {activeTab === 'login' ? 'Welcome back' : 'Create an account'}
            </h2>
            <p className="text-slate-400">
              {activeTab === 'login' ? 'Enter your details to access your account.' : 'Sign up to start booking or offering services.'}
            </p>
          </div>

          {/* Form */}
          <div className="bg-surface-800 rounded-3xl p-6 sm:p-8 border border-surface-700 shadow-card">

            {/* Tabs */}
            <div className="flex p-1 bg-surface-900 rounded-xl mb-8 relative">
              {['login', 'signup'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2.5 text-sm font-semibold capitalize rounded-lg transition-colors relative z-10 ${activeTab === tab ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  {tab}
                </button>
              ))}
              <motion.div
                className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-surface-700 rounded-lg shadow"
                animate={{ left: activeTab === 'login' ? 4 : '50%' }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <AnimatePresence mode="wait">
                {activeTab === 'signup' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    className="overflow-hidden space-y-5"
                  >
                    <Input
                      label="Full Name"
                      name="name"
                      placeholder="John Doe"
                      icon={<User size={18} />}
                      value={formData.name}
                      onChange={handleChange}
                    />

                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-300">I want to</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setRole('customer')}
                          className={`flex items-center gap-2 justify-center py-2.5 rounded-xl border transition-colors ${role === 'customer' ? 'border-primary-500 bg-primary-900/30 text-primary-400' : 'border-surface-600 bg-surface-900 text-slate-400 hover:border-surface-500'}`}
                        >
                          <User size={16} /> Book Services
                        </button>
                        <button
                          type="button"
                          onClick={() => setRole('provider')}
                          className={`flex items-center gap-2 justify-center py-2.5 rounded-xl border transition-colors ${role === 'provider' ? 'border-primary-500 bg-primary-900/30 text-primary-400' : 'border-surface-600 bg-surface-900 text-slate-400 hover:border-surface-500'}`}
                        >
                          <Briefcase size={16} /> Offer Services
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <Input
                label="Email Address"
                type="email"
                name="email"
                placeholder="john@example.com"
                icon={<Mail size={18} />}
                value={formData.email}
                onChange={handleChange}
              />

              <Input
                label="Password"
                type="password"
                name="password"
                placeholder="••••••••"
                icon={<Lock size={18} />}
                value={formData.password}
                onChange={handleChange}
              />

              <Button type="submit" loading={loading} className="w-full !mt-8" size="lg">
                {activeTab === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
