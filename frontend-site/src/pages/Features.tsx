// Features page
import { Shield, Clock, Bell, CreditCard, Home, Lock, BarChart3, Smartphone } from 'lucide-react'

const feats = [
  { icon: Home, title: 'Catalogue complet', desc: 'Toutes nos propriétés avec photos détaillées de chaque pièce : chambre, salon, bureau, cuisine, salle de bain.' },
  { icon: CreditCard, title: 'Paiement multiple', desc: 'MVola, Orange Money, Airtel Money, carte bancaire ou virement. Payez comme vous voulez.' },
  { icon: Bell, title: 'Notifications temps réel', desc: 'Recevez des alertes instantanées pour vos demandes, paiements et renouvellements de contrat.' },
  { icon: Clock, title: 'Rappels automatiques', desc: 'Notre système vous rappelle automatiquement 3 jours avant la date limite de paiement.' },
  { icon: Shield, title: 'Sécurité garantie', desc: 'Authentification sécurisée, données chiffrées, et vérification stricte de chaque propriété.' },
  { icon: Lock, title: 'Gestion des contrats', desc: 'Renouvelez votre contrat en ligne. Si vous ne souhaitez pas continuer, votre accès est automatiquement désactivé.' },
  { icon: BarChart3, title: 'Dashboard admin', desc: 'Tableau de bord avec histogrammes et statistiques en temps réel pour les administrateurs.' },
  { icon: Smartphone, title: 'Application mobile', desc: 'Interface responsive optimisée pour tous les appareils : PC, tablette et téléphone.' },
]

export function Features() {
  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest mb-3 block">Nos fonctionnalités</span>
        <h1 className="section-title">Tout ce dont vous<br /><span className="gradient-text">avez besoin</span></h1>
        <p className="text-slate-400 max-w-2xl mx-auto mt-4">Une plateforme complète pour simplifier votre expérience de location.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {feats.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card-dark p-6 group hover:-translate-y-1 transition-transform duration-300">
            <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600/30 transition-colors">
              <Icon size={22} className="text-blue-400" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      {/* Process steps */}
      <div className="mt-20">
        <h2 className="text-center section-title mb-12">Comment ça<br /><span className="gradient-text">fonctionne ?</span></h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Inscrivez-vous', desc: 'Créez votre compte en quelques minutes sur notre application.' },
            { step: '02', title: 'Choisissez', desc: 'Parcourez les propriétés et choisissez celle qui vous convient.' },
            { step: '03', title: 'Demandez', desc: 'Soumettez votre demande de location avec le formulaire dédié.' },
            { step: '04', title: 'Emménagez', desc: 'Après validation et paiement, vous êtes chez vous !' },
          ].map(({ step, title, desc }) => (
            <div key={step} className="card-dark p-6 text-center relative">
              <div className="text-6xl font-display font-bold text-blue-900/50 mb-4">{step}</div>
              <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
              <p className="text-slate-400 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
export default Features
