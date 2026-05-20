import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, MapPin, BedDouble, Bath, SlidersHorizontal, X, ChevronDown, Heart, Share2, Eye, Sparkles, Filter, TrendingUp, Home as HomeIcon, Building, Star, Clock, Shield, Award, CheckCircle, ArrowRight, Zap } from 'lucide-react'
import axios from 'axios'

const API = 'http://localhost:5000/api'
const categories = ['APPARTEMENT', 'VILLA', 'STUDIO', 'DUPLEX', 'PENTHOUSE', 'MAISON']
const villes = ['Antananarivo', 'Toamasina', 'Mahajanga', 'Fianarantsoa', 'Antsirabe']

export default function Properties() {
  const [searchParams] = useSearchParams()
  const [maisons, setMaisons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [likedProperties, setLikedProperties] = useState(new Set())
  const [sortBy, setSortBy] = useState('default')
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    categorie: searchParams.get('categorie') || '',
    ville: '',
    prixMin: '',
    prixMax: '',
    statut: '',
  })

  const fetchMaisons = () => {
    setLoading(true)
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v) })
    axios.get(`${API}/maisons?${params}`).then(r => { 
      let data = r.data
      // Tri des résultats
      if (sortBy === 'price-asc') data.sort((a, b) => (a.prixMensuel || 0) - (b.prixMensuel || 0))
      if (sortBy === 'price-desc') data.sort((a, b) => (b.prixMensuel || 0) - (a.prixMensuel || 0))
      if (sortBy === 'rooms') data.sort((a, b) => (b.nombreChambres || 0) - (a.nombreChambres || 0))
      setMaisons(data)
      setLoading(false) 
    }).catch(() => setLoading(false))
  }

  useEffect(() => { fetchMaisons() }, [sortBy])

  const reset = () => {
    setFilters({ search:'', categorie:'', ville:'', prixMin:'', prixMax:'', statut:'' })
    setTimeout(() => fetchMaisons(), 100)
  }

  const handleLike = (id) => {
    setLikedProperties(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) newSet.delete(id)
      else newSet.add(id)
      return newSet
    })
  }

  const activeFiltersCount = Object.values(filters).filter(v => v).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header avec animation */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 text-blue-400 text-sm font-semibold uppercase tracking-widest mb-3">
            <Sparkles size={14} />
            <span>Notre catalogue</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            Toutes nos <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">propriétés</span>
          </h1>
          <p className="text-slate-400 text-lg">Découvrez notre sélection exclusive de résidences premium à Madagascar</p>
        </div>

        {/* Barre de recherche avancée */}
        <div className="mb-8">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-2 border border-white/10">
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="flex-1 relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={filters.search}
                  onChange={e => setFilters(f => ({...f, search: e.target.value}))}
                  onKeyDown={e => e.key === 'Enter' && fetchMaisons()}
                  placeholder="Rechercher par titre, ville ou quartier..."
                  className="w-full bg-transparent pl-11 pr-4 py-3.5 text-white placeholder-slate-500 focus:outline-none rounded-xl"
                />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowFilters(!showFilters)} 
                  className="relative flex items-center gap-2 px-5 py-3.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 hover:text-white transition-all border border-white/10"
                >
                  <Filter size={18} />
                  <span className="hidden sm:inline">Filtres</span>
                  {activeFiltersCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full text-xs flex items-center justify-center text-white">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>
                <button onClick={fetchMaisons} className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl text-white font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all">
                  <Search size={18} />
                  <span>Rechercher</span>
                </button>
              </div>
            </div>
          </div>

          {/* Panneau de filtres amélioré */}
          {showFilters && (
            <div className="mt-4 bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 animate-slide-down">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <SlidersHorizontal size={18} className="text-blue-400" />
                  Filtres avancés
                </h3>
                <button onClick={() => setShowFilters(false)} className="text-slate-400 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div>
                  <label className="text-slate-300 text-sm font-medium mb-2 block">Catégorie</label>
                  <select 
                    value={filters.categorie} 
                    onChange={e => setFilters(f => ({...f, categorie: e.target.value}))} 
                    className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="">Toutes catégories</option>
                    {categories.map(c => <option key={c} value={c}>{c.charAt(0)+c.slice(1).toLowerCase()}</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="text-slate-300 text-sm font-medium mb-2 block">Ville</label>
                  <select 
                    value={filters.ville} 
                    onChange={e => setFilters(f => ({...f, ville: e.target.value}))} 
                    className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="">Toutes villes</option>
                    {villes.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="text-slate-300 text-sm font-medium mb-2 block">Prix minimum (Ar)</label>
                  <input 
                    type="number" 
                    value={filters.prixMin} 
                    onChange={e => setFilters(f => ({...f, prixMin: e.target.value}))} 
                    placeholder="0" 
                    className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                
                <div>
                  <label className="text-slate-300 text-sm font-medium mb-2 block">Prix maximum (Ar)</label>
                  <input 
                    type="number" 
                    value={filters.prixMax} 
                    onChange={e => setFilters(f => ({...f, prixMax: e.target.value}))} 
                    placeholder="Illimité" 
                    className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6 pt-4 border-t border-white/10">
                <button onClick={fetchMaisons} className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-2.5 rounded-xl text-white font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all">
                  Appliquer les filtres
                </button>
                <button onClick={reset} className="flex items-center justify-center gap-2 px-6 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 hover:text-white transition-all">
                  <X size={16} />
                  Réinitialiser
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Barre de tri et résultats */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <p className="text-slate-400 text-sm flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-400 to-cyan-400 animate-pulse" />
            {maisons.length} résidence(s) trouvée(s)
          </p>
          
          <div className="flex items-center gap-3">
            <span className="text-slate-400 text-sm">Trier par :</span>
            <select 
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="default">Par défaut</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
              <option value="rooms">Nombre de chambres</option>
            </select>
          </div>
        </div>

        {/* Grille des propriétés */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden animate-pulse border border-white/10">
                <div className="h-56 bg-gradient-to-br from-blue-900/30 to-purple-900/30" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-white/10 rounded w-3/4" />
                  <div className="h-4 bg-white/10 rounded w-1/2" />
                  <div className="h-4 bg-white/10 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : maisons.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-full flex items-center justify-center">
              <Building size={40} className="text-slate-500" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-2">Aucune propriété trouvée</h3>
            <p className="text-slate-400 mb-6">Aucune résidence ne correspond à vos critères de recherche</p>
            <button onClick={reset} className="btn-primary inline-flex items-center gap-2">
              <RefreshCw size={16} />
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {maisons.map(m => (
              <PropertyCard 
                key={m.id} 
                maison={m} 
                isLiked={likedProperties.has(m.id)}
                onLike={() => handleLike(m.id)}
              />
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-down { animation: slide-down 0.3s ease-out; }
      `}</style>
    </div>
  )
}

function PropertyCard({ maison, isLiked, onLike }) {
  const mainImg = maison.images?.find((i: any) => i.type === 'PRINCIPALE') || maison.images?.[0]
  const isLouee = maison.statut === 'LOUEE' || maison.statut === 'RESERVEE'
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div 
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl blur-xl" />
      
      <div className="relative bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10 hover:border-white/20 transition-all">
        <div className="relative h-56 overflow-hidden">
          {mainImg ? (
            <img 
              src={`http://localhost:5000${mainImg.url}`} 
              alt={maison.titre} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-900/20 to-purple-900/20">
              <Building size={48} className="text-slate-600" />
            </div>
          )}
          
          {isLouee && (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center">
              <div className="bg-gradient-to-r from-red-600 to-red-500 text-white px-4 py-2 rounded-full font-bold text-sm flex items-center gap-2 shadow-lg">
                <CheckCircle size={16} /> DÉJÀ PRISE
              </div>
            </div>
          )}
          
          {/* Badge catégorie */}
          <div className="absolute top-4 left-4">
            <span className="bg-gradient-to-r from-blue-600 to-blue-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
              {maison.categorie}
            </span>
          </div>
          
          {/* Boutons action */}
          <div className="absolute top-4 right-4 flex gap-2">
            <button 
              onClick={onLike}
              className="bg-black/50 backdrop-blur-sm p-2 rounded-full hover:bg-red-500/80 transition-all transform hover:scale-110"
            >
              <Heart size={18} className={isLiked ? "fill-red-500 text-red-500" : "text-white"} />
            </button>
            <button className="bg-black/50 backdrop-blur-sm p-2 rounded-full hover:bg-blue-500/80 transition-all transform hover:scale-110">
              <Share2 size={18} className="text-white" />
            </button>
          </div>
          
          {/* Prix */}
          <div className="absolute bottom-4 right-4 bg-gradient-to-r from-black/80 to-black/60 backdrop-blur-sm text-white font-bold px-3 py-1.5 rounded-full text-sm shadow-lg">
            {maison.prixMensuel?.toLocaleString()} Ar<span className="text-xs text-slate-300">/mois</span>
          </div>
          
          {/* Overlay au survol */}
          {isHovered && !isLouee && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-center pb-4">
              <Link 
                to={`/proprietes/${maison.id}`}
                className="bg-white text-slate-900 px-6 py-2 rounded-full font-semibold text-sm hover:bg-blue-500 hover:text-white transition-all transform -translate-y-2 flex items-center gap-2 shadow-xl"
              >
                Voir détails
                <Eye size={14} />
              </Link>
            </div>
          )}
        </div>
        
        <div className="p-5">
          <h3 className="text-white font-semibold text-lg mb-1 group-hover:text-blue-400 transition-colors line-clamp-1">
            {maison.titre}
          </h3>
          
          <div className="flex items-center gap-1 text-slate-400 text-sm mb-3">
            <MapPin size={14} className="flex-shrink-0" />
            <span className="line-clamp-1">
              {maison.quartier ? `${maison.quartier}, ` : ''}{maison.ville}
            </span>
          </div>
          
          <div className="flex items-center gap-4 text-slate-400 text-sm mb-4 pb-3 border-b border-white/10">
            <span className="flex items-center gap-1.5">
              <BedDouble size={15} className="text-blue-400" /> 
              {maison.nombreChambres} ch.
            </span>
            <span className="flex items-center gap-1.5">
              <Bath size={15} className="text-blue-400" /> 
              {maison.nombreSalles} sdb
            </span>
            {maison.superficie && (
              <span className="flex items-center gap-1.5">
                <Zap size={15} className="text-blue-400" />
                {maison.superficie} m²
              </span>
            )}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Clock size={12} />
              <span>Référence: #{maison.id}</span>
            </div>
            <Link 
              to={`/proprietes/${maison.id}`}
              className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors group/link"
            >
              Détails
              <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

// Composant RefreshCw manquant
function RefreshCw(props) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 4v6h-6" />
      <path d="M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10" />
      <path d="M20.49 15a9 9 0 0 1-14.85 3.36L1 14" />
    </svg>
  )
}