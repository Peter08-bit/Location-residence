import { useState, useEffect } from 'react'
import axios from 'axios'
import Swal from 'sweetalert2'

const API = 'http://localhost:5000/api'

export function AdminLocations() {
  const [locations, setLocations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    axios.get(`${API}/locations/admin/all`).then(r => { setLocations(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])
  const statColor: Record<string, string> = { EN_ATTENTE: 'text-amber-400', ACTIVE: 'text-green-400', APPROUVEE: 'text-blue-400', TERMINEE: 'text-slate-400', ANNULEE: 'text-red-400' }
  return (
    <div className="space-y-6 animate-fade-up">
      <div><h1 className="text-2xl font-display font-bold text-white">Toutes les locations</h1><p className="text-slate-400 mt-1">{locations.length} location(s)</p></div>
      <div className="card-dark overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b border-blue-900/30">{['Client','Maison','Période','Montant','Statut'].map(h=><th key={h} className="text-left text-slate-400 text-xs uppercase tracking-wider px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>{locations.map((l:any)=>(
          <tr key={l.id} className="border-b border-blue-900/20 hover:bg-white/2">
            <td className="px-4 py-3"><div className="text-white text-sm">{l.user?.prenom} {l.user?.nom}</div><div className="text-slate-500 text-xs">{l.user?.email}</div></td>
            <td className="px-4 py-3 text-slate-300">{l.maison?.titre}</td>
            <td className="px-4 py-3 text-slate-400 text-xs">{new Date(l.dateDebut).toLocaleDateString('fr-FR')} → {new Date(l.dateFin).toLocaleDateString('fr-FR')}</td>
            <td className="px-4 py-3 text-white font-semibold">{l.montantTotal?.toLocaleString()} Ar</td>
            <td className="px-4 py-3"><span className={`font-semibold text-xs ${statColor[l.statut]||'text-slate-400'}`}>{l.statut.replace('_',' ')}</span></td>
          </tr>
        ))}</tbody>
      </table>{!loading&&locations.length===0&&<div className="text-center py-12 text-slate-500">Aucune location</div>}</div></div>
    </div>
  )
}

export function AdminDemandes() {
  const [demandes, setDemandes] = useState<any[]>([])
  const fetch = () => axios.get(`${API}/admin/demandes`).then(r=>setDemandes(r.data)).catch(()=>{})
  useEffect(()=>{ fetch() },[])
  const handleValidate = async (locationId:string, statut:string, titre:string) => {
    const res = await Swal.fire({ title:statut==='APPROUVEE'?'Approuver ?':'Rejeter ?', text:`Pour "${titre}"`, icon:statut==='APPROUVEE'?'question':'warning', showCancelButton:true, confirmButtonText:'Confirmer', cancelButtonText:'Annuler', background:'#0d1526', color:'#fff', confirmButtonColor:statut==='APPROUVEE'?'#16a34a':'#dc2626' })
    if (!res.isConfirmed) return
    try { await axios.put(`${API}/locations/admin/${locationId}/valider`,{statut}); Swal.fire({icon:'success',title:'Fait !',background:'#0d1526',color:'#fff',confirmButtonColor:'#2563eb'}); fetch() }
    catch(err:any){ Swal.fire({icon:'error',title:'Erreur',text:err.response?.data?.error||'Erreur',background:'#0d1526',color:'#fff',confirmButtonColor:'#2563eb'}) }
  }
  return (
    <div className="space-y-6 animate-fade-up">
      <div><h1 className="text-2xl font-display font-bold text-white">Demandes en attente</h1><p className="text-slate-400 mt-1">{demandes.length} à traiter</p></div>
      {demandes.length===0?(<div className="text-center py-20 card-dark"><div className="text-5xl mb-3">✅</div><p className="text-slate-400">Aucune demande en attente</p></div>):
      (<div className="space-y-4">{demandes.map((d:any)=>(
        <div key={d.id} className="card-dark p-5">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="w-20 h-16 rounded-xl overflow-hidden bg-blue-900/20 shrink-0">
              {d.location?.maison?.images?.[0]?<img src={`http://localhost:5000${d.location.maison.images[0].url}`} className="w-full h-full object-cover" alt=""/>:<div className="w-full h-full flex items-center justify-center text-xl">🏠</div>}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap justify-between gap-2 mb-2">
                <div><div className="text-white font-semibold">{d.location?.maison?.titre}</div><div className="text-slate-400 text-sm">{d.location?.user?.prenom} {d.location?.user?.nom}</div></div>
                <div className="text-white font-bold">{d.location?.montantTotal?.toLocaleString()} Ar</div>
              </div>
              <div className="grid grid-cols-2 gap-1 text-xs text-slate-400 mb-3">
                <span><b className="text-white">Nom:</b> {d.nomComplet}</span>
                {d.cin&&<span><b className="text-white">CIN:</b> {d.cin}</span>}
                {d.profession&&<span><b className="text-white">Profession:</b> {d.profession}</span>}
              </div>
              {d.message&&<div className="text-slate-400 text-xs bg-blue-900/10 rounded-lg px-3 py-2 mb-3">💬 {d.message}</div>}
              <div className="flex gap-2">
                <button onClick={()=>handleValidate(d.locationId,'APPROUVEE',d.location?.maison?.titre)} className="btn-primary text-xs py-2 px-4">✅ Approuver</button>
                <button onClick={()=>handleValidate(d.locationId,'REJETEE',d.location?.maison?.titre)} className="btn-danger text-xs py-2 px-4">❌ Rejeter</button>
              </div>
            </div>
          </div>
        </div>
      ))}</div>)}
    </div>
  )
}

export function AdminClients() {
  const [clients, setClients] = useState<any[]>([])
  const fetch = () => axios.get(`${API}/admin/clients`).then(r=>setClients(r.data)).catch(()=>{})
  useEffect(()=>{ fetch() },[])
  const toggle = async (id:string, current:string) => {
    const newS = current==='ACTIF'?'SUSPENDU':'ACTIF'
    const res = await Swal.fire({title:`${newS==='SUSPENDU'?'Suspendre':'Réactiver'} ?`,icon:'question',showCancelButton:true,confirmButtonText:'Oui',cancelButtonText:'Non',background:'#0d1526',color:'#fff',confirmButtonColor:newS==='SUSPENDU'?'#dc2626':'#16a34a'})
    if (res.isConfirmed) { await axios.put(`${API}/admin/clients/${id}/statut`,{statut:newS}).catch(()=>{}); fetch() }
  }
  return (
    <div className="space-y-6 animate-fade-up">
      <div><h1 className="text-2xl font-display font-bold text-white">Clients</h1><p className="text-slate-400 mt-1">{clients.length} client(s)</p></div>
      <div className="card-dark overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b border-blue-900/30">{['Client','Email','Locations','Statut','Action'].map(h=><th key={h} className="text-left text-slate-400 text-xs uppercase px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>{clients.map((c:any)=>(
          <tr key={c.id} className="border-b border-blue-900/20 hover:bg-white/2">
            <td className="px-4 py-3"><div className="text-white font-medium">{c.prenom} {c.nom}</div><div className="text-slate-500 text-xs">{new Date(c.createdAt).toLocaleDateString('fr-FR')}</div></td>
            <td className="px-4 py-3 text-slate-300 text-xs">{c.email}</td>
            <td className="px-4 py-3 text-white">{c.locations?.length||0}</td>
            <td className="px-4 py-3"><span className={`badge text-xs ${c.statut==='ACTIF'?'bg-green-900/40 text-green-400':c.statut==='SUSPENDU'?'bg-red-900/40 text-red-400':'bg-amber-900/40 text-amber-400'}`}>{c.statut}</span></td>
            <td className="px-4 py-3"><button onClick={()=>toggle(c.id,c.statut)} className={`text-xs px-3 py-1.5 rounded-lg border ${c.statut==='ACTIF'?'border-red-700/50 text-red-400 hover:bg-red-900/20':'border-green-700/50 text-green-400 hover:bg-green-900/20'}`}>{c.statut==='ACTIF'?'Suspendre':'Réactiver'}</button></td>
          </tr>
        ))}</tbody>
      </table>{clients.length===0&&<div className="text-center py-12 text-slate-500">Aucun client</div>}</div></div>
    </div>
  )
}

export function AdminPaiements() {
  const [paiements, setPaiements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(()=>{ axios.get(`${API}/paiements/admin/all`).then(r=>{setPaiements(r.data);setLoading(false)}).catch(()=>setLoading(false)) },[])
  const total = paiements.filter(p=>p.statut==='CONFIRME').reduce((a,p)=>a+p.montant,0)
  const mIcon: Record<string,string> = { MVOLA:'📱', ORANGE_MONEY:'🟠', AIRTEL_MONEY:'🔴', CARTE_BANCAIRE:'💳', VIREMENT:'🏦' }
  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div><h1 className="text-2xl font-display font-bold text-white">Paiements</h1><p className="text-slate-400 mt-1">{paiements.length} transaction(s)</p></div>
        <div className="card-dark px-5 py-3"><div className="text-slate-400 text-xs">Total confirmé</div><div className="gradient-text font-bold text-xl">{total.toLocaleString()} Ar</div></div>
      </div>
      <div className="card-dark overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b border-blue-900/30">{['Client','Maison','Montant','Méthode','Statut','Date'].map(h=><th key={h} className="text-left text-slate-400 text-xs uppercase px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>{paiements.map((p:any)=>(
          <tr key={p.id} className="border-b border-blue-900/20 hover:bg-white/2">
            <td className="px-4 py-3 text-white text-sm">{p.user?.prenom} {p.user?.nom}</td>
            <td className="px-4 py-3 text-slate-300 text-sm">{p.location?.maison?.titre||'—'}</td>
            <td className="px-4 py-3 text-white font-semibold">{p.montant?.toLocaleString()} Ar</td>
            <td className="px-4 py-3 text-slate-300 text-xs">{mIcon[p.methode]} {p.methode.replace('_',' ')}</td>
            <td className="px-4 py-3"><span className={`text-xs font-semibold ${p.statut==='CONFIRME'?'text-green-400':p.statut==='EN_ATTENTE'?'text-amber-400':'text-red-400'}`}>{p.statut}</span></td>
            <td className="px-4 py-3 text-slate-400 text-xs">{new Date(p.createdAt).toLocaleDateString('fr-FR')}</td>
          </tr>
        ))}</tbody>
      </table>{!loading&&paiements.length===0&&<div className="text-center py-12 text-slate-500">Aucun paiement</div>}</div></div>
    </div>
  )
}
