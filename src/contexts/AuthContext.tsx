import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { User, AuthState } from '../types'
import { auth, setToken, clearToken, getToken } from '../lib/insforge'

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string) => Promise<void>
  signInWithGoogle: () => void
  signOut: () => void
  updateProfile: (data: Partial<User>) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setTokenState] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Check for existing session on mount
  useEffect(() => {
    const storedToken = getToken()
    if (storedToken) {
      setTokenState(storedToken)
      fetchUser(storedToken)
    } else {
      setIsLoading(false)
    }
  }, [])

  const fetchUser = async (authToken: string) => {
    try {
      // Get current user from InsForge
      setToken(authToken)
      const { data } = await auth.getUser()
      if (data?.user) {
        const insforgeUser = data.user
        setUser({
          id: insforgeUser.id,
          email: insforgeUser.email || '',
          name: insforgeUser.name || insforgeUser.email?.split('@')[0] || '',
          image: insforgeUser.image || undefined,
          role: 'client', // Default role, admin set via admin table
          createdAt: insforgeUser.createdAt || new Date().toISOString(),
        })
      }
    } catch (error) {
      console.error('Failed to fetch user:', error)
      clearToken()
      setTokenState(null)
    } finally {
      setIsLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const { data } = await auth.signIn({ email, password })
      if (data?.accessToken) {
        setTokenState(data.accessToken)
        setToken(data.accessToken)
        await fetchUser(data.accessToken)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const signUp = async (email: string, password: string, name: string) => {
    setIsLoading(true)
    try {
      const { data } = await auth.signUp({ 
        email, 
        password, 
        name,
        options: { emailRedirectTo: window.location.origin }
      })
      if (data?.accessToken) {
        setTokenState(data.accessToken)
        setToken(data.accessToken)
        await fetchUser(data.accessToken)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const signInWithGoogle = () => {
    auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        scopes: ['email', 'profile'],
      }
    })
  }

  const signOut = async () => {
    try {
      await auth.signOut()
    } catch (error) {
      console.error('Sign out error:', error)
    } finally {
      clearToken()
      setTokenState(null)
      setUser(null)
    }
  }

  const updateProfile = async (profileData: Partial<User>) => {
    // InsForge doesn't have a direct profile update, so we'd use the admin API
    if (user) {
      setUser({ ...user, ...profileData })
    }
  }

  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isLoading,
      isAdmin,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
