import { useState, useEffect } from 'react'
import axios from 'axios'
import Swal from 'sweetalert2'
import { Plus, Trash2, X } from 'lucide-react'

const API = 'http://localhost:5000/api'

export default function AdminBlog() {
  const [blogs, setBlogs] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ titre: '', contenu: '', auteur: 'Admin', categorie: '' })
  const [saving, setSaving] = useState(false)

  const fetch = () => axios.get(`${API}/blog`).then(r => setBlogs(r.data)).catch(() => {})
  useEffect(() => { fetch() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.titre || !form.contenu) return Swal.fire({ icon: 'warning', title: 'Champs requis', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
    setSaving(true)
    try {
      await axios.post(`${API}/blog`, form)
      Swal.fire({ icon: 'success', title: 'Article publié !', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
      setShowForm(false)
      setForm({ titre: '', contenu: '', auteur: 'Admin', categorie: '' })
      fetch()
    } catch {
      Swal.fire({ icon: 'error', title: 'Erreur', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
    } finally { setSaving(false) }
  }

  const del = async (id: string, titre: string) => {
    const r = await Swal.fire({ title: 'Supprimer cet article ?', text: titre, icon: 'warning', showCancelButton: true, confirmButtonText: 'Supprimer', cancelButtonText: 'Annuler', background: '#0d1526', color: '#fff', confirmButtonColor: '#dc2626' })
    if (r.isConfirmed) { await axios.delete(`${API}/blog/${id}`).catch(() => {}); fetch() }
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Gestion du Blog</h1>
          <p className="text-slate-400 mt-1">{blogs.length} article(s) publié(s)</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
          {showForm ? <><X size={14} /> Fermer</> : <><Plus size={14} /> Nouvel article</>}
        </button>
      </div>

      {showForm && (
        <div className="card-dark p-6 border border-blue-500/20">
          <h2 className="text-white font-semibold mb-5">Rédiger un article</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-slate-400 text-xs mb-1.5 block">Titre *</label>
              <input value={form.titre} onChange={e => setForm(f => ({ ...f, titre: e.target.value }))} placeholder="Titre de l'article..." className="input-field" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-slate-400 text-xs mb-1.5 block">Auteur</label>
                <input value={form.auteur} onChange={e => setForm(f => ({ ...f, auteur: e.target.value }))} placeholder="Auteur" className="input-field text-sm" />
              </div>
              <div>
                <label className="text-slate-400 text-xs mb-1.5 block">Catégorie</label>
                <input value={form.categorie} onChange={e => setForm(f => ({ ...f, categorie: e.target.value }))} placeholder="Conseils, Tendances..." className="input-field text-sm" />
              </div>
            </div>
            <div>
              <label className="text-slate-400 text-xs mb-1.5 block">Contenu *</label>
              <textarea value={form.contenu} onChange={e => setForm(f => ({ ...f, contenu: e.target.value }))} rows={8} placeholder="Rédigez votre article ici..." className="input-field resize-none" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary text-sm py-2.5">
                {saving ? '⏳ Publication...' : '📤 Publier l\'article'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-outline text-sm py-2.5">Annuler</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {blogs.length === 0 ? (
          <div className="text-center py-16 card-dark">
            <div className="text-5xl mb-3">📝</div>
            <p className="text-slate-400">Aucun article publié pour le moment</p>
            <button onClick={() => setShowForm(true)} className="mt-4 btn-outline text-sm">Rédiger le premier article</button>
          </div>
        ) : blogs.map((b: any) => (
          <div key={b.id} className="card-dark p-5 flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-900/30 rounded-xl flex items-center justify-center text-2xl shrink-0">📰</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-white font-semibold line-clamp-1">{b.titre}</h3>
                <button onClick={() => del(b.id, b.titre)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors shrink-0">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                <span>✍️ {b.auteur}</span>
                {b.categorie && <span className="badge bg-blue-900/40 text-blue-400">{b.categorie}</span>}
                <span>📅 {new Date(b.createdAt).toLocaleDateString('fr-FR')}</span>
              </div>
              <p className="text-slate-400 text-sm mt-2 line-clamp-2">{b.contenu}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
