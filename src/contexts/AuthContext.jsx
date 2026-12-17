
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'

import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)

  const [authLoading, setAuthLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)

  // Initialize authentication
  useEffect(() => {
    let mounted = true

    async function initializeAuth() {
      const { data, error } =
        await supabase.auth.getSession()

      if (!mounted) return

      if (error) {
        console.error('Auth error:', error.message)
      }

      setSession(data.session)
      setUser(data.session?.user ?? null)
      setAuthLoading(false)
    }

    initializeAuth()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        if (!mounted) return

        setSession(newSession)
        setUser(newSession?.user ?? null)
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Load user profile
  useEffect(() => {
    let active = true

    async function loadProfile() {
      if (!user) {
        setProfile(null)
        setProfileLoading(false)
        return
      }

      setProfileLoading(true)

      const { data, error } = await supabase
        .from('azzura_profiles')
        .select('id, full_name, role, branch_id, created_at')
        .eq('id', user.id)
        .maybeSingle()

      if (!active) return

      if (error) {
        console.error(
          'Gagal memuat profil:',
          error.message
        )

        setProfile(null)
      } else {
        setProfile(data)
      }

      setProfileLoading(false)
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [user])

  // Login
  async function login(email, password) {
    return await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    })
  }

  // Logout
  async function logout() {
    return await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading: authLoading || profileLoading,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth harus digunakan di dalam AuthProvider'
    )
  }

  return context
}
