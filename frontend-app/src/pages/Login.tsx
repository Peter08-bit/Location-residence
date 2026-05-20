import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Building2, Eye, EyeOff, LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Swal from 'sweetalert2'

export default function Login() {
  const [form, setForm] = useState({ email: '', motDePasse: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.email || !form.motDePasse) {
      return Swal.fire({ icon: 'warning', title: 'Champs requis', text: 'Veuillez remplir tous les champs.', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
    }
    setLoading(true)
    try {
      const u = await login(form.email, form.motDePasse)
      // Navigate based on role
      if (u && u.role === 'ADMIN') {
        navigate('/admin')
      } else {
        navigate('/app')
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Erreur de connexion'
      Swal.fire({ icon: 'error', title: 'Connexion échouée', text: msg, background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1e] relative overflow-hidden">
      {/* BG effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-400/5 rounded-full blur-3xl" />
      <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage:'linear-gradient(rgba(59,130,246,1) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,1) 1px,transparent 1px)', backgroundSize:'50px 50px' }} />

      <div className="relative w-full max-w-md mx-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-400 rounded-2xl shadow-2xl shadow-blue-900/50 mb-4">
            <Building2 size={28} className="text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Location du Résidence</h1>
          <p className="text-slate-400 text-sm mt-1">Connectez-vous à votre compte</p>
        </div>

        <div className="card-dark p-8 shadow-2xl shadow-black/50">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-slate-300 text-sm font-medium mb-2 block">Adresse email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="votre@email.com"
                className="input-field"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium mb-2 block">Mot de passe</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={form.motDePasse}
                  onChange={e => setForm(f => ({ ...f, motDePasse: e.target.value }))}
                  placeholder="••••••••"
                  className="input-field pr-12"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary py-4 flex items-center justify-center gap-2 mt-2">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><LogIn size={18} /> Se connecter</>}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-blue-900/30 text-center">
            <p className="text-slate-400 text-sm">
              Pas encore de compte ?{' '}
              <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                Créer un compte
              </Link>
            </p>
          </div>
          <div className="mt-3 text-center">
            <a href="http://localhost:3000" className="text-xs text-slate-500 hover:text-slate-400 transition-colors">
              ← Retour au site vitrine
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
