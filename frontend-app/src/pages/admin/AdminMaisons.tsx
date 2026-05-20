import { useState, useEffect, useRef } from 'react'
import { Plus, Pencil, Trash2, X, Upload } from 'lucide-react'
import axios from 'axios'
import Swal from 'sweetalert2'

const API = 'http://localhost:5000/api'
const cats = ['APPARTEMENT','VILLA','STUDIO','DUPLEX','PENTHOUSE','MAISON']
const imgTypes = ['PRINCIPALE','CHAMBRE','SALON','CUISINE','SALLE_DE_BAIN','BUREAU','SALLE_A_MANGER','EXTERIEUR','AUTRE']

const emptyForm = { titre:'', description:'', adresse:'', ville:'', quartier:'', prixMensuel:'', caution:'', superficie:'', nombreChambres:'', nombreSalles:'', categorie:'APPARTEMENT', equipements:'', statut:'DISPONIBLE' }

export default function AdminMaisons() {
  const [maisons, setMaisons] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<any>(emptyForm)
  const [editing, setEditing] = useState<string|null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [imageTypes, setImageTypes] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const fetch = () => axios.get(`${API}/maisons`).then(r=>setMaisons(r.data)).catch(()=>{})
  useEffect(()=>{ fetch() },[])

  const openNew = () => { setForm(emptyForm); setEditing(null); setFiles([]); setImageTypes([]); setShowModal(true) }
  const openEdit = (m: any) => { setForm({...m}); setEditing(m.id); setFiles([]); setImageTypes([]); setShowModal(true) }

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = Array.from(e.target.files||[])
    setFiles(f)
    setImageTypes(f.map(()=>'PRINCIPALE'))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.titre||!form.prixMensuel||!form.nombreChambres) return Swal.fire({icon:'warning',title:'Champs requis',background:'#0d1526',color:'#fff',confirmButtonColor:'#2563eb'})
    setSaving(true)
    try {
      if (editing) {
        await axios.put(`${API}/maisons/${editing}`, form)
      } else {
        const fd = new FormData()
        Object.entries(form).forEach(([k,v])=>{ if(v) fd.append(k,String(v)) })
        files.forEach(f=>fd.append('images',f))
        fd.append('imageTypes', JSON.stringify(imageTypes))
        await axios.post(`${API}/maisons`, fd, {headers:{'Content-Type':'multipart/form-data'}})
      }
      Swal.fire({icon:'success',title:editing?'Maison modifiée !':'Maison ajoutée !',background:'#0d1526',color:'#fff',confirmButtonColor:'#2563eb'})
      setShowModal(false); fetch()
    } catch(err:any) {
      Swal.fire({icon:'error',title:'Erreur',text:err.response?.data?.error||'Erreur',background:'#0d1526',color:'#fff',confirmButtonColor:'#2563eb'})
    } finally { setSaving(false) }
  }

  const handleDelete = async (id:string, titre:string) => {
    const res = await Swal.fire({title:'Supprimer ?',text:`Supprimer "${titre}" ?`,icon:'warning',showCancelButton:true,confirmButtonText:'Supprimer',cancelButtonText:'Annuler',background:'#0d1526',color:'#fff',confirmButtonColor:'#dc2626'})
    if (!res.isConfirmed) return
    await axios.delete(`${API}/maisons/${id}`).catch(()=>{})
    fetch()
  }

  const f = (k:string) => (e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>) => setForm((p:any)=>({...p,[k]:e.target.value}))

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-display font-bold text-white">Gestion des maisons</h1><p className="text-slate-400 mt-1">{maisons.length} propriété(s) au total</p></div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2"><Plus size={16}/> Ajouter</button>
      </div>

      <div className="card-dark overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-blue-900/30">
              {['Maison','Catégorie','Ville','Prix/mois','Statut','Actions'].map(h=><th key={h} className="text-left text-slate-400 text-xs uppercase tracking-wider px-4 py-3 font-medium">{h}</th>)}
            </tr></thead>
            <tbody>
              {maisons.map((m:any)=>{
                const img = m.images?.find((i:any)=>i.type==='PRINCIPALE')||m.images?.[0]
                return (
                  <tr key={m.id} className="border-b border-blue-900/20 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-blue-900/30 shrink-0">
                          {img ? <img src={`http://localhost:5000${img.url}`} alt="" className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center text-lg">🏠</div>}
                        </div>
                        <div className="min-w-0"><div className="text-white font-medium truncate max-w-[180px]">{m.titre}</div><div className="text-slate-500 text-xs">{m.nombreChambres} ch. • {m.nombreSalles} sdb</div></div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="badge bg-blue-900/40 text-blue-300 text-xs">{m.categorie}</span></td>
                    <td className="px-4 py-3 text-slate-300">{m.ville}</td>
                    <td className="px-4 py-3 text-white font-semibold">{m.prixMensuel?.toLocaleString()} Ar</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${m.statut==='DISPONIBLE'?'bg-green-900/40 text-green-400':m.statut==='LOUEE'?'bg-red-900/40 text-red-400':'bg-amber-900/40 text-amber-400'}`}>{m.statut}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={()=>openEdit(m)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-900/20 rounded-lg transition-colors"><Pencil size={14}/></button>
                        <button onClick={()=>handleDelete(m.id,m.titre)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"><Trash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {maisons.length===0 && <div className="text-center py-12 text-slate-500">Aucune maison enregistrée</div>}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0d1526] border border-blue-900/40 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-blue-900/30">
              <h2 className="text-white font-semibold text-lg">{editing ? 'Modifier la maison' : 'Ajouter une maison'}</h2>
              <button onClick={()=>setShowModal(false)} className="text-slate-400 hover:text-white"><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-slate-400 text-xs mb-1 block">Titre *</label>
                  <input value={form.titre} onChange={f('titre')} placeholder="Appartement F3 Ivandry..." className="input-field text-sm"/>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Catégorie</label>
                  <select value={form.categorie} onChange={f('categorie')} className="input-field text-sm">
                    {cats.map(c=><option key={c} value={c} className="bg-[#0d1526]">{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Statut</label>
                  <select value={form.statut} onChange={f('statut')} className="input-field text-sm">
                    {['DISPONIBLE','LOUEE','EN_MAINTENANCE','RESERVEE'].map(s=><option key={s} value={s} className="bg-[#0d1526]">{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Prix mensuel (Ar) *</label>
                  <input type="number" value={form.prixMensuel} onChange={f('prixMensuel')} placeholder="500000" className="input-field text-sm"/>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Caution (Ar)</label>
                  <input type="number" value={form.caution} onChange={f('caution')} placeholder="1000000" className="input-field text-sm"/>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Nb. chambres *</label>
                  <input type="number" value={form.nombreChambres} onChange={f('nombreChambres')} placeholder="3" className="input-field text-sm"/>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Nb. salles de bain</label>
                  <input type="number" value={form.nombreSalles} onChange={f('nombreSalles')} placeholder="2" className="input-field text-sm"/>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Superficie (m²)</label>
                  <input type="number" value={form.superficie} onChange={f('superficie')} placeholder="80" className="input-field text-sm"/>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Ville</label>
                  <input value={form.ville} onChange={f('ville')} placeholder="Antananarivo" className="input-field text-sm"/>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Quartier</label>
                  <input value={form.quartier} onChange={f('quartier')} placeholder="Ivandry" className="input-field text-sm"/>
                </div>
                <div className="col-span-2">
                  <label className="text-slate-400 text-xs mb-1 block">Adresse complète</label>
                  <input value={form.adresse} onChange={f('adresse')} placeholder="Lot II J 45, Ivandry" className="input-field text-sm"/>
                </div>
                <div className="col-span-2">
                  <label className="text-slate-400 text-xs mb-1 block">Description</label>
                  <textarea value={form.description} onChange={f('description')} rows={3} placeholder="Description détaillée..." className="input-field text-sm resize-none"/>
                </div>
                <div className="col-span-2">
                  <label className="text-slate-400 text-xs mb-1 block">Équipements (séparés par virgule)</label>
                  <input value={form.equipements} onChange={f('equipements')} placeholder="WiFi, Climatisation, Parking, Piscine..." className="input-field text-sm"/>
                </div>
                {!editing && (
                  <div className="col-span-2">
                    <label className="text-slate-400 text-xs mb-1 block">Photos</label>
                    <input ref={fileRef} type="file" multiple accept="image/*" onChange={handleFiles} className="hidden"/>
                    <button type="button" onClick={()=>fileRef.current?.click()} className="w-full border-2 border-dashed border-blue-800/50 rounded-xl p-4 text-slate-400 hover:border-blue-600 hover:text-blue-400 transition-all flex items-center justify-center gap-2 text-sm">
                      <Upload size={16}/> {files.length>0?`${files.length} photo(s) sélectionnée(s)`:'Cliquer pour ajouter des photos'}
                    </button>
                    {files.length>0 && (
                      <div className="mt-3 space-y-2">
                        {files.map((file,i)=>(
                          <div key={i} className="flex items-center gap-3 bg-blue-900/10 rounded-lg px-3 py-2">
                            <span className="text-slate-300 text-xs flex-1 truncate">{file.name}</span>
                            <select value={imageTypes[i]||'PRINCIPALE'} onChange={e=>{const t=[...imageTypes];t[i]=e.target.value;setImageTypes(t)}} className="bg-[#0d1526] border border-blue-900/40 text-xs rounded-lg px-2 py-1 text-white">
                              {imgTypes.map(t=><option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary text-sm py-2.5">{saving?'⏳ Sauvegarde...':editing?'Modifier':'Ajouter la maison'}</button>
                <button type="button" onClick={()=>setShowModal(false)} className="btn-outline text-sm py-2.5">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
