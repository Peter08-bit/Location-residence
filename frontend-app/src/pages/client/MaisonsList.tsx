import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, BedDouble, Bath, SlidersHorizontal } from 'lucide-react'
import axios from 'axios'

const API = 'http://localhost:5000/api'
const cats = ['APPARTEMENT','VILLA','STUDIO','DUPLEX','PENTHOUSE','MAISON']

export default function MaisonsList() {
  const [maisons, setMaisons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categorie, setCategorie] = useState('')

  useEffect(() => {
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    if (categorie) params.append('categorie', categorie)
    setLoading(true)
    axios.get(`${API}/maisons?${params}`).then(r => { setMaisons(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    if (categorie) params.append('categorie', categorie)
    setLoading(true)
    axios.get(`${API}/maisons?${params}`).then(r => { setMaisons(r.data); setLoading(false) }).catch(() => setLoading(false))
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">Catalogue des propriétés</h1>
        <p className="text-slate-400 mt-1">Choisissez la résidence qui vous correspond</p>
      </div>

      {/* Filters */}
      <div className="card-dark p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} placeholder="Rechercher par titre, ville..." className="input-field pl-9 py-2.5 text-sm" />
        </div>
        <select value={categorie} onChange={e => setCategorie(e.target.value)} className="input-field py-2.5 text-sm sm:w-48">
          <option value="" className="bg-[#0d1526]">Toutes catégories</option>
          {cats.map(c => <option key={c} value={c} className="bg-[#0d1526]">{c.charAt(0)+c.slice(1).toLowerCase()}</option>)}
        </select>
        <button onClick={handleSearch} className="btn-primary py-2.5 px-6 text-sm shrink-0">Filtrer</button>
      </div>

      <div className="text-slate-400 text-sm">{maisons.length} propriété(s) trouvée(s)</div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="card-dark h-64 animate-pulse" />)}
        </div>
      ) : maisons.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <div className="text-5xl mb-3">🏠</div>
          <p>Aucune propriété trouvée</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {maisons.map(m => <MaisonCard key={m.id} maison={m} />)}
        </div>
      )}
    </div>
  )
}

function MaisonCard({ maison }: { maison: any }) {
  const mainImg = maison.images?.find((i: any) => i.type === 'PRINCIPALE') || maison.images?.[0]
  const isLouee = maison.statut === 'LOUEE' || maison.statut === 'RESERVEE'

  return (
    <Link to={`/app/maisons/${maison.id}`} className="card-dark overflow-hidden group block hover:-translate-y-1 transition-transform duration-300">
      <div className="relative h-48 overflow-hidden bg-blue-900/20">
        {mainImg ? (
          <img src={`http://localhost:5000${mainImg.url}`} alt={maison.titre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🏠</div>
        )}
        {isLouee && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <span className="bg-red-600 text-white px-4 py-2 rounded-full font-bold text-sm tracking-wide">DÉJÀ PRISE</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className="badge bg-blue-900/80 text-blue-300 backdrop-blur-sm">{maison.categorie}</span>
        </div>
        <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-lg">
          {maison.prixMensuel?.toLocaleString()} Ar/mois
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-white font-semibold mb-1 group-hover:text-blue-400 transition-colors line-clamp-1">{maison.titre}</h3>
        <div className="flex items-center gap-1 text-slate-400 text-xs mb-3">
          <MapPin size={11}/> <span>{maison.quartier ? `${maison.quartier}, ` : ''}{maison.ville}</span>
        </div>
        <div className="flex items-center gap-3 text-slate-400 text-xs border-t border-blue-900/20 pt-3">
          <span className="flex items-center gap-1"><BedDouble size={12}/> {maison.nombreChambres} ch.</span>
          <span className="flex items-center gap-1"><Bath size={12}/> {maison.nombreSalles} sdb</span>
          {maison.superficie && <span>{maison.superficie} m²</span>}
          <span className={`ml-auto font-semibold text-xs ${isLouee ? 'text-red-400' : 'text-green-400'}`}>
            {isLouee ? 'Occupée' : 'Disponible'}
          </span>
        </div>
      </div>
    </Link>
  )
}
