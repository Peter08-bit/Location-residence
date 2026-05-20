import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import axios from 'axios'
import { io, Socket } from 'socket.io-client'

const API = 'http://localhost:5000/api'
const SOCKET_URL = 'http://localhost:5000'

interface User {
  id: string
  nom: string
  prenom: string
  email: string
  role: 'ADMIN' | 'CLIENT'
  statut: string
  avatar?: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  socket: Socket | null
  loading: boolean
  login: (email: string, password: string) => Promise<any>
  register: (data: any) => Promise<void>
  logout: () => void
  notifCount: number
  setNotifCount: (n: number) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
  const [socket, setSocket] = useState<Socket | null>(null)
  const [loading, setLoading] = useState(true)
  const [notifCount, setNotifCount] = useState(0)

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      axios.get(`${API}/auth/me`)
        .then(r => {
          setUser(r.data.user)
          initSocket(r.data.user)
          fetchNotifCount()
        })
        .catch(() => { localStorage.removeItem('token'); setToken(null) })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [token])

  const initSocket = (u: User) => {
    const s = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 3,
    })
    s.emit('join', u.id)
    if (u.role === 'ADMIN') s.emit('join_admin')
    s.on('notification', () => setNotifCount(c => c + 1))
    s.on('nouvelle_demande', () => setNotifCount(c => c + 1))
    s.on('nouveau_paiement', () => setNotifCount(c => c + 1))
    s.on('connect_error', (err) => console.warn('Socket connexion échouée (optionnel):', err.message))
    setSocket(s)
  }

  const fetchNotifCount = () => {
    axios.get(`${API}/notifications/count`)
      .then(r => setNotifCount(r.data.count))
      .catch(() => {})
  }

  const login = async (email: string, motDePasse: string) => {
    const res = await axios.post(`${API}/auth/login`, { email, motDePasse })
    const { token: t, user: u } = res.data
    localStorage.setItem('token', t)
    axios.defaults.headers.common['Authorization'] = `Bearer ${t}`
    setToken(t)
    setUser(u)
    initSocket(u)
    return u  // Return user so caller can navigate
  }

  const register = async (data: any) => {
    const res = await axios.post(`${API}/auth/register`, data)
    const { token: t, user: u } = res.data
    localStorage.setItem('token', t)
    axios.defaults.headers.common['Authorization'] = `Bearer ${t}`
    setToken(t)
    setUser(u)
  }

  const logout = () => {
    localStorage.removeItem('token')
    delete axios.defaults.headers.common['Authorization']
    setToken(null)
    setUser(null)
    socket?.disconnect()
    setSocket(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, socket, loading, login, register, logout, notifCount, setNotifCount }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
