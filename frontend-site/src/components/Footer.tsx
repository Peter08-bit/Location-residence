import { Link } from 'react-router-dom'
import { Building2, Phone, Mail, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-[#060d1a] border-t border-blue-900/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center">
                <Building2 size={20} className="text-white" />
              </div>
              <div>
                <div className="font-display text-lg font-bold text-white">Location</div>
                <div className="text-xs text-blue-400 font-semibold tracking-widest uppercase">du Résidence</div>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Votre partenaire de confiance pour trouver l'appartement idéal à Madagascar. Des résidences de qualité, une gestion transparente.
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-blue-900/30 border border-blue-800/40 flex items-center justify-center text-slate-400 hover:text-blue-400 hover:border-blue-500/60 transition-all">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-white font-semibold mb-5 text-sm uppercase tracking-widest">Navigation</h3>
            <ul className="space-y-3">
              {[
                { to: '/', label: 'Accueil' },
                { to: '/proprietes', label: 'Propriétés' },
                { to: '/fonctionnalites', label: 'Fonctionnalités' },
                { to: '/blog', label: 'Blog' },
                { to: '/contact', label: 'Contact' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-slate-400 hover:text-blue-400 text-sm transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Catégories */}
          <div>
            <h3 className="text-white font-semibold mb-5 text-sm uppercase tracking-widest">Catégories</h3>
            <ul className="space-y-3">
              {['Appartements', 'Villas', 'Studios', 'Duplex', 'Penthouses', 'Maisons'].map(cat => (
                <li key={cat}>
                  <Link to={`/proprietes?categorie=${cat.toUpperCase()}`} className="text-slate-400 hover:text-blue-400 text-sm transition-colors">{cat}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-5 text-sm uppercase tracking-widest">Contact</h3>
            <ul className="space-y-4">
              {[
                { icon: MapPin, text: 'Antananarivo, Madagascar' },
                { icon: Phone, text: '+261 34 00 000 00' },
                { icon: Mail, text: 'contact@location-residence.mg' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                  <Icon size={16} className="text-blue-400 mt-0.5 shrink-0" />
                  <span className="text-slate-400 text-sm">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-blue-900/20 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-sm">© 2024 Location du Résidence. Tous droits réservés.</p>
          <div className="flex gap-6 text-sm text-slate-500">
            <a href="#" className="hover:text-blue-400 transition-colors">Politique de confidentialité</a>
            <a href="#" className="hover:text-blue-400 transition-colors">Conditions d'utilisation</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
