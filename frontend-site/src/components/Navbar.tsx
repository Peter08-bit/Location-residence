import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Home, Building2, Star, BookOpen, Mail, ExternalLink } from 'lucide-react'

const navLinks = [
  { to: '/', label: 'Accueil', icon: Home },
  { to: '/proprietes', label: 'Propriétés', icon: Building2 },
  { to: '/fonctionnalites', label: 'Fonctionnalités', icon: Star },
  { to: '/blog', label: 'Blog', icon: BookOpen },
  { to: '/contact', label: 'Contact', icon: Mail },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled ? 'bg-[#0a0f1e]/95 backdrop-blur-lg shadow-xl shadow-black/30 border-b border-blue-900/20' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/40 group-hover:scale-110 transition-transform">
              <Building2 size={20} className="text-white" />
            </div>
            <div>
              <div className="font-display text-lg font-bold text-white leading-none">Location</div>
              <div className="text-xs text-blue-400 font-semibold tracking-widest uppercase">du Résidence</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                  location.pathname === to
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="http://localhost:3001"
              className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
            >
              <span>Connexion</span>
            </a>
            <a
              href="http://localhost:3001/register"
              className="flex items-center gap-2 btn-primary text-sm"
            >
              <ExternalLink size={14} />
              <span>Louer maintenant</span>
            </a>
          </div>

          {/* Mobile menu btn */}
          <button onClick={() => setOpen(!open)} className="md:hidden p-2 text-slate-300 hover:text-white">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-[#0d1526]/98 backdrop-blur-xl border-t border-blue-900/20 px-4 py-6 space-y-2">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                location.pathname === to
                  ? 'bg-blue-600/20 text-blue-400'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <Icon size={18} />
              <span className="font-medium">{label}</span>
            </Link>
          ))}
          <div className="pt-4 border-t border-blue-900/30 flex flex-col gap-2">
            <a href="http://localhost:3001" className="btn-outline text-center text-sm">Connexion</a>
            <a href="http://localhost:3001/register" className="btn-primary text-center text-sm">Louer maintenant</a>
          </div>
        </div>
      )}
    </nav>
  )
}
