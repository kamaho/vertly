import { useState, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAuthStore } from '@/stores/authStore'
import {
  ArrowRight,
  ArrowLeft,
  Building2,
  Home,
  Hotel,
  Landmark,
  Check,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type UnitTier = '1-3' | '4-10' | '11-50' | '50+'

interface PricingTier {
  id: UnitTier
  units: string
  label: string
  price: string
  priceNote: string
  icon: typeof Building2
  popular?: boolean
  features: string[]
}

const TOTAL_STEPS = 4

export function SignupPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { loginDemo } = useAuthStore()

  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selectedTier, setSelectedTier] = useState<UnitTier | null>(null)

  const tiers: PricingTier[] = [
    {
      id: '1-3',
      units: '1–3',
      label: t('signup.tierStarter'),
      price: t('signup.free'),
      priceNote: t('signup.freeForever'),
      icon: Home,
      features: [
        t('signup.featureCalendar'),
        t('signup.featureIcal'),
        t('signup.featureAnalytics'),
      ],
    },
    {
      id: '4-10',
      units: '4–10',
      label: t('signup.tierPro'),
      price: '199 kr',
      priceNote: t('signup.perMonth'),
      icon: Building2,
      popular: true,
      features: [
        t('signup.featureEverythingStarter'),
        t('signup.featurePriority'),
        t('signup.featureExport'),
      ],
    },
    {
      id: '11-50',
      units: '11–50',
      label: t('signup.tierBusiness'),
      price: '499 kr',
      priceNote: t('signup.perMonth'),
      icon: Hotel,
      features: [
        t('signup.featureEverythingPro'),
        t('signup.featureTeam'),
        t('signup.featureApi'),
      ],
    },
    {
      id: '50+',
      units: '50+',
      label: t('signup.tierEnterprise'),
      price: t('signup.contactUs'),
      priceNote: t('signup.customPricing'),
      icon: Landmark,
      features: [
        t('signup.featureEverythingBusiness'),
        t('signup.featureDedicated'),
        t('signup.featureCustom'),
      ],
    },
  ]

  const handleCreateAccount = useCallback(async () => {
    if (!fullName.trim() || !email.trim() || !password.trim()) return
    setIsLoading(true)
    setError('')

    if (!isSupabaseConfigured) {
      loginDemo()
      setIsLoading(false)
      setStep(3)
      return
    }

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })

    if (signUpError) {
      setError(signUpError.message)
    } else {
      setStep(3)
    }
    setIsLoading(false)
  }, [fullName, email, password, loginDemo])

  const handleFinish = useCallback(() => {
    navigate('/')
  }, [navigate])

  const canProceedStep2 =
    fullName.trim().length > 0 &&
    email.trim().length > 0 &&
    password.trim().length >= 6

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Top bar with step indicator */}
      <div className="flex items-center justify-between px-5 pt-5 pb-2">
        {step > 1 && step < 4 ? (
          <button
            onClick={() => setStep(step - 1)}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </button>
        ) : (
          <div className="h-10 w-10" />
        )}

        {step < 4 && (
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={cn(
                  'h-1 rounded-full transition-all duration-500',
                  s === step
                    ? 'w-8 aurora-gradient'
                    : s < step
                      ? 'w-3 bg-violet-300'
                      : 'w-3 bg-gray-200'
                )}
              />
            ))}
          </div>
        )}

        {step === 1 ? (
          <Link
            to="/login"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            {t('auth.login')}
          </Link>
        ) : (
          <div className="h-10 w-10" />
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm">
          {/* Step 1: Welcome */}
          {step === 1 && (
            <div className="flex flex-col items-center text-center">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl aurora-gradient shadow-aurora">
                <span className="text-3xl font-semibold text-white">V</span>
              </div>

              <h1 className="text-[28px] font-semibold tracking-tight text-gray-900 leading-tight">
                {t('signup.welcomeHeadline')}
              </h1>
              <p className="mt-3 text-base text-muted-foreground leading-relaxed max-w-[300px]">
                {t('signup.welcomeBody')}
              </p>

              <div className="mt-8 w-full space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-card text-left">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-violet-50">
                    <Sparkles className="h-5 w-5 text-violet-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {t('signup.usp1Title')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t('signup.usp1Body')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-card text-left">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-violet-50">
                    <Building2 className="h-5 w-5 text-violet-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {t('signup.usp2Title')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t('signup.usp2Body')}
                    </p>
                  </div>
                </div>
              </div>

              <Button
                onClick={() => setStep(2)}
                className="mt-8 w-full aurora-gradient text-white shadow-aurora press-scale h-12 text-[15px]"
              >
                {t('signup.getStarted')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <p className="mt-4 text-xs text-muted-foreground">
                {t('signup.freeToStart')}
              </p>
            </div>
          )}

          {/* Step 2: Account details */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[22px] font-semibold tracking-tight text-gray-900">
                  {t('signup.createAccount')}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t('signup.createAccountSub')}
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-sm text-gray-700">
                    {t('auth.fullName')}
                  </Label>
                  <Input
                    id="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ola Nordmann"
                    autoComplete="name"
                    autoFocus
                    className="h-12"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-sm text-gray-700">
                    {t('auth.email')}
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="din@epost.no"
                    autoComplete="email"
                    className="h-12"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-sm text-gray-700">
                    {t('auth.password')}
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('signup.passwordPlaceholder')}
                    autoComplete="new-password"
                    minLength={6}
                    className="h-12"
                  />
                  {password.length > 0 && password.length < 6 && (
                    <p className="text-xs text-muted-foreground">
                      {t('signup.passwordHint')}
                    </p>
                  )}
                </div>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600">
                  {error}
                </div>
              )}

              <Button
                onClick={handleCreateAccount}
                disabled={!canProceedStep2 || isLoading}
                className="w-full aurora-gradient text-white shadow-aurora press-scale h-12 text-[15px]"
              >
                {isLoading ? t('common.loading') : t('signup.continue')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                {t('signup.termsNotice')}
              </p>
            </div>
          )}

          {/* Step 3: How many units */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[22px] font-semibold tracking-tight text-gray-900">
                  {t('signup.howManyUnits')}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t('signup.howManyUnitsSub')}
                </p>
              </div>

              <div className="space-y-3">
                {tiers.map((tier) => {
                  const Icon = tier.icon
                  const isSelected = selectedTier === tier.id
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTier(tier.id)}
                      className={cn(
                        'relative flex w-full items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-all duration-200',
                        isSelected
                          ? 'border-violet-500 bg-violet-50/50 shadow-md shadow-violet-500/10'
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                      )}
                    >
                      {tier.popular && (
                        <div className="absolute -top-2.5 right-4 rounded-full aurora-gradient px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-aurora">
                          {t('signup.popular')}
                        </div>
                      )}

                      <div
                        className={cn(
                          'flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl transition-colors',
                          isSelected ? 'aurora-gradient' : 'bg-gray-100'
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-5 w-5',
                            isSelected ? 'text-white' : 'text-gray-500'
                          )}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <div>
                            <span className="text-[15px] font-semibold text-gray-900">
                              {tier.units} {t('signup.units')}
                            </span>
                            <span className="ml-1.5 text-xs text-muted-foreground">
                              {tier.label}
                            </span>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <span className="text-[15px] font-semibold text-gray-900">
                              {tier.price}
                            </span>
                            {tier.priceNote && (
                              <p className="text-[10px] text-muted-foreground leading-tight">
                                {tier.priceNote}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                          {tier.features.map((f, i) => (
                            <span
                              key={i}
                              className="flex items-center gap-1 text-xs text-muted-foreground"
                            >
                              <Check
                                className={cn(
                                  'h-3 w-3 flex-shrink-0',
                                  isSelected
                                    ? 'text-violet-500'
                                    : 'text-gray-400'
                                )}
                              />
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Selection indicator */}
                      <div
                        className={cn(
                          'mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-all',
                          isSelected
                            ? 'border-violet-500 aurora-gradient'
                            : 'border-gray-300'
                        )}
                      >
                        {isSelected && (
                          <Check className="h-3 w-3 text-white" />
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>

              <Button
                onClick={() => setStep(4)}
                disabled={!selectedTier}
                className="w-full aurora-gradient text-white shadow-aurora press-scale h-12 text-[15px]"
              >
                {t('signup.continue')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <button
                onClick={() => {
                  setSelectedTier('1-3')
                  setStep(4)
                }}
                className="w-full text-center text-xs text-muted-foreground hover:text-gray-600 transition-colors"
              >
                {t('signup.decideLayer')}
              </button>
            </div>
          )}

          {/* Step 4: Welcome aboard */}
          {step === 4 && (
            <div className="flex flex-col items-center text-center py-4">
              <div className="relative mb-6">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-violet-50">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full aurora-gradient shadow-aurora">
                    <Check className="h-8 w-8 text-white" />
                  </div>
                </div>
                <div className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-card-md">
                  <Sparkles className="h-4 w-4 text-violet-500" />
                </div>
              </div>

              <h2 className="text-[24px] font-semibold tracking-tight text-gray-900">
                {t('signup.allSet')}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-[280px]">
                {t('signup.allSetBody', { name: fullName.split(' ')[0] || '' })}
              </p>

              {selectedTier && (
                <div className="mt-5 w-full rounded-xl bg-white p-4 shadow-card">
                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-900">
                        {t('signup.yourPlan')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tiers.find((ti) => ti.id === selectedTier)?.label} ·{' '}
                        {selectedTier} {t('signup.units')}
                      </p>
                    </div>
                    <div className="rounded-full bg-violet-50 px-3 py-1">
                      <span className="text-sm font-semibold aurora-text">
                        {tiers.find((ti) => ti.id === selectedTier)?.price}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 w-full space-y-2.5">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {t('signup.nextSteps')}
                </p>
                {[
                  t('signup.nextStep1'),
                  t('signup.nextStep2'),
                  t('signup.nextStep3'),
                ].map((txt, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card text-left"
                  >
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-violet-50 text-xs font-semibold text-violet-600">
                      {i + 1}
                    </div>
                    <span className="text-sm text-gray-700">{txt}</span>
                  </div>
                ))}
              </div>

              <Button
                onClick={handleFinish}
                className="mt-8 w-full aurora-gradient text-white shadow-aurora press-scale h-12 text-[15px]"
              >
                {t('signup.goToDashboard')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom padding for safe area */}
      <div className="safe-bottom pb-4" />
    </div>
  )
}
