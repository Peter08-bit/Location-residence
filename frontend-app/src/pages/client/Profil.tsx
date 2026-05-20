import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { User, Mail, Phone, Save } from 'lucide-react'
import axios from 'axios'
import Swal from 'sweetalert2'

const API = 'http://localhost:5000/api'

export default function Profil() {
  const { user } = useAuth()
  const [form, setForm] = useState({ nom: user?.nom||'', prenom: user?.prenom||'', telephone: '' })
  const [saving, setSaving] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await axios.put(`${API}/auth/profile`, form)
      Swal.fire({ icon:'success', title:'Profil mis à jour !', background:'#0d1526', color:'#fff', confirmButtonColor:'#2563eb' })
    } catch {
      Swal.fire({ icon:'error', title:'Erreur', background:'#0d1526', color:'#fff', confirmButtonColor:'#2563eb' })
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-6 animate-fade-up max-w-2xl">
      <div><h1 className="text-2xl font-display font-bold text-white">Mon profil</h1><p className="text-slate-400 mt-1">Gérez vos informations personnelles</p></div>

      {/* Avatar */}
      <div className="card-dark p-6 flex items-center gap-5">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-600/40 to-blue-400/20 border-2 border-blue-500/30 rounded-2xl flex items-center justify-center text-blue-300 font-bold text-3xl">
          {user?.prenom?.[0]?.toUpperCase()}
        </div>
        <div>
          <div className="text-white text-xl font-semibold font-display">{user?.prenom} {user?.nom}</div>
          <div className="text-slate-400 text-sm">{user?.email}</div>
          <span className={`badge mt-2 inline-block ${user?.role==='ADMIN'?'bg-amber-900/40 text-amber-400':'bg-blue-900/40 text-blue-400'}`}>{user?.role}</span>
        </div>
      </div>

      {/* Form */}
      <div className="card-dark p-6">
        <h2 className="text-white font-semibold mb-5">Modifier mes informations</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 text-sm mb-1.5 block">Nom</label>
              <input value={form.nom} onChange={e=>setForm(f=>({...f,nom:e.target.value}))} className="input-field" />
            </div>
            <div>
              <label className="text-slate-400 text-sm mb-1.5 block">Prénom</label>
              <input value={form.prenom} onChange={e=>setForm(f=>({...f,prenom:e.target.value}))} className="input-field" />
            </div>
          </div>
          <div>
            <label className="text-slate-400 text-sm mb-1.5 block">Téléphone</label>
            <input value={form.telephone} onChange={e=>setForm(f=>({...f,telephone:e.target.value}))} placeholder="+261 34 00 000 00" className="input-field" />
          </div>
          <div>
            <label className="text-slate-400 text-sm mb-1.5 block">Email (non modifiable)</label>
            <input value={user?.email||''} disabled className="input-field opacity-50 cursor-not-allowed" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? '⏳ Sauvegarde...' : <><Save size={16}/> Sauvegarder</>}
          </button>
        </form>
      </div>
    </div>
  )
}
