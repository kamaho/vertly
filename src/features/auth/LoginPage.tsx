import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { Mail, Lock, ArrowRight } from 'lucide-react'

export function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [magicLinkSent, setMagicLinkSent] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
    } else {
      navigate('/')
    }
    setIsLoading(false)
  }

  const handleMagicLink = async () => {
    if (!email) return
    setIsLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithOtp({ email })
    if (error) {
      setError(error.message)
    } else {
      setMagicLinkSent(true)
    }
    setIsLoading(false)
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl aurora-gradient shadow-aurora">
            <span className="text-2xl font-semibold text-white">V</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            {t('auth.welcomeTitle')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('auth.welcomeSubtitle')}
          </p>
        </div>

        {magicLinkSent ? (
          <div className="rounded-xl bg-violet-50 p-4 text-center">
            <Mail className="mx-auto mb-2 h-8 w-8 text-violet-500" />
            <p className="text-sm font-medium text-gray-800">
              {t('auth.magicLinkSent')}
            </p>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="din@epost.no"
                autoComplete="email"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full aurora-gradient text-white shadow-aurora press-scale"
            >
              {t('auth.login')}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-3 text-xs text-muted-foreground">
                  {t('common.or')}
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleMagicLink}
              disabled={isLoading || !email}
              className="w-full"
            >
              <Mail className="mr-2 h-4 w-4" />
              {t('auth.magicLink')}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              {t('auth.noAccount')}{' '}
              <Link to="/signup" className="font-medium text-gray-900 hover:underline">
                {t('auth.signup')}
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
