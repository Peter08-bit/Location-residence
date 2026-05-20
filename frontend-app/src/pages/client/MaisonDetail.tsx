import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapPin, BedDouble, Bath, Ruler, ArrowLeft, Check, CreditCard, Smartphone, Building } from 'lucide-react'
import axios from 'axios'
import Swal from 'sweetalert2'

const API = 'http://localhost:5000/api'
const typeLabels: Record<string,string> = { PRINCIPALE:'Principal', CHAMBRE:'Chambre', SALON:'Salon', CUISINE:'Cuisine', SALLE_DE_BAIN:'Salle de bain', BUREAU:'Bureau', SALLE_A_MANGER:'Salle à manger', EXTERIEUR:'Extérieur', AUTRE:'Autre' }

export default function MaisonDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [maison, setMaison] = useState<any>(null)
  const [selectedImg, setSelectedImg] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ dateDebut: '', dateFin: '', methodePaiement: 'MVOLA', nomComplet: '', cin: '', profession: '', revenuMensuel: '', message: '', numeroTel: '' })

  useEffect(() => {
    if (!id) return
    axios.get(`${API}/maisons/${id}`).then(r => { setMaison(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [id])

  const montantEstime = () => {
    if (!form.dateDebut || !form.dateFin || !maison) return 0
    const mois = Math.ceil((new Date(form.dateFin).getTime() - new Date(form.dateDebut).getTime()) / (1000*60*60*24*30))
    return mois > 0 ? mois * maison.prixMensuel : 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.dateDebut || !form.dateFin || !form.nomComplet) {
      return Swal.fire({ icon:'warning', title:'Champs manquants', text:'Remplissez les champs obligatoires.', background:'#0d1526', color:'#fff', confirmButtonColor:'#2563eb' })
    }
    const montant = montantEstime()
    if (montant <= 0) {
      return Swal.fire({ icon:'warning', title:'Dates invalides', text:'Vérifiez les dates sélectionnées.', background:'#0d1526', color:'#fff', confirmButtonColor:'#2563eb' })
    }

    const result = await Swal.fire({
      title: 'Confirmer la demande',
      html: `<div class="text-left text-sm space-y-2">
        <p><b>Maison:</b> ${maison.titre}</p>
        <p><b>Période:</b> ${new Date(form.dateDebut).toLocaleDateString('fr-FR')} → ${new Date(form.dateFin).toLocaleDateString('fr-FR')}</p>
        <p><b>Montant total:</b> ${montant.toLocaleString()} Ar</p>
        <p><b>Paiement via:</b> ${form.methodePaiement}</p>
      </div>`,
      icon: 'question', showCancelButton: true,
      confirmButtonText: 'Confirmer', cancelButtonText: 'Annuler',
      background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb',
    })

    if (!result.isConfirmed) return
    setSubmitting(true)
    try {
      await axios.post(`${API}/locations`, { maisonId: id, ...form, revenuMensuel: form.revenuMensuel || null })
      Swal.fire({ icon:'success', title:'Demande envoyée !', text:'L\'administrateur va traiter votre demande. Vous serez notifié.', background:'#0d1526', color:'#fff', confirmButtonColor:'#2563eb' })
      navigate('/app/locations')
    } catch (err: any) {
      Swal.fire({ icon:'error', title:'Erreur', text: err.response?.data?.error || 'Erreur lors de la demande', background:'#0d1526', color:'#fff', confirmButtonColor:'#2563eb' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="text-center py-20 text-slate-400"><div className="text-4xl mb-3 animate-spin inline-block">⏳</div><p>Chargement...</p></div>
  if (!maison) return <div className="text-center py-20 text-slate-400">Maison introuvable</div>

  const isLouee = maison.statut === 'LOUEE' || maison.statut === 'RESERVEE'
  const imgs = maison.images || []
  const equip = maison.equipements ? maison.equipements.split(',').map((e:string) => e.trim()) : []

  return (
    <div className="space-y-6 animate-fade-up">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
        <ArrowLeft size={16}/> Retour
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Main Image */}
          <div className="relative rounded-2xl overflow-hidden h-72 md:h-80 bg-blue-900/20">
            {imgs[selectedImg] ? (
              <img src={`http://localhost:5000${imgs[selectedImg].url}`} alt="" className="w-full h-full object-cover" />
            ) : <div className="w-full h-full flex items-center justify-center text-7xl">🏠</div>}
            {isLouee && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                <span className="bg-red-600 text-white px-6 py-3 rounded-2xl font-bold text-xl">DÉJÀ PRISE</span>
              </div>
            )}
          </div>

          {/* Image gallery */}
          {imgs.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {imgs.map((img:any, i:number) => (
                <button key={i} onClick={() => setSelectedImg(i)} className={`relative rounded-xl overflow-hidden h-14 border-2 transition-all ${selectedImg===i?'border-blue-500':'border-transparent'}`}>
                  <img src={`http://localhost:5000${img.url}`} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 flex items-end p-0.5">
                    <span className="text-[8px] text-white bg-black/60 w-full text-center truncate">{typeLabels[img.type]||img.type}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Info */}
          <div>
            <div className="flex items-start justify-between gap-4 mb-2">
              <h1 className="font-display text-2xl font-bold text-white">{maison.titre}</h1>
              <span className={`badge shrink-0 ${isLouee?'bg-red-900/50 text-red-400':'bg-green-900/50 text-green-400'}`}>{isLouee?'Occupée':'Disponible'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-5"><MapPin size={14} className="text-blue-400"/>{maison.adresse}, {maison.ville}</div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              {[{icon:BedDouble,l:'Chambres',v:maison.nombreChambres},{icon:Bath,l:'Salles de bain',v:maison.nombreSalles},{icon:Ruler,l:'Superficie',v:maison.superficie?`${maison.superficie} m²`:'N/A'},{icon:MapPin,l:'Ville',v:maison.ville}].map(({icon:Icon,l,v})=>(
                <div key={l} className="card-dark p-3 text-center">
                  <Icon size={18} className="text-blue-400 mx-auto mb-1.5"/>
                  <div className="text-white font-semibold text-sm">{v}</div>
                  <div className="text-slate-500 text-xs">{l}</div>
                </div>
              ))}
            </div>

            <p className="text-slate-300 leading-relaxed text-sm">{maison.description}</p>

            {equip.length > 0 && (
              <div className="mt-5">
                <h3 className="text-white font-semibold mb-3">Équipements</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {equip.map((e:string) => <div key={e} className="flex items-center gap-2 text-slate-300 text-sm"><Check size={13} className="text-blue-400 shrink-0"/>{e}</div>)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Pricing + Form */}
        <div className="lg:col-span-1">
          <div className="card-dark p-5 sticky top-4">
            <div className="text-center mb-5 pb-5 border-b border-blue-900/30">
              <div className="text-3xl font-display font-bold gradient-text">{maison.prixMensuel?.toLocaleString()}</div>
              <div className="text-slate-400 text-sm">Ar / mois</div>
              {maison.caution && <div className="text-slate-500 text-xs mt-1">Caution: {maison.caution.toLocaleString()} Ar</div>}
            </div>

            {!isLouee ? (
              <>
                {!showForm ? (
                  <button onClick={() => setShowForm(true)} className="w-full btn-primary py-3">
                    Faire une demande de location
                  </button>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <h3 className="text-white font-semibold text-sm">Formulaire de demande</h3>

                    <div>
                      <label className="text-slate-400 text-xs mb-1 block">Nom complet *</label>
                      <input value={form.nomComplet} onChange={e=>setForm(f=>({...f,nomComplet:e.target.value}))} placeholder="Votre nom complet" className="input-field text-sm py-2.5"/>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-slate-400 text-xs mb-1 block">Date début *</label>
                        <input type="date" value={form.dateDebut} onChange={e=>setForm(f=>({...f,dateDebut:e.target.value}))} className="input-field text-sm py-2.5"/>
                      </div>
                      <div>
                        <label className="text-slate-400 text-xs mb-1 block">Date fin *</label>
                        <input type="date" value={form.dateFin} onChange={e=>setForm(f=>({...f,dateFin:e.target.value}))} className="input-field text-sm py-2.5"/>
                      </div>
                    </div>

                    {montantEstime() > 0 && (
                      <div className="bg-blue-900/20 border border-blue-800/40 rounded-xl p-3 text-center">
                        <div className="text-blue-400 text-xs mb-1">Montant estimé</div>
                        <div className="text-white font-bold text-lg">{montantEstime().toLocaleString()} Ar</div>
                      </div>
                    )}

                    <div>
                      <label className="text-slate-400 text-xs mb-1 block">Mode de paiement *</label>
                      <select value={form.methodePaiement} onChange={e=>setForm(f=>({...f,methodePaiement:e.target.value}))} className="input-field text-sm py-2.5">
                        <option value="MVOLA" className="bg-[#0d1526]">📱 MVola</option>
                        <option value="ORANGE_MONEY" className="bg-[#0d1526]">🟠 Orange Money</option>
                        <option value="AIRTEL_MONEY" className="bg-[#0d1526]">🔴 Airtel Money</option>
                        <option value="CARTE_BANCAIRE" className="bg-[#0d1526]">💳 Carte bancaire</option>
                        <option value="VIREMENT" className="bg-[#0d1526]">🏦 Virement bancaire</option>
                      </select>
                    </div>

                    {(form.methodePaiement==='MVOLA'||form.methodePaiement==='ORANGE_MONEY'||form.methodePaiement==='AIRTEL_MONEY') && (
                      <div>
                        <label className="text-slate-400 text-xs mb-1 block">Numéro de téléphone</label>
                        <input value={form.numeroTel} onChange={e=>setForm(f=>({...f,numeroTel:e.target.value}))} placeholder="+261 34 00 000 00" className="input-field text-sm py-2.5"/>
                      </div>
                    )}

                    <div>
                      <label className="text-slate-400 text-xs mb-1 block">CIN (optionnel)</label>
                      <input value={form.cin} onChange={e=>setForm(f=>({...f,cin:e.target.value}))} placeholder="Numéro CIN" className="input-field text-sm py-2.5"/>
                    </div>
                    <div>
                      <label className="text-slate-400 text-xs mb-1 block">Profession (optionnel)</label>
                      <input value={form.profession} onChange={e=>setForm(f=>({...f,profession:e.target.value}))} placeholder="Votre profession" className="input-field text-sm py-2.5"/>
                    </div>
                    <div>
                      <label className="text-slate-400 text-xs mb-1 block">Message (optionnel)</label>
                      <textarea value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))} rows={2} placeholder="Message pour l'admin..." className="input-field text-sm py-2.5 resize-none"/>
                    </div>

                    <div className="flex gap-2">
                      <button type="submit" disabled={submitting} className="flex-1 btn-primary py-2.5 text-sm">
                        {submitting ? '⏳ Envoi...' : 'Envoyer la demande'}
                      </button>
                      <button type="button" onClick={() => setShowForm(false)} className="btn-outline py-2.5 text-sm px-3">✕</button>
                    </div>
                  </form>
                )}
              </>
            ) : (
              <div className="bg-red-900/20 border border-red-800/40 text-red-400 text-center py-4 rounded-xl font-semibold text-sm">
                Cette propriété n'est pas disponible actuellement
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
