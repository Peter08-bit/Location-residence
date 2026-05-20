import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { Building2, LayoutDashboard, Home, FileText, CreditCard, Bell, Users, ClipboardList, MessageSquare, BookOpen, LogOut, Menu, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Swal from 'sweetalert2'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/admin/maisons', label: 'Maisons', icon: Home },
  { to: '/admin/demandes', label: 'Demandes', icon: ClipboardList },
  { to: '/admin/locations', label: 'Locations', icon: FileText },
  { to: '/admin/clients', label: 'Clients', icon: Users },
  { to: '/admin/paiements', label: 'Paiements', icon: CreditCard },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/blog', label: 'Blog', icon: BookOpen },
  { to: '/admin/contacts', label: 'Contacts', icon: MessageSquare },
]

export default function AdminLayout() {
  const { user, logout, notifCount } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    Swal.fire({
      title: 'Déconnexion', icon: 'question', showCancelButton: true,
      confirmButtonText: 'Déconnecter', cancelButtonText: 'Annuler',
      background: '#0d1526', color: '#fff', confirmButtonColor: '#dc2626',
    }).then(r => { if (r.isConfirmed) { logout(); navigate('/login') } })
  }

  return (
    <div className="flex h-screen bg-[#0a0f1e] overflow-hidden">
      {sidebarOpen && <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-[#060d1a] border-r border-blue-900/20 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-5 border-b border-blue-900/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center">
              <Building2 size={18} className="text-white" />
            </div>
            <div>
              <div className="font-display text-sm font-bold text-white">Admin Panel</div>
              <div className="text-[10px] text-blue-400 font-semibold uppercase tracking-widest">Location Résidence</div>
            </div>
          </div>
        </div>

        <div className="p-4 border-b border-blue-900/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-600/40 to-amber-400/20 rounded-xl flex items-center justify-center text-amber-300 font-bold text-lg border border-amber-500/30">
              <Shield size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-white text-sm font-semibold truncate">{user?.prenom} {user?.nom}</div>
              <div className="text-amber-400/70 text-xs">Administrateur</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon, exact }) => (
            <NavLink key={to} to={to} end={exact}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === 'Notifications' && notifCount > 0 && (
                <span className="ml-auto bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">{notifCount > 9 ? '9+' : notifCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-blue-900/20">
          <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-900/10">
            <LogOut size={18} /> <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-[#060d1a]/80 backdrop-blur border-b border-blue-900/20 flex items-center px-4 gap-4 shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-400 hover:text-white"><Menu size={22} /></button>
          <div className="text-slate-400 text-sm hidden md:block">Panneau d'administration</div>
          <div className="flex-1" />
          <NavLink to="/admin/notifications" className="relative p-2 text-slate-400 hover:text-white transition-colors">
            <Bell size={20} />
            {notifCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-600 text-white text-[10px] rounded-full flex items-center justify-center font-bold">{notifCount > 9 ? '9+' : notifCount}</span>}
          </NavLink>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  )
}
