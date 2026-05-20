import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, BedDouble, Bath, ArrowRight, Star, Shield, Clock, Headphones, ChevronDown } from 'lucide-react'
import axios from 'axios'

const API = 'http://localhost:5000/api'

// Ajoutez l'image de fond ici - remplacez l'URL par votre image
const HERO_BACKGROUND = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=2073&auto=format&fit=crop'

const stats = [
  { value: '500+', label: 'Propriétés disponibles' },
  { value: '1200+', label: 'Clients satisfaits' },
  { value: '10+', label: 'Villes couvertes' },
  { value: '98%', label: 'Taux de satisfaction' },
]

const features = [
  { icon: Shield, title: 'Sécurisé & Fiable', desc: 'Toutes nos propriétés sont vérifiées et certifiées pour votre sécurité.' },
  { icon: Clock, title: 'Rapide & Efficace', desc: 'Processus de location simplifié, réponse en moins de 24h.' },
  { icon: Star, title: 'Qualité Premium', desc: 'Des appartements haut de gamme avec tous les équipements modernes.' },
  { icon: Headphones, title: 'Support 24/7', desc: 'Notre équipe est disponible à tout moment pour vous aider.' },
]

const categories = ['APPARTEMENT','VILLA','STUDIO','DUPLEX','PENTHOUSE','MAISON']

export default function Home() {
  const [maisons, setMaisons] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [categorie, setCategorie] = useState('')

  useEffect(() => {
    axios.get(`${API}/maisons?statut=DISPONIBLE`).then(r => setMaisons(r.data.slice(0, 6))).catch(() => {})
  }, [])

  const filtered = maisons.filter(m =>
    (!search || m.titre?.toLowerCase().includes(search.toLowerCase()) || m.ville?.toLowerCase().includes(search.toLowerCase())) &&
    (!categorie || m.categorie === categorie)
  )

  return (
    <div className="overflow-hidden">
      {/* HERO avec image de fond */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        {/* Image de fond */}
        <div className="absolute inset-0">
          <img 
            src={HERO_BACKGROUND} 
            alt="Background" 
            className="w-full h-full object-cover"
          />
          {/* Overlay sombre pour la lisibilité */}
          <div className="absolute inset-0 bg-black/60" />
          {/* Dégradé supplémentaire */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-900/30" />
        </div>

        {/* Cercles décoratifs (gardés mais avec opacité réduite) */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-400/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          {/* Badge - couleur ajustée pour mieux ressortir sur l'image */}
          <div className="inline-flex items-center gap-2 bg-blue-900/40 backdrop-blur-sm border border-blue-700/40 rounded-full px-4 py-2 mb-8 animate-fade-up">
            <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            <span className="text-blue-200 text-sm font-medium">Nouvelle plateforme de location en ligne</span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold text-white mb-6 animate-fade-up leading-tight" style={{ animationDelay: '0.1s' }}>
            Trouvez votre{' '}
            <span className="gradient-text">résidence idéale</span>
            <br />à Madagascar
          </h1>

          <p className="text-slate-200 text-xl max-w-2xl mx-auto mb-12 animate-fade-up" style={{ animationDelay: '0.2s' }}>
            Des appartements, villas et studios de qualité premium dans les meilleures villes. Location simplifiée, vie améliorée.
          </p>

          {/* Search bar - fond légèrement plus opaque pour meilleure lisibilité */}
          <div className="max-w-3xl mx-auto animate-fade-up" style={{ animationDelay: '0.3s' }}>
            <div className="bg-black/40 backdrop-blur-md rounded-2xl p-2 flex flex-col md:flex-row gap-2 shadow-2xl shadow-black/40 border border-white/10">
              <div className="flex-1 relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                <input
                  type="text"
                  placeholder="Ville, quartier, titre..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-transparent pl-11 pr-4 py-4 text-white placeholder-slate-400 focus:outline-none"
                />
              </div>
              <select
                value={categorie}
                onChange={e => setCategorie(e.target.value)}
                className="bg-transparent text-slate-200 px-4 py-4 focus:outline-none border-t md:border-t-0 md:border-l border-white/10 cursor-pointer"
              >
                <option value="" className="bg-[#0d1526]">Toutes catégories</option>
                {categories.map(c => <option key={c} value={c} className="bg-[#0d1526]">{c.charAt(0)+c.slice(1).toLowerCase()}</option>)}
              </select>
              <Link
                to={`/proprietes${search || categorie ? `?search=${search}&categorie=${categorie}` : ''}`}
                className="btn-primary px-8 py-4 rounded-xl whitespace-nowrap"
              >
                Rechercher
              </Link>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="mt-20 flex flex-col items-center gap-2 text-slate-400 animate-bounce">
            <span className="text-xs tracking-widest uppercase">Découvrir</span>
            <ChevronDown size={20} />
          </div>
        </div>
      </section>

      {/* STATS - inchangé */}
      <section className="py-16 border-y border-blue-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-4xl font-display font-bold gradient-text mb-2">{value}</div>
                <div className="text-slate-400 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROPERTIES - inchangé */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest mb-3 block">Propriétés en vedette</span>
            <h2 className="section-title">Nos meilleures<br />résidences disponibles</h2>
          </div>
          <Link to="/proprietes" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 font-semibold transition-colors">
            Voir toutes <ArrowRight size={16} />
          </Link>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <div className="text-6xl mb-4">🏠</div>
            <p>Aucune propriété disponible pour le moment.</p>
            <p className="text-sm mt-2">Vérifiez que le backend est démarré.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((m, i) => (
              <PropertyCard key={m.id} maison={m} delay={i * 0.1} />
            ))}
          </div>
        )}
      </section>

      {/* FEATURES - inchangé */}
      <section className="py-20 bg-gradient-to-b from-transparent via-blue-950/10 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest mb-3 block">Pourquoi nous choisir</span>
            <h2 className="section-title">Une expérience de location<br /><span className="gradient-text">sans pareil</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card-dark p-6 text-center group">
                <div className="w-14 h-14 bg-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:bg-blue-600/30 transition-colors">
                  <Icon size={24} className="text-blue-400" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner - inchangé */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative bg-gradient-to-r from-blue-900/50 via-blue-800/30 to-blue-900/50 border border-blue-700/30 rounded-3xl p-12 text-center overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(37,99,235,0.3) 0%, transparent 70%)'
          }} />
          <div className="relative">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Prêt à trouver votre<br /><span className="gradient-text">nouvelle résidence ?</span>
            </h2>
            <p className="text-slate-300 text-lg mb-8 max-w-xl mx-auto">
              Inscrivez-vous gratuitement et accédez à des centaines de propriétés premium.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="http://localhost:3001/register" className="btn-primary text-base px-8 py-4">
                Commencer maintenant
              </a>
              <Link to="/proprietes" className="btn-outline text-base px-8 py-4">
                Voir les propriétés
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function PropertyCard({ maison, delay }: { maison: any; delay: number }) {
  const mainImg = maison.images?.find((i: any) => i.type === 'PRINCIPALE') || maison.images?.[0]
  const isLouee = maison.statut === 'LOUEE' || maison.statut === 'RESERVEE'

  return (
    <Link to={`/proprietes/${maison.id}`} className="card-dark overflow-hidden group block animate-fade-up" style={{ animationDelay: `${delay}s` }}>
      <div className="relative h-52 overflow-hidden bg-blue-900/20">
        {mainImg ? (
          <img src={`http://localhost:5000${mainImg.url}`} alt={maison.titre} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600">
            <span className="text-5xl">🏠</span>
          </div>
        )}
        {isLouee && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="bg-red-600 text-white px-4 py-2 rounded-full font-bold text-sm">DÉJÀ PRISE</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className={`badge ${isLouee ? 'bg-red-900/80 text-red-300' : 'bg-blue-900/80 text-blue-300'}`}>
            {maison.categorie}
          </span>
        </div>
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white text-sm font-bold px-3 py-1 rounded-xl">
          {maison.prixMensuel?.toLocaleString()} Ar/mois
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-white font-semibold text-lg mb-1 group-hover:text-blue-400 transition-colors line-clamp-1">{maison.titre}</h3>
        <div className="flex items-center gap-1 text-slate-400 text-sm mb-4">
          <MapPin size={13} />
          <span>{maison.quartier ? `${maison.quartier}, ` : ''}{maison.ville}</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400 text-sm">
          <span className="flex items-center gap-1"><BedDouble size={14} /> {maison.nombreChambres} ch.</span>
          <span className="flex items-center gap-1"><Bath size={14} /> {maison.nombreSalles} sdb</span>
          {maison.superficie && <span>{maison.superficie} m²</span>}
        </div>
      </div>
    </Link>
  )
}