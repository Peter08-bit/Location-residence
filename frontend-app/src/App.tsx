import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
// Public
import Login from './pages/Login'
import Register from './pages/Register'
// Client
import AppLayout from './components/AppLayout'
import Dashboard from './pages/client/Dashboard'
import MaisonsList from './pages/client/MaisonsList'
import MaisonDetail from './pages/client/MaisonDetail'
import MesLocations from './pages/client/MesLocations'
import Paiements from './pages/client/Paiements'
import Notifications from './pages/client/Notifications'
import Profil from './pages/client/Profil'
// Admin
import AdminLayout from './components/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminMaisons from './pages/admin/AdminMaisons'
import AdminLocations from './pages/admin/AdminLocations'
import AdminClients from './pages/admin/AdminClients'
import AdminDemandes from './pages/admin/AdminDemandes'
import AdminPaiements from './pages/admin/AdminPaiements'
import AdminNotifications from './pages/admin/AdminNotifications'
import AdminBlog from './pages/admin/AdminBlog'
import AdminContacts from './pages/admin/AdminContacts'

function PrivateRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/app" replace />
  return <>{children}</>
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
  if (user) return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/app'} replace />
  return <>{children}</>
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

          {/* Client App */}
          <Route path="/app" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="maisons" element={<MaisonsList />} />
            <Route path="maisons/:id" element={<MaisonDetail />} />
            <Route path="locations" element={<MesLocations />} />
            <Route path="paiements" element={<Paiements />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profil" element={<Profil />} />
          </Route>

          {/* Admin */}
          <Route path="/admin" element={<PrivateRoute adminOnly><AdminLayout /></PrivateRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="maisons" element={<AdminMaisons />} />
            <Route path="locations" element={<AdminLocations />} />
            <Route path="clients" element={<AdminClients />} />
            <Route path="demandes" element={<AdminDemandes />} />
            <Route path="paiements" element={<AdminPaiements />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="blog" element={<AdminBlog />} />
            <Route path="contacts" element={<AdminContacts />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
