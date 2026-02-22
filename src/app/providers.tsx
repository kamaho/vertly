import { useEffect, useState, type ReactNode } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import '@/i18n'

interface ProvidersProps {
  children: ReactNode
}

export function Providers({ children }: ProvidersProps) {
  const { setUser, fetchProfile, loginDemo, user } = useAuthStore()
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      if (!user) {
        loginDemo()
      }
      setIsReady(true)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email || '' })
        fetchProfile()
      }
      setIsReady(true)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email || '' })
        fetchProfile()
      } else {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [setUser, fetchProfile, loginDemo, user])

  useEffect(() => {
    const handler = (e: Event) => {
      ;(window as Record<string, unknown>).__pwaInstallPrompt = e
      e.preventDefault()
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!isReady) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary shadow-card-md animate-pulse">
            <span className="text-lg font-semibold text-primary-foreground">V</span>
          </div>
          <p className="text-sm text-muted-foreground">Vertly</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
