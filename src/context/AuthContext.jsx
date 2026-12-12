import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const TOKEN_KEY = 'talabat_token'
const USER_KEY = 'talabat_user'

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => readStoredUser())

  const login = useCallback((authData) => {
    const nextUser = {
      userId: authData.userId,
      fullName: authData.fullName,
      email: authData.email,
      role: authData.role,
    }

    localStorage.setItem(TOKEN_KEY, authData.token)
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
    setToken(authData.token)
    setUser(nextUser)
  }, [])

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev
      const updated = { ...prev, ...updates }
      localStorage.setItem(USER_KEY, JSON.stringify(updated))
      return updated
    })
  }, [])

  const logout = useCallback(() => {
    const stored = readStoredUser()
    if (stored?.userId) {
      localStorage.removeItem(`talabat_cart_${stored.userId}`)
    }

    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
    navigate('/login')
  }, [navigate])

  // Handle expired/invalid tokens signaled by axiosClient
  useEffect(() => {
    window.addEventListener('talabat:unauthorized', logout)
    return () => window.removeEventListener('talabat:unauthorized', logout)
  }, [logout])

  const value = {
    user,
    token,
    role: user?.role ?? null,
    isAuthenticated: Boolean(token && user),
    login,
    logout,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}