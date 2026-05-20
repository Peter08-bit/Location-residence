import { useState } from 'react'
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react'
import axios from 'axios'
import Swal from 'sweetalert2'

const API = 'http://localhost:5000/api'

export default function Contact() {
  const [form, setForm] = useState({ nom: '', email: '', sujet: '', message: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nom || !form.email || !form.message) {
      Swal.fire({ icon: 'warning', title: 'Champs manquants', text: 'Veuillez remplir tous les champs requis.', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
      return
    }
    setLoading(true)
    try {
      await axios.post(`${API}/contact`, form)
      Swal.fire({ icon: 'success', title: 'Message envoyé !', text: 'Nous vous répondrons dans les plus brefs délais.', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
      setForm({ nom: '', email: '', sujet: '', message: '' })
    } catch {
      Swal.fire({ icon: 'error', title: 'Erreur', text: 'Impossible d\'envoyer le message. Réessayez plus tard.', background: '#0d1526', color: '#fff', confirmButtonColor: '#2563eb' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-14">
        <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest mb-3 block">Contactez-nous</span>
        <h1 className="section-title">Nous sommes<br /><span className="gradient-text">à votre écoute</span></h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Form */}
        <div className="card-dark p-8">
          <h2 className="text-white font-semibold text-xl mb-6">Envoyez-nous un message</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-slate-400 text-sm mb-1.5 block">Nom complet *</label>
                <input value={form.nom} onChange={e => setForm(f => ({...f, nom: e.target.value}))} placeholder="Votre nom" className="input-field" />
              </div>
              <div>
                <label className="text-slate-400 text-sm mb-1.5 block">Email *</label>
                <input type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="votre@email.com" className="input-field" />
              </div>
            </div>
            <div>
              <label className="text-slate-400 text-sm mb-1.5 block">Sujet</label>
              <input value={form.sujet} onChange={e => setForm(f => ({...f, sujet: e.target.value}))} placeholder="Sujet de votre message" className="input-field" />
            </div>
            <div>
              <label className="text-slate-400 text-sm mb-1.5 block">Message *</label>
              <textarea value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))} rows={5} placeholder="Votre message..." className="input-field resize-none" />
            </div>
            <button type="submit" disabled={loading} className="w-full btn-primary flex items-center justify-center gap-2 py-4">
              {loading ? <span className="animate-spin">⏳</span> : <><Send size={16}/> Envoyer le message</>}
            </button>
          </form>
        </div>

        {/* Info */}
        <div className="space-y-6">
          {[
            { icon: MapPin, title: 'Adresse', lines: ['Antananarivo, Madagascar', 'Immeuble Résidence, Analakely'] },
            { icon: Phone, title: 'Téléphone', lines: ['+261 34 00 000 00', '+261 20 22 000 00'] },
            { icon: Mail, title: 'Email', lines: ['contact@location-residence.mg', 'support@location-residence.mg'] },
            { icon: Clock, title: 'Horaires', lines: ['Lundi - Vendredi: 8h - 18h', 'Samedi: 8h - 12h'] },
          ].map(({ icon: Icon, title, lines }) => (
            <div key={title} className="card-dark p-6 flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center shrink-0">
                <Icon size={20} className="text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold mb-1">{title}</h3>
                {lines.map(l => <p key={l} className="text-slate-400 text-sm">{l}</p>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
