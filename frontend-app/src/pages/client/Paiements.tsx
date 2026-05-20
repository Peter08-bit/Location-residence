import { useState, useEffect } from 'react'
import axios from 'axios'
import Swal from 'sweetalert2'

const API = 'http://localhost:5000/api'

export default function Paiements() {
  const [paiements, setPaiements] = useState<any[]>([])
  const [locations, setLocations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showPay, setShowPay] = useState(false)
  const [payForm, setPayForm] = useState({ locationId:'', montant:'', methode:'MVOLA', numeroTel:'' })
  const [paying, setPaying] = useState(false)

  useEffect(()=>{
    Promise.all([
      axios.get(`${API}/paiements/mes-paiements`),
      axios.get(`${API}/locations/mes-locations`)
    ]).then(([p,l])=>{ setPaiements(p.data); setLocations(l.data.filter((l:any)=>l.statut==='ACTIVE')); setLoading(false) }).catch(()=>setLoading(false))
  },[])

  const handlePay = async (e:React.FormEvent) => {
    e.preventDefault()
    if (!payForm.locationId||!payForm.montant) return Swal.fire({icon:'warning',title:'Champs requis',background:'#0d1526',color:'#fff',confirmButtonColor:'#2563eb'})
    setPaying(true)
    try {
      await axios.post(`${API}/paiements`, payForm)
      Swal.fire({icon:'success',title:'Paiement initié !',text:'Votre paiement est en cours de traitement.',background:'#0d1526',color:'#fff',confirmButtonColor:'#2563eb'})
      setShowPay(false)
      setPayForm({locationId:'',montant:'',methode:'MVOLA',numeroTel:''})
      const res = await axios.get(`${API}/paiements/mes-paiements`)
      setPaiements(res.data)
    } catch(err:any) {
      Swal.fire({icon:'error',title:'Erreur',text:err.response?.data?.error||'Erreur',background:'#0d1526',color:'#fff',confirmButtonColor:'#2563eb'})
    } finally { setPaying(false) }
  }

  const statutColor: Record<string,string> = { EN_ATTENTE:'text-amber-400', CONFIRME:'text-green-400', ECHOUE:'text-red-400', REMBOURSE:'text-blue-400' }
  const methodeIcon: Record<string,string> = { MVOLA:'📱', ORANGE_MONEY:'🟠', AIRTEL_MONEY:'🔴', CARTE_BANCAIRE:'💳', VIREMENT:'🏦' }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-display font-bold text-white">Paiements</h1><p className="text-slate-400 mt-1">Historique de vos paiements</p></div>
        {locations.length>0 && <button onClick={()=>setShowPay(true)} className="btn-primary text-sm">+ Nouveau paiement</button>}
      </div>

      {showPay && (
        <div className="card-dark p-6 border border-blue-500/20">
          <h2 className="text-white font-semibold mb-5">Effectuer un paiement</h2>
          <form onSubmit={handlePay} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 text-xs mb-1 block">Location *</label>
              <select value={payForm.locationId} onChange={e=>setPayForm(f=>({...f,locationId:e.target.value}))} className="input-field text-sm">
                <option value="" className="bg-[#0d1526]">Sélectionner...</option>
                {locations.map((l:any)=><option key={l.id} value={l.id} className="bg-[#0d1526]">{l.maison?.titre}</option>)}
              </select>
            </div>
            <div>
              <label className="text-slate-400 text-xs mb-1 block">Montant (Ar) *</label>
              <input type="number" value={payForm.montant} onChange={e=>setPayForm(f=>({...f,montant:e.target.value}))} placeholder="Montant" className="input-field text-sm"/>
            </div>
            <div>
              <label className="text-slate-400 text-xs mb-1 block">Mode de paiement *</label>
              <select value={payForm.methode} onChange={e=>setPayForm(f=>({...f,methode:e.target.value}))} className="input-field text-sm">
                <option value="MVOLA" className="bg-[#0d1526]">📱 MVola</option>
                <option value="ORANGE_MONEY" className="bg-[#0d1526]">🟠 Orange Money</option>
                <option value="AIRTEL_MONEY" className="bg-[#0d1526]">🔴 Airtel Money</option>
                <option value="CARTE_BANCAIRE" className="bg-[#0d1526]">💳 Carte bancaire</option>
                <option value="VIREMENT" className="bg-[#0d1526]">🏦 Virement</option>
              </select>
            </div>
            {['MVOLA','ORANGE_MONEY','AIRTEL_MONEY'].includes(payForm.methode) && (
              <div>
                <label className="text-slate-400 text-xs mb-1 block">Numéro de téléphone</label>
                <input value={payForm.numeroTel} onChange={e=>setPayForm(f=>({...f,numeroTel:e.target.value}))} placeholder="+261 34 00 000 00" className="input-field text-sm"/>
              </div>
            )}
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" disabled={paying} className="btn-primary text-sm py-2.5">{paying?'⏳ Traitement...':'Payer maintenant'}</button>
              <button type="button" onClick={()=>setShowPay(false)} className="btn-outline text-sm py-2.5">Annuler</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="text-center py-10 text-slate-500">Chargement...</div>
      : paiements.length===0 ? (
        <div className="text-center py-20 card-dark">
          <div className="text-5xl mb-3">💳</div>
          <p className="text-slate-400">Aucun paiement enregistré.</p>
        </div>
      ) : (
        <div className="card-dark overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-blue-900/30">
                {['Maison','Montant','Méthode','Statut','Date'].map(h=><th key={h} className="text-left text-slate-400 font-medium px-4 py-3 text-xs uppercase tracking-wider">{h}</th>)}
              </tr></thead>
              <tbody>
                {paiements.map((p:any)=>(
                  <tr key={p.id} className="border-b border-blue-900/20 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3 text-white">{p.location?.maison?.titre||'—'}</td>
                    <td className="px-4 py-3 text-white font-semibold">{p.montant?.toLocaleString()} Ar</td>
                    <td className="px-4 py-3 text-slate-300">{methodeIcon[p.methode]} {p.methode.replace('_',' ')}</td>
                    <td className="px-4 py-3"><span className={`font-semibold ${statutColor[p.statut]||'text-slate-400'}`}>{p.statut}</span></td>
                    <td className="px-4 py-3 text-slate-400">{new Date(p.createdAt).toLocaleDateString('fr-FR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
