import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Clock, RotateCcw, MapPin } from 'lucide-react'
import axios from 'axios'
import Swal from 'sweetalert2'

const API = 'http://localhost:5000/api'

const statutColors: Record<string,string> = {
  EN_ATTENTE:'bg-amber-900/40 text-amber-400', ACTIVE:'bg-green-900/40 text-green-400',
  APPROUVEE:'bg-blue-900/40 text-blue-400', TERMINEE:'bg-slate-800 text-slate-400',
  ANNULEE:'bg-red-900/40 text-red-400', EXPIREE:'bg-red-900/40 text-red-400',
}

export default function MesLocations() {
  const [locations, setLocations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = () => { setLoading(true); axios.get(`${API}/locations/mes-locations`).then(r=>{setLocations(r.data);setLoading(false)}).catch(()=>setLoading(false)) }
  useEffect(()=>{ fetch() },[])

  const handleRenouveler = async (loc: any) => {
    const { value: date } = await Swal.fire({
      title: 'Renouveler le contrat',
      input: 'date',
      inputLabel: 'Nouvelle date de fin',
      showCancelButton: true,
      confirmButtonText: 'Renouveler',
      background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb',
      inputAttributes: { min: new Date().toISOString().split('T')[0] }
    })
    if (!date) return
    try {
      await axios.post(`${API}/locations/${loc.id}/renouveler`, { nouvelleDate: date })
      Swal.fire({ icon:'success', title:'Contrat renouvelé !', background:'#0d1526', color:'#fff', confirmButtonColor:'#2563eb' })
      fetch()
    } catch (err: any) {
      Swal.fire({ icon:'error', title:'Erreur', text: err.response?.data?.error||'Erreur', background:'#0d1526', color:'#fff', confirmButtonColor:'#2563eb' })
    }
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">Mes locations</h1>
        <p className="text-slate-400 mt-1">Historique et gestion de vos contrats</p>
      </div>
      {loading ? <div className="text-center py-10 text-slate-500">Chargement...</div>
      : locations.length === 0 ? (
        <div className="text-center py-20 card-dark">
          <div className="text-5xl mb-3">📋</div>
          <p className="text-slate-400">Vous n'avez aucune location.</p>
          <Link to="/app/maisons" className="btn-primary mt-4 inline-block text-sm">Explorer les maisons</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {locations.map((loc:any) => {
            const daysLeft = Math.ceil((new Date(loc.dateFin).getTime()-Date.now())/(1000*60*60*24))
            const mainImg = loc.maison?.images?.find((i:any)=>i.type==='PRINCIPALE')||loc.maison?.images?.[0]
            return (
              <div key={loc.id} className="card-dark p-5 flex flex-col md:flex-row gap-5">
                <div className="w-full md:w-32 h-24 rounded-xl overflow-hidden bg-blue-900/20 shrink-0">
                  {mainImg ? <img src={`http://localhost:5000${mainImg.url}`} alt="" className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center text-3xl">🏠</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <h3 className="text-white font-semibold">{loc.maison?.titre}</h3>
                    <span className={`badge text-xs ${statutColors[loc.statut]||'bg-slate-800 text-slate-400'}`}>{loc.statut.replace('_',' ')}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-400 text-xs mb-2"><MapPin size={11}/>{loc.maison?.ville}</div>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Clock size={11}/> {new Date(loc.dateDebut).toLocaleDateString('fr-FR')} → {new Date(loc.dateFin).toLocaleDateString('fr-FR')}</span>
                    <span className="text-white font-semibold">{loc.montantTotal?.toLocaleString()} Ar</span>
                  </div>
                  {loc.statut==='ACTIVE' && daysLeft<=3 && daysLeft>=0 && (
                    <div className="mt-2 text-xs text-red-400 font-medium">⚠️ Expire dans {daysLeft} jour(s)</div>
                  )}
                </div>
                {(loc.statut==='ACTIVE'||loc.statut==='TERMINEE'||loc.statut==='EXPIREE') && (
                  <div className="shrink-0 flex flex-col gap-2">
                    <button onClick={()=>handleRenouveler(loc)} className="btn-outline text-xs py-2 px-3 flex items-center gap-1">
                      <RotateCcw size={12}/> Renouveler
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
