import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapPin, BedDouble, Bath, Ruler, ArrowLeft, ExternalLink, Check } from 'lucide-react'
import axios from 'axios'

const API = 'http://localhost:5000/api'
const typeLabels: Record<string, string> = {
  PRINCIPALE: 'Vue principale', CHAMBRE: 'Chambre', SALON: 'Salon', CUISINE: 'Cuisine',
  SALLE_DE_BAIN: 'Salle de bain', BUREAU: 'Bureau', SALLE_A_MANGER: 'Salle à manger',
  EXTERIEUR: 'Extérieur', AUTRE: 'Autre'
}

export default function PropertyDetail() {
  const { id } = useParams()
  const [maison, setMaison] = useState<any>(null)
  const [selectedImg, setSelectedImg] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    axios.get(`${API}/maisons/${id}`).then(r => { setMaison(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [id])

  if (loading) return <div className="pt-32 text-center text-slate-400"><div className="text-4xl animate-spin mb-4">⏳</div>Chargement...</div>
  if (!maison) return <div className="pt-32 text-center text-slate-400">Propriété non trouvée</div>

  const isLouee = maison.statut === 'LOUEE' || maison.statut === 'RESERVEE'
  const imgs = maison.images || []
  const equip = maison.equipements ? maison.equipements.split(',').map((e: string) => e.trim()) : []

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Back */}
      <Link to="/proprietes" className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
        <ArrowLeft size={18} /> Retour aux propriétés
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: images + details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main image */}
          <div className="relative rounded-2xl overflow-hidden h-80 md:h-96 bg-blue-900/20">
            {imgs[selectedImg] ? (
              <img src={`http://localhost:5000${imgs[selectedImg].url}`} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl">🏠</div>
            )}
            {isLouee && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="bg-red-600 text-white px-6 py-3 rounded-2xl font-bold text-xl">DÉJÀ PRISE</span>
              </div>
            )}
            <div className="absolute top-4 left-4">
              <span className="badge bg-blue-900/80 text-blue-300 text-sm">{maison.categorie}</span>
            </div>
          </div>

          {/* Thumbnails by type */}
          {imgs.length > 1 && (
            <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
              {imgs.map((img: any, i: number) => (
                <button key={i} onClick={() => setSelectedImg(i)} className={`relative rounded-xl overflow-hidden h-16 border-2 transition-all ${selectedImg === i ? 'border-blue-500' : 'border-transparent'}`}>
                  <img src={`http://localhost:5000${img.url}`} alt="" className="w-full h-full object-cover" />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-[9px] text-center text-white px-1 py-0.5 truncate">
                    {typeLabels[img.type] || img.type}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Info */}
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-2">{maison.titre}</h1>
            <div className="flex items-center gap-2 text-slate-400 mb-6">
              <MapPin size={16} className="text-blue-400" />
              <span>{maison.adresse}, {maison.quartier && `${maison.quartier}, `}{maison.ville}</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { icon: BedDouble, label: 'Chambres', val: maison.nombreChambres },
                { icon: Bath, label: 'Salle de bain', val: maison.nombreSalles },
                { icon: Ruler, label: 'Superficie', val: maison.superficie ? `${maison.superficie} m²` : 'N/A' },
                { icon: MapPin, label: 'Ville', val: maison.ville },
              ].map(({ icon: Icon, label, val }) => (
                <div key={label} className="card-dark p-4 text-center">
                  <Icon size={20} className="text-blue-400 mx-auto mb-2" />
                  <div className="text-white font-semibold">{val}</div>
                  <div className="text-slate-500 text-xs mt-1">{label}</div>
                </div>
              ))}
            </div>

            <div className="prose-custom">
              <h3 className="text-white font-semibold text-xl mb-3">Description</h3>
              <p className="text-slate-400 leading-relaxed">{maison.description}</p>
            </div>

            {equip.length > 0 && (
              <div className="mt-8">
                <h3 className="text-white font-semibold text-xl mb-4">Équipements & Commodités</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {equip.map((e: string) => (
                    <div key={e} className="flex items-center gap-2 text-slate-300 text-sm">
                      <Check size={14} className="text-blue-400 shrink-0" />
                      <span>{e}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Pricing card */}
        <div className="lg:col-span-1">
          <div className="card-dark p-6 sticky top-28">
            <div className="text-center mb-6 pb-6 border-b border-blue-900/30">
              <div className="text-4xl font-display font-bold gradient-text">{maison.prixMensuel?.toLocaleString()}</div>
              <div className="text-slate-400 text-sm">Ar / mois</div>
              {maison.caution && (
                <div className="mt-2 text-slate-500 text-xs">Caution: {maison.caution.toLocaleString()} Ar</div>
              )}
            </div>

            <div className="space-y-3 mb-6 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Statut</span>
                <span className={`font-semibold ${isLouee ? 'text-red-400' : 'text-green-400'}`}>
                  {isLouee ? 'Déjà prise' : 'Disponible'}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Catégorie</span>
                <span className="text-white">{maison.categorie}</span>
              </div>
              {maison.superficie && (
                <div className="flex justify-between text-slate-400">
                  <span>Superficie</span>
                  <span className="text-white">{maison.superficie} m²</span>
                </div>
              )}
            </div>

            {!isLouee ? (
              <a href={`http://localhost:3001/maisons/${maison.id}`} className="w-full btn-primary flex items-center justify-center gap-2 py-4">
                <ExternalLink size={16} />
                Louer cette résidence
              </a>
            ) : (
              <div className="w-full bg-red-900/20 border border-red-800/40 text-red-400 text-center py-4 rounded-xl font-semibold">
                Cette propriété n'est pas disponible
              </div>
            )}
            <p className="text-slate-500 text-xs text-center mt-3">Inscription requise pour louer</p>
          </div>
        </div>
      </div>
    </div>
  )
}
