import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'
import { Bell, CheckCheck } from 'lucide-react'
import Swal from 'sweetalert2'

const API = 'http://localhost:5000/api'

const typeColors: Record<string,string> = { PAIEMENT:'bg-green-900/40 text-green-400', LOCATION:'bg-blue-900/40 text-blue-400', RAPPEL:'bg-amber-900/40 text-amber-400', SYSTEME:'bg-slate-800 text-slate-400', DEMANDE:'bg-purple-900/40 text-purple-400' }
const typeIcons: Record<string,string> = { PAIEMENT:'💳', LOCATION:'🏠', RAPPEL:'⏰', SYSTEME:'⚙️', DEMANDE:'📋' }

export default function Notifications() {
  const [notifs, setNotifs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { setNotifCount } = useAuth()

  const fetch = () => { setLoading(true); axios.get(`${API}/notifications`).then(r=>{setNotifs(r.data);setLoading(false)}).catch(()=>setLoading(false)) }
  useEffect(()=>{ fetch() },[])

  const markRead = async (id:string) => {
    await axios.put(`${API}/notifications/${id}/lu`).catch(()=>{})
    setNotifs(ns=>ns.map(n=>n.id===id?{...n,lu:true}:n))
    setNotifCount(c=>Math.max(0,c-1))
  }

  const markAll = async () => {
    await axios.put(`${API}/notifications/tout-lu`).catch(()=>{})
    setNotifs(ns=>ns.map(n=>({...n,lu:true})))
    setNotifCount(0)
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-display font-bold text-white">Notifications</h1><p className="text-slate-400 mt-1">{notifs.filter(n=>!n.lu).length} non lue(s)</p></div>
        {notifs.some(n=>!n.lu) && <button onClick={markAll} className="btn-outline text-sm flex items-center gap-2 py-2"><CheckCheck size={15}/> Tout marquer lu</button>}
      </div>
      {loading ? <div className="text-center py-10 text-slate-500">Chargement...</div>
      : notifs.length===0 ? (
        <div className="text-center py-20 card-dark"><Bell size={40} className="text-slate-600 mx-auto mb-3"/><p className="text-slate-400">Aucune notification</p></div>
      ) : (
        <div className="space-y-2">
          {notifs.map((n:any)=>(
            <div key={n.id} onClick={()=>!n.lu&&markRead(n.id)} className={`card-dark p-4 flex items-start gap-4 cursor-pointer transition-all ${!n.lu?'border-blue-500/30 bg-blue-900/5':''}`}>
              <div className="text-2xl shrink-0">{typeIcons[n.type]||'🔔'}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-white font-medium text-sm">{n.titre}</div>
                  <span className={`badge text-xs shrink-0 ${typeColors[n.type]||''}`}>{n.type}</span>
                </div>
                <p className="text-slate-400 text-xs mt-1 leading-relaxed">{n.message}</p>
                <div className="text-slate-600 text-xs mt-2">{new Date(n.createdAt).toLocaleString('fr-FR')}</div>
              </div>
              {!n.lu && <div className="w-2 h-2 rounded-full bg-blue-400 mt-1.5 shrink-0"/>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
