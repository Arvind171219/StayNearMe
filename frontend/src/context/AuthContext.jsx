import { createContext, useContext, useState, useEffect } from 'react'
import API from '../api/axios'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) {
      setUser(JSON.parse(stored))
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password })
    const userData = res.data
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
    return userData
  }

  const sendOtp = async (phoneNumber) => {
    const res = await API.post('/auth/send-otp', { phoneNumber })
    return res.data
  }

  const verifyOtp = async (phoneNumber, otp) => {
    const res = await API.post('/auth/verify-otp', { phoneNumber, otp })
    const userData = res.data
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
    return userData
  }

  const register = async (name, email, password, role, phoneNumber) => {
    const res = await API.post('/auth/register', { name, email, password, role, phoneNumber })
    const userData = res.data
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
    return userData
  }

  const logout = () => {
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, sendOtp, verifyOtp, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}
