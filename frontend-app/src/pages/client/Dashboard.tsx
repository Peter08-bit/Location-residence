import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Home, FileText, CreditCard, Bell, ArrowRight, Clock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import axios from 'axios'

const API = 'http://localhost:5000/api'

export default function Dashboard() {
  const { user } = useAuth()
  const [locations, setLocations] = useState<any[]>([])
  const [notifs, setNotifs] = useState<any[]>([])

  useEffect(() => {
    axios.get(`${API}/locations/mes-locations`).then(r => setLocations(r.data)).catch(() => {})
    axios.get(`${API}/notifications`).then(r => setNotifs(r.data.slice(0, 5))).catch(() => {})
  }, [])

  const activeLocation = locations.find(l => l.statut === 'ACTIVE')
  const pendingLocation = locations.find(l => l.statut === 'EN_ATTENTE')

  const daysLeft = activeLocation
    ? Math.max(0, Math.ceil((new Date(activeLocation.dateFin).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null

  const stats = [
    { icon: Home, label: 'Maisons disponibles', value: '—', sub: 'Voir le catalogue', to: '/app/maisons', color: 'blue' },
    { icon: FileText, label: 'Mes locations', value: locations.length, sub: `${locations.filter(l => l.statut === 'ACTIVE').length} active(s)`, to: '/app/locations', color: 'green' },
    { icon: CreditCard, label: 'Paiements', value: '—', sub: 'Voir l\'historique', to: '/app/paiements', color: 'purple' },
    { icon: Bell, label: 'Notifications', value: notifs.filter(n => !n.lu).length, sub: 'non lues', to: '/app/notifications', color: 'amber' },
  ]

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-600/20 text-blue-400',
    green: 'bg-green-600/20 text-green-400',
    purple: 'bg-purple-600/20 text-purple-400',
    amber: 'bg-amber-600/20 text-amber-400',
  }

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Welcome */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
            Bonjour, <span className="gradient-text">{user?.prenom}</span> 👋
          </h1>
          <p className="text-slate-400 mt-1">Bienvenue sur votre espace de gestion de location</p>
        </div>
        <Link to="/app/maisons" className="btn-primary flex items-center gap-2 shrink-0">
          <Home size={16} /> Explorer les maisons
        </Link>
      </div>

      {/* Active lease alert */}
      {activeLocation && (
        <div className={`card-dark p-5 flex items-center gap-4 border-l-4 ${daysLeft !== null && daysLeft <= 3 ? 'border-l-red-500 bg-red-900/10' : 'border-l-blue-500'}`}>
          <Clock size={24} className={daysLeft !== null && daysLeft <= 3 ? 'text-red-400' : 'text-blue-400'} />
          <div className="flex-1">
            <div className="text-white font-semibold">{activeLocation.maison?.titre}</div>
            <div className={`text-sm ${daysLeft !== null && daysLeft <= 3 ? 'text-red-400' : 'text-slate-400'}`}>
              {daysLeft !== null && daysLeft <= 3
                ? `⚠️ Attention ! Il ne reste que ${daysLeft} jour(s) avant l'expiration de votre contrat.`
                : `Contrat actif — expire dans ${daysLeft} jour(s) (${new Date(activeLocation.dateFin).toLocaleDateString('fr-FR')})`
              }
            </div>
          </div>
          <Link to="/app/locations" className="btn-outline text-sm py-2 px-4 shrink-0">Gérer</Link>
        </div>
      )}

      {pendingLocation && !activeLocation && (
        <div className="card-dark p-5 flex items-center gap-4 border-l-4 border-l-amber-500 bg-amber-900/10">
          <Clock size={24} className="text-amber-400" />
          <div className="flex-1">
            <div className="text-white font-semibold">Demande en attente</div>
            <div className="text-amber-400 text-sm">Votre demande pour "{pendingLocation.maison?.titre}" est en cours de traitement par l'administrateur.</div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, sub, to, color }) => (
          <Link key={to} to={to} className="card-dark p-5 flex items-center gap-4 group hover:-translate-y-1 transition-transform">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${colorMap[color]}`}>
              <Icon size={22} />
            </div>
            <div className="min-w-0">
              <div className="text-2xl font-bold text-white">{value}</div>
              <div className="text-xs text-slate-400 truncate">{label}</div>
              <div className="text-xs text-slate-500 truncate">{sub}</div>
            </div>
            <ArrowRight size={16} className="ml-auto text-slate-600 group-hover:text-slate-400 transition-colors shrink-0" />
          </Link>
        ))}
      </div>

      {/* Recent notifications */}
      <div className="card-dark p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-lg">Notifications récentes</h2>
          <Link to="/app/notifications" className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1">Voir tout <ArrowRight size={14}/></Link>
        </div>
        {notifs.length === 0 ? (
          <p className="text-slate-500 text-center py-6">Aucune notification pour le moment</p>
        ) : (
          <div className="space-y-3">
            {notifs.map((n: any) => (
              <div key={n.id} className={`flex items-start gap-3 p-3 rounded-xl transition-colors ${n.lu ? 'opacity-60' : 'bg-blue-900/10'}`}>
                <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${n.lu ? 'bg-slate-600' : 'bg-blue-400'}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-white text-sm font-medium">{n.titre}</div>
                  <div className="text-slate-400 text-xs mt-0.5 truncate">{n.message}</div>
                </div>
                <div className="text-slate-600 text-xs shrink-0">{new Date(n.createdAt).toLocaleDateString('fr-FR')}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
