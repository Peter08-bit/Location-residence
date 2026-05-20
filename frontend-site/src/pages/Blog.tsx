import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, User, ArrowRight } from 'lucide-react'
import axios from 'axios'

const API = 'http://localhost:5000/api'

export default function Blog() {
  const [blogs, setBlogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/blog`).then(r => { setBlogs(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const demoBlogs = [
    { id: 'demo1', titre: 'Comment choisir son appartement à Antananarivo', auteur: 'Admin', createdAt: new Date().toISOString(), categorie: 'Conseils', contenu: 'Choisir le bon quartier est primordial pour votre qualité de vie...', image: null },
    { id: 'demo2', titre: 'Les quartiers tendance pour les locations 2024', auteur: 'Admin', createdAt: new Date().toISOString(), categorie: 'Tendances', contenu: 'Ivandry, Ankadifotsy, Ampefiloha... Les quartiers qui montent !', image: null },
    { id: 'demo3', titre: 'Guide complet du locataire à Madagascar', auteur: 'Admin', createdAt: new Date().toISOString(), categorie: 'Guide', contenu: 'Tout ce que vous devez savoir avant de signer votre contrat...', image: null },
  ]

  const data = blogs.length > 0 ? blogs : demoBlogs

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-14">
        <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest mb-3 block">Notre blog</span>
        <h1 className="section-title">Conseils & actualités<br /><span className="gradient-text">immobilières</span></h1>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <div key={i} className="card-dark h-64 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((b: any) => (
            <Link key={b.id} to={`/blog/${b.id}`} className="card-dark overflow-hidden group block">
              <div className="h-44 bg-gradient-to-br from-blue-900/30 to-blue-800/20 flex items-center justify-center">
                {b.image ? (
                  <img src={b.image} alt={b.titre} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-5xl">📰</span>
                )}
              </div>
              <div className="p-5">
                {b.categorie && <span className="badge bg-blue-900/50 text-blue-400 text-xs mb-3 inline-block">{b.categorie}</span>}
                <h3 className="text-white font-semibold text-lg mb-3 group-hover:text-blue-400 transition-colors line-clamp-2">{b.titre}</h3>
                <p className="text-slate-400 text-sm line-clamp-2 mb-4">{b.contenu}</p>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1"><User size={11}/> {b.auteur}</span>
                  <span className="flex items-center gap-1"><Calendar size={11}/> {new Date(b.createdAt).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
