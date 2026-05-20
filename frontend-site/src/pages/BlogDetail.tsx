import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Calendar, User } from 'lucide-react'
import axios from 'axios'

const API = 'http://localhost:5000/api'

export default function BlogDetail() {
  const { id } = useParams()
  const [blog, setBlog] = useState<any>(null)

  useEffect(() => {
    if (!id || id.startsWith('demo')) {
      setBlog({ titre: 'Article de blog', auteur: 'Admin', createdAt: new Date().toISOString(), contenu: 'Contenu de démonstration. Connectez le backend pour voir les vrais articles.' })
      return
    }
    axios.get(`${API}/blog/${id}`).then(r => setBlog(r.data)).catch(() => {})
  }, [id])

  if (!blog) return <div className="pt-32 text-center text-slate-400">Chargement...</div>

  return (
    <div className="pt-24 pb-20 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <Link to="/blog" className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
        <ArrowLeft size={18}/> Retour au blog
      </Link>
      <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">{blog.titre}</h1>
      <div className="flex items-center gap-4 text-sm text-slate-500 mb-8 pb-8 border-b border-blue-900/30">
        <span className="flex items-center gap-1"><User size={13}/> {blog.auteur}</span>
        <span className="flex items-center gap-1"><Calendar size={13}/> {new Date(blog.createdAt).toLocaleDateString('fr-FR', { year:'numeric', month:'long', day:'numeric' })}</span>
      </div>
      <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">{blog.contenu}</div>
    </div>
  )
}
