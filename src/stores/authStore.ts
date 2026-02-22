import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Profile } from '@/types'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { DEMO_USER, DEMO_PROFILE } from '@/lib/demo-data'

interface AuthState {
  user: { id: string; email: string } | null
  profile: Profile | null
  isLoading: boolean
  isOnboarded: boolean
  isDemoMode: boolean
  setUser: (user: { id: string; email: string } | null) => void
  setProfile: (profile: Profile | null) => void
  setIsOnboarded: (v: boolean) => void
  fetchProfile: () => Promise<void>
  signOut: () => Promise<void>
  loginDemo: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      isLoading: true,
      isOnboarded: false,
      isDemoMode: !isSupabaseConfigured,

      setUser: (user) => set({ user }),
      setProfile: (profile) => set({ profile }),
      setIsOnboarded: (v) => set({ isOnboarded: v }),

      loginDemo: () => {
        set({
          user: DEMO_USER,
          profile: DEMO_PROFILE,
          isOnboarded: true,
          isDemoMode: true,
        })
      },

      fetchProfile: async () => {
        const user = get().user
        if (!user) return
        if (!isSupabaseConfigured) {
          set({ profile: DEMO_PROFILE, isOnboarded: true })
          return
        }
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        if (data) {
          set({ profile: data as Profile, isOnboarded: !!data.full_name })
        }
      },

      signOut: async () => {
        if (isSupabaseConfigured) {
          await supabase.auth.signOut()
        }
        set({ user: null, profile: null, isOnboarded: false })
      },
    }),
    {
      name: 'pms-auth',
      partialize: (state) => ({
        isOnboarded: state.isOnboarded,
        user: state.isDemoMode ? state.user : undefined,
        isDemoMode: state.isDemoMode,
      }),
    }
  )
)
