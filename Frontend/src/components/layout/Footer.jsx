import { Link } from 'react-router-dom'
import { Zap, Globe, Mail, Phone, MapPin } from 'lucide-react'

const footerLinks = {
  Services: [
    { label: 'Home Cleaning', href: '/services?category=Cleaning' },
    { label: 'Plumbing', href: '/services?category=Plumbing' },
    { label: 'Electrical', href: '/services?category=Electrical' },
    { label: 'AC Repair', href: '/services?category=AC Repair' },
    { label: 'Carpentry', href: '/services?category=Carpentry' },
  ],
  Company: [
    { label: 'About Us', href: '/#about' },
    { label: 'How it Works', href: '/#how-it-works' },
    { label: 'All Services', href: '/services' },
  ],
  'For Providers': [
    { label: 'Join as Provider', href: '/auth?tab=signup&role=provider' },
    { label: 'Provider Dashboard', href: '/provider' },
  ],
}

const socials = [
  { icon: Globe, href: 'https://example.com', label: 'Website' },
  { icon: Globe, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: Globe, href: 'https://github.com', label: 'GitHub' },
]

export default function Footer() {
  return (
    <footer className="bg-surface-900 border-t border-surface-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-8">
        {/* Top */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand col */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-heading font-bold text-xl text-white">
                urban<span className="text-primary-400">Ease</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-5">
              India's most trusted home services platform. Professional, reliable, and affordable.
            </p>
            <div className="flex items-center gap-2">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-primary-600 flex items-center justify-center text-slate-400 hover:text-white transition-all duration-200"
                >
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold text-white mb-4">{title}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-slate-400 hover:text-primary-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact bar */}
        <div className="flex flex-wrap gap-6 py-6 border-t border-b border-surface-700 mb-6">
          {[
            { icon: Mail, text: 'hello@urbanease.in' },
            { icon: Phone, text: '+91 98765 43210' },
            { icon: MapPin, text: 'Mumbai, India' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-sm text-slate-400">
              <Icon size={14} className="text-primary-400" />
              {text}
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} urbanEase. All rights reserved.</p>
          <p>Made with ❤️ in India · MERN Stack</p>
        </div>
      </div>
    </footer>
  )
}
