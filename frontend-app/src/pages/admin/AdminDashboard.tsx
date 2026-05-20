import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart, Line, PieChart, Pie, Cell } from 'recharts'
import { Home, Users, FileText, CreditCard, TrendingUp, CheckCircle, XCircle } from 'lucide-react'
import axios from 'axios'

const API = 'http://localhost:5000/api'
const COLORS = ['#2563eb','#3b82f6','#60a5fa','#93c5fd','#bfdbfe','#1d4ed8']

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    axios.get(`${API}/admin/dashboard`).then(r=>{setData(r.data);setLoading(false)}).catch(()=>setLoading(false))
  },[])

  if (loading) return <div className="text-center py-20 text-slate-400"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"/><p>Chargement du tableau de bord...</p></div>
  if (!data) return <div className="text-center py-20 text-slate-500">Impossible de charger les données</div>

  const { stats, histogramme, categories } = data

  const statCards = [
    { icon: Home, label: 'Total maisons', val: stats.totalMaisons, sub: `${stats.maisonsDispo} dispo. / ${stats.maisonsLouees} louées`, color: 'blue' },
    { icon: Users, label: 'Clients', val: stats.totalClients, sub: 'Comptes actifs', color: 'green' },
    { icon: FileText, label: 'Locations', val: stats.totalLocations, sub: `${stats.locationsActives} active(s)`, color: 'purple' },
    { icon: CreditCard, label: 'Revenus total', val: `${(stats.revenus||0).toLocaleString()} Ar`, sub: `Ce mois: ${(stats.revenusMois||0).toLocaleString()} Ar`, color: 'amber' },
  ]
  const colorMap: Record<string,string> = { blue:'bg-blue-600/20 text-blue-400', green:'bg-green-600/20 text-green-400', purple:'bg-purple-600/20 text-purple-400', amber:'bg-amber-600/20 text-amber-400' }

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">Tableau de bord Admin</h1>
        <p className="text-slate-400 mt-1">Vue d'ensemble de votre plateforme</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({icon:Icon,label,val,sub,color})=>(
          <div key={label} className="card-dark p-5">
            <div className="flex items-center gap-4 mb-3">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colorMap[color]}`}><Icon size={20}/></div>
              <div className="text-2xl font-bold text-white">{val}</div>
            </div>
            <div className="text-sm font-medium text-white">{label}</div>
            <div className="text-xs text-slate-500 mt-0.5">{sub}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Histogramme */}
        <div className="lg:col-span-2 card-dark p-6">
          <h2 className="text-white font-semibold mb-1">Activité des 6 derniers mois</h2>
          <p className="text-slate-500 text-xs mb-5">Locations et revenus</p>
          <ResponsiveContainer width="100%" height={240}>
            <ComposedChart data={histogramme}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis dataKey="mois" tick={{fill:'#64748b',fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis yAxisId="left" tick={{fill:'#64748b',fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis yAxisId="right" orientation="right" tick={{fill:'#64748b',fontSize:11}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{background:'#0d1526',border:'1px solid #1e3a5f',borderRadius:'12px',color:'#fff'}}/>
              <Bar yAxisId="left" dataKey="locations" fill="#2563eb" radius={[4,4,0,0]} name="Locations"/>
              <Line yAxisId="right" type="monotone" dataKey="revenus" stroke="#60a5fa" strokeWidth={2} dot={{fill:'#60a5fa',r:3}} name="Revenus (Ar)"/>
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart categories */}
        <div className="card-dark p-6">
          <h2 className="text-white font-semibold mb-1">Par catégorie</h2>
          <p className="text-slate-500 text-xs mb-5">Répartition des maisons</p>
          {categories.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={categories} cx="50%" cy="50%" outerRadius={65} dataKey="count" nameKey="categorie" strokeWidth={0}>
                    {categories.map((_:any,i:number)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                  </Pie>
                  <Tooltip contentStyle={{background:'#0d1526',border:'1px solid #1e3a5f',borderRadius:'12px',color:'#fff'}}/>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {categories.map((c:any,i:number)=>(
                  <div key={c.categorie} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full" style={{background:COLORS[i%COLORS.length]}}/><span className="text-slate-300">{c.categorie}</span></div>
                    <span className="text-white font-semibold">{c.count}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <div className="text-center text-slate-500 py-10">Aucune donnée</div>}
        </div>
      </div>

      {/* Bar chart maisons */}
      <div className="card-dark p-6">
        <h2 className="text-white font-semibold mb-1">Revenus mensuels</h2>
        <p className="text-slate-500 text-xs mb-5">Histogramme des revenus sur 6 mois</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={histogramme}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f"/>
            <XAxis dataKey="mois" tick={{fill:'#64748b',fontSize:11}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fill:'#64748b',fontSize:11}} axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{background:'#0d1526',border:'1px solid #1e3a5f',borderRadius:'12px',color:'#fff'}} formatter={(v:any)=>[`${Number(v).toLocaleString()} Ar`,'Revenus']}/>
            <Bar dataKey="revenus" radius={[6,6,0,0]}>
              {histogramme.map((_:any,i:number)=><Cell key={i} fill={`rgba(37,99,235,${0.4+i*0.1})`}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
