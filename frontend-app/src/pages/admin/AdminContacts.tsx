import { useState, useEffect } from 'react'
import axios from 'axios'
import { MessageSquare, CheckCheck } from 'lucide-react'

const API = 'http://localhost:5000/api'

export default function AdminContacts() {
  const [contacts, setContacts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = () => {
    setLoading(true)
    axios.get(`${API}/contact`).then(r => { setContacts(r.data); setLoading(false) }).catch(() => setLoading(false))
  }
  useEffect(() => { fetch() }, [])

  const markRead = async (id: string) => {
    await axios.put(`${API}/contact/${id}/lu`).catch(() => {})
    setContacts(cs => cs.map(c => c.id === id ? { ...c, lu: true } : c))
  }

  const unreadCount = contacts.filter(c => !c.lu).length

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Messages reçus</h1>
          <p className="text-slate-400 mt-1">{contacts.length} message(s) — {unreadCount} non lu(s)</p>
        </div>
        {unreadCount > 0 && (
          <div className="badge bg-blue-900/50 text-blue-400 text-sm">{unreadCount} nouveau{unreadCount > 1 ? 'x' : ''}</div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-10 text-slate-500">Chargement...</div>
      ) : contacts.length === 0 ? (
        <div className="text-center py-20 card-dark">
          <MessageSquare size={40} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">Aucun message reçu</p>
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.map((c: any) => (
            <div key={c.id} className={`card-dark p-5 transition-all ${!c.lu ? 'border-blue-500/30 bg-blue-900/5' : ''}`}>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${!c.lu ? 'bg-blue-600/30 text-blue-300 border border-blue-500/30' : 'bg-slate-800 text-slate-400'}`}>
                    {c.nom?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <div className="text-white font-semibold">{c.nom}</div>
                    <div className="text-slate-400 text-xs">{c.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-slate-600 text-xs">{new Date(c.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  {!c.lu ? (
                    <button onClick={() => markRead(c.id)} className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors border border-blue-700/50 rounded-lg px-2 py-1">
                      <CheckCheck size={12} /> Marquer lu
                    </button>
                  ) : (
                    <span className="text-xs text-slate-600 flex items-center gap-1"><CheckCheck size={12} /> Lu</span>
                  )}
                </div>
              </div>
              {c.sujet && (
                <div className="text-blue-400 text-sm font-medium mb-2 flex items-center gap-2">
                  <span className="text-blue-500">📌</span> {c.sujet}
                </div>
              )}
              <p className="text-slate-300 text-sm leading-relaxed bg-blue-900/10 rounded-xl p-3">{c.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
