import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuthStore } from '@/stores/authStore'
import { usePropertyStore } from '@/stores/propertyStore'
import { supabase } from '@/lib/supabase'
import { ArrowRight, ArrowLeft, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PropertyType, RentalLimitType, ChannelSource } from '@/types'

export function OnboardingWizard() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user, setIsOnboarded } = useAuthStore()
  const { addProperty, addChannel } = usePropertyStore()

  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)

  const [fullName, setFullName] = useState('')
  const [companyName, setCompanyName] = useState('')

  const [propertyName, setPropertyName] = useState('')
  const [propertyType, setPropertyType] = useState<PropertyType>('apartment')
  const [city, setCity] = useState('')
  const [limitType, setLimitType] = useState<RentalLimitType>('sameie')

  const [icalUrl, setIcalUrl] = useState('')
  const [channelSource, setChannelSource] = useState<ChannelSource>('airbnb')

  const limitMap: Record<RentalLimitType, number> = {
    sameie: 90,
    borettslag: 30,
    fritidsbolig: 365,
    custom: 90,
  }

  const handleStep1 = async () => {
    if (!fullName.trim()) return
    setIsLoading(true)
    if (user) {
      await supabase
        .from('profiles')
        .update({ full_name: fullName, company_name: companyName || null })
        .eq('id', user.id)
    }
    setIsLoading(false)
    setStep(2)
  }

  const handleStep2 = () => {
    if (!propertyName.trim()) return
    setStep(3)
  }

  const handleFinish = async () => {
    setIsLoading(true)
    const property = await addProperty({
      user_id: user?.id,
      name: propertyName,
      property_type: propertyType,
      city: city || null,
      rental_day_limit_type: limitType,
      rental_day_limit: limitMap[limitType],
    })

    if (property && icalUrl.trim()) {
      await addChannel({
        property_id: property.id,
        source: channelSource,
        ical_url: icalUrl.trim(),
        label: channelSource,
      })
    }

    setIsOnboarded(true)
    setIsLoading(false)
    navigate('/')
  }

  const handleSkip = async () => {
    setIsLoading(true)
    if (user && fullName.trim()) {
      await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', user.id)
    }
    setIsOnboarded(true)
    setIsLoading(false)
    navigate('/')
  }

  const propertyTypes: { value: PropertyType; label: string }[] = [
    { value: 'apartment', label: t('properties.apartment') },
    { value: 'house', label: t('properties.house') },
    { value: 'cabin', label: t('properties.cabin') },
    { value: 'room', label: t('properties.room') },
  ]

  const limitTypes: { value: RentalLimitType; label: string }[] = [
    { value: 'sameie', label: t('properties.sameie') },
    { value: 'borettslag', label: t('properties.borettslag') },
    { value: 'fritidsbolig', label: t('properties.fritidsbolig') },
    { value: 'custom', label: t('properties.custom') },
  ]

  const sources: { value: ChannelSource; label: string; color: string }[] = [
    { value: 'airbnb', label: 'Airbnb', color: '#FF385C' },
    { value: 'booking', label: 'Booking.com', color: '#003580' },
    { value: 'vrbo', label: 'VRBO', color: '#4B5EAA' },
  ]

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                s === step ? 'w-8 aurora-gradient' : s < step ? 'w-4 bg-violet-200' : 'w-4 bg-gray-200'
              )}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold tracking-tight text-gray-900">
                {t('onboarding.step1Title')}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('onboarding.step1Subtitle')}
              </p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{t('auth.fullName')}</Label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ola Nordmann"
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label>{t('onboarding.companyOptional')}</Label>
                <Input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Mitt Utleieselskap AS"
                />
              </div>
            </div>
            <Button
              onClick={handleStep1}
              disabled={!fullName.trim() || isLoading}
              className="w-full aurora-gradient text-white shadow-aurora press-scale"
            >
              {t('common.next')}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold tracking-tight text-gray-900">
                {t('onboarding.step2Title')}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('onboarding.step2Subtitle')}
              </p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{t('properties.name')}</Label>
                <Input
                  value={propertyName}
                  onChange={(e) => setPropertyName(e.target.value)}
                  placeholder="Leilighet Sentrum"
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label>{t('properties.type')}</Label>
                <div className="grid grid-cols-2 gap-2">
                  {propertyTypes.map((pt) => (
                    <button
                      key={pt.value}
                      type="button"
                      onClick={() => setPropertyType(pt.value)}
                      className={cn(
                        'rounded-xl border px-3 py-2.5 text-sm transition-all',
                        propertyType === pt.value
                          ? 'border-violet-500 bg-violet-50 text-violet-700'
                          : 'border-gray-200 bg-white text-gray-600'
                      )}
                    >
                      {pt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>{t('properties.city')}</Label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Oslo"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('properties.rentalLimit')}</Label>
                <div className="grid grid-cols-2 gap-2">
                  {limitTypes.map((lt) => (
                    <button
                      key={lt.value}
                      type="button"
                      onClick={() => setLimitType(lt.value)}
                      className={cn(
                        'rounded-xl border px-3 py-2.5 text-xs transition-all',
                        limitType === lt.value
                          ? 'border-violet-500 bg-violet-50 text-violet-700'
                          : 'border-gray-200 bg-white text-gray-600'
                      )}
                    >
                      {lt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="flex-1"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t('common.back')}
              </Button>
              <Button
                onClick={handleStep2}
                disabled={!propertyName.trim()}
                className="flex-1 aurora-gradient text-white shadow-aurora press-scale"
              >
                {t('common.next')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold tracking-tight text-gray-900">
                {t('onboarding.step3Title')}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('onboarding.step3Subtitle')}
              </p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{t('channels.source')}</Label>
                <div className="flex gap-2">
                  {sources.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setChannelSource(s.value)}
                      className={cn(
                        'flex-1 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all',
                        channelSource === s.value
                          ? 'border-current text-white'
                          : 'border-gray-200 bg-white text-gray-600'
                      )}
                      style={
                        channelSource === s.value
                          ? { backgroundColor: s.color, borderColor: s.color }
                          : undefined
                      }
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>{t('channels.icalUrl')}</Label>
                <Input
                  value={icalUrl}
                  onChange={(e) => setIcalUrl(e.target.value)}
                  placeholder={t('channels.icalPlaceholder')}
                  type="url"
                />
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Button
                onClick={handleFinish}
                disabled={isLoading}
                className="w-full aurora-gradient text-white shadow-aurora press-scale"
              >
                <Check className="mr-2 h-4 w-4" />
                {t('common.done')}
              </Button>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="flex-1"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t('common.back')}
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleSkip}
                  className="flex-1 text-muted-foreground"
                >
                  {t('onboarding.skipForNow')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
