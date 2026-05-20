import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { Building2, LayoutDashboard, Home, FileText, CreditCard, Bell, User, LogOut, Menu, X, ExternalLink } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Swal from 'sweetalert2'

const navItems = [
  { to: '/app', label: 'Tableau de bord', icon: LayoutDashboard, exact: true },
  { to: '/app/maisons', label: 'Propriétés', icon: Home },
  { to: '/app/locations', label: 'Mes locations', icon: FileText },
  { to: '/app/paiements', label: 'Paiements', icon: CreditCard },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/profil', label: 'Mon profil', icon: User },
]

export default function AppLayout() {
  const { user, logout, notifCount } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    Swal.fire({
      title: 'Déconnexion',
      text: 'Voulez-vous vraiment vous déconnecter ?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Oui, déconnecter',
      cancelButtonText: 'Annuler',
      background: '#0d1526',
      color: '#fff',
      confirmButtonColor: '#dc2626',
    }).then(r => {
      if (r.isConfirmed) { logout(); navigate('/login') }
    })
  }

  return (
    <div className="flex h-screen bg-[#0a0f1e] overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-[#060d1a] border-r border-blue-900/20 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Logo */}
        <div className="p-5 border-b border-blue-900/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center">
              <Building2 size={18} className="text-white" />
            </div>
            <div>
              <div className="font-display text-sm font-bold text-white leading-none">Location</div>
              <div className="text-[10px] text-blue-400 font-semibold tracking-widest uppercase">du Résidence</div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-blue-900/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600/40 to-blue-400/20 rounded-xl flex items-center justify-center text-blue-300 font-bold text-lg border border-blue-500/30">
              {user?.prenom?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-white text-sm font-semibold truncate">{user?.prenom} {user?.nom}</div>
              <div className="text-slate-500 text-xs truncate">{user?.email}</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === 'Notifications' && notifCount > 0 && (
                <span className="ml-auto bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {notifCount > 9 ? '9+' : notifCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t border-blue-900/20 space-y-1">
          <a href="http://localhost:3000" target="_blank" className="sidebar-link text-sm">
            <ExternalLink size={16} /> <span>Voir le site</span>
          </a>
          <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-900/10">
            <LogOut size={18} /> <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-[#060d1a]/80 backdrop-blur border-b border-blue-900/20 flex items-center px-4 gap-4 shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-400 hover:text-white">
            <Menu size={22} />
          </button>
          <div className="flex-1" />
          <NavLink to="/app/notifications" className="relative p-2 text-slate-400 hover:text-white transition-colors">
            <Bell size={20} />
            {notifCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-600 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                {notifCount > 9 ? '9+' : notifCount}
              </span>
            )}
          </NavLink>
          <NavLink to="/app/profil" className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors">
            <div className="w-8 h-8 bg-blue-600/30 border border-blue-500/30 rounded-lg flex items-center justify-center text-blue-300 font-bold text-sm">
              {user?.prenom?.[0]?.toUpperCase()}
            </div>
          </NavLink>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
