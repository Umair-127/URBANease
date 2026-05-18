import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Bell, User, ChevronDown, LogOut, Settings, LayoutDashboard, Zap } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Button from '../ui/Button'

const navLinks = [
  { label: 'Services', href: '/services' },
  { label: 'How it Works', href: '/#how-it-works' },
  { label: 'About', href: '/#about' },
]

export default function Navbar() {
  const [scrolled, setScrolled]     = useState(false)
  const [menuOpen, setMenuOpen]     = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => { 
    setMenuOpen(false)
    setProfileOpen(false)
    setNotifOpen(false)
  }, [location.pathname])

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'provider' ? '/provider' : '/customer'

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? 'bg-surface-900/95 backdrop-blur-xl border-b border-surface-700 shadow-card' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center shadow-glow-sm group-hover:shadow-glow transition-shadow">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-heading font-bold text-xl text-white">
            urban<span className="text-primary-400">Ease</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="text-sm text-slate-400 hover:text-white transition-colors font-medium relative group"
            >
              {link.label}
              <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-primary-500 transition-all duration-200 group-hover:w-full rounded-full" />
            </Link>
          ))}
        </nav>

        {/* Right section */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <div className="relative">
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-surface-700 transition-colors"
                >
                  <Bell size={18} />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent-500 rounded-full" />
                </button>
                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-72 glass rounded-2xl border border-surface-600 shadow-card py-4 px-4 z-50"
                    >
                      <h3 className="text-sm font-semibold text-white mb-3">Notifications</h3>
                      <div className="text-center py-4 bg-surface-900/50 rounded-xl border border-surface-700/50">
                        <Bell size={24} className="mx-auto text-slate-500 mb-2" />
                        <p className="text-sm text-slate-400">No new notifications</p>
                        <p className="text-xs text-slate-500 mt-1">You're all caught up!</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-surface-700 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-primary-600 flex items-center justify-center text-white text-xs font-bold">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm text-white font-medium">{user?.name?.split(' ')[0]}</span>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-52 glass rounded-2xl border border-surface-600 shadow-card py-2 z-50"
                    >
                      <div className="px-3 pb-2 mb-2 border-b border-surface-700">
                        <p className="text-sm font-semibold text-white">{user?.name}</p>
                        <p className="text-xs text-slate-500">{user?.email}</p>
                      </div>
                      {[
                        { icon: LayoutDashboard, label: 'Dashboard', onClick: () => navigate(dashboardPath) },
                        { icon: Settings, label: 'Settings', onClick: () => navigate('/profile') },
                        { icon: LogOut, label: 'Log out', onClick: handleLogout, danger: true },
                      ].map((item) => (
                        <button
                          key={item.label}
                          onClick={() => { item.onClick(); setProfileOpen(false) }}
                          className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                            item.danger ? 'text-red-400 hover:bg-red-900/30' : 'text-slate-300 hover:bg-surface-700 hover:text-white'
                          }`}
                        >
                          <item.icon size={15} />
                          {item.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/auth')}>Log in</Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/auth?tab=signup')}>Get Started</Button>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-surface-700 transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden overflow-hidden bg-surface-900/98 backdrop-blur-xl border-b border-surface-700"
          >
            <nav className="px-4 py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link key={link.href} to={link.href} className="px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-surface-800 rounded-xl transition-colors">
                  {link.label}
                </Link>
              ))}
              <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-surface-700">
                {isAuthenticated ? (
                  <>
                    <Button variant="secondary" onClick={() => navigate(dashboardPath)}>Dashboard</Button>
                    <Button variant="danger" onClick={handleLogout}>Log out</Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" onClick={() => navigate('/auth')}>Log in</Button>
                    <Button variant="primary" onClick={() => navigate('/auth?tab=signup')}>Get Started</Button>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
