import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Eye, EyeOff, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Swal from 'sweetalert2'

export default function Register() {
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', telephone: '', motDePasse: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nom || !form.prenom || !form.email || !form.motDePasse) {
      return Swal.fire({ icon: 'warning', title: 'Champs requis', text: 'Veuillez remplir tous les champs obligatoires.', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
    }
    if (form.motDePasse !== form.confirm) {
      return Swal.fire({ icon: 'error', title: 'Erreur', text: 'Les mots de passe ne correspondent pas.', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
    }
    if (form.motDePasse.length < 6) {
      return Swal.fire({ icon: 'warning', title: 'Mot de passe trop court', text: 'Minimum 6 caractères.', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
    }
    setLoading(true)
    try {
      await register({ nom: form.nom, prenom: form.prenom, email: form.email, telephone: form.telephone, motDePasse: form.motDePasse })
      Swal.fire({ icon: 'success', title: 'Compte créé !', text: 'Bienvenue sur Location du Résidence.', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
    } catch (err: any) {
      Swal.fire({ icon: 'error', title: 'Erreur', text: err.response?.data?.error || 'Erreur lors de l\'inscription', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
    } finally {
      setLoading(false)
    }
  }

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1e] relative overflow-hidden py-10">
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl" />
      <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage:'linear-gradient(rgba(59,130,246,1) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,1) 1px,transparent 1px)', backgroundSize:'50px 50px' }} />

      <div className="relative w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-400 rounded-2xl shadow-2xl shadow-blue-900/50 mb-4">
            <Building2 size={28} className="text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Créer un compte</h1>
          <p className="text-slate-400 text-sm mt-1">Rejoignez Location du Résidence</p>
        </div>

        <div className="card-dark p-8 shadow-2xl shadow-black/50">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 text-sm font-medium mb-1.5 block">Nom *</label>
                <input value={form.nom} onChange={f('nom')} placeholder="Nom" className="input-field" />
              </div>
              <div>
                <label className="text-slate-300 text-sm font-medium mb-1.5 block">Prénom *</label>
                <input value={form.prenom} onChange={f('prenom')} placeholder="Prénom" className="input-field" />
              </div>
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block">Email *</label>
              <input type="email" value={form.email} onChange={f('email')} placeholder="votre@email.com" className="input-field" />
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block">Téléphone</label>
              <input value={form.telephone} onChange={f('telephone')} placeholder="+261 34 00 000 00" className="input-field" />
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block">Mot de passe *</label>
              <div className="relative">
                <input type={show ? 'text' : 'password'} value={form.motDePasse} onChange={f('motDePasse')} placeholder="Min. 6 caractères" className="input-field pr-12" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block">Confirmer le mot de passe *</label>
              <input type="password" value={form.confirm} onChange={f('confirm')} placeholder="Répéter le mot de passe" className="input-field" />
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary py-4 flex items-center justify-center gap-2 mt-2">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><UserPlus size={18} /> Créer mon compte</>}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-blue-900/30 text-center">
            <p className="text-slate-400 text-sm">
              Déjà un compte ?{' '}
              <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">Se connecter</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
