import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useProperties } from '@/hooks/useProperties'
import { useBookings } from '@/hooks/useBookings'
import { usePropertyStore } from '@/stores/propertyStore'
import { useAuthStore } from '@/stores/authStore'
import { useTutorialStore } from '@/stores/tutorialStore'
import { PropertyCard } from '@/components/property/PropertyCard'
import { PropertyForm, type PropertyFormSubmitData } from '@/components/property/PropertyForm'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/layout/EmptyState'
import { TutorialSpotlight } from '@/components/layout/TutorialSpotlight'
import { computeDognTeller } from '@/lib/analytics-engine'
import type { Property } from '@/types'

export function PropertiesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { properties, channels } = useProperties()
  const { bookings } = useBookings()
  const { addProperty, addChannel } = usePropertyStore()
  const isOnboarded = useAuthStore((s) => s.isOnboarded)
  const forceShowPropertyTutorial = useTutorialStore((s) => s.forceShowPropertyTutorial)
  const setForceShowPropertyTutorial = useTutorialStore((s) => s.setForceShowPropertyTutorial)
  const showAddPropertyTutorial =
    (isOnboarded && properties.length === 0) || forceShowPropertyTutorial
  const [showForm, setShowForm] = useState(false)

  const openAddPropertyForm = () => {
    setForceShowPropertyTutorial(false)
    setShowForm(true)
  }
  const user_id = properties[0]?.user_id

  const dognMap = useMemo(() => {
    const map = new Map<string, number>()
    properties.forEach((p) => {
      const data = computeDognTeller(bookings, p)
      map.set(p.id, data.daysUsed)
    })
    return map
  }, [properties, bookings])

  const handleSave = async (data: PropertyFormSubmitData) => {
    const { ical_url, ...propertyData } = data
    const newProp = await addProperty({ ...propertyData, user_id })
    if (newProp && ical_url?.trim()) {
      await addChannel({
        property_id: newProp.id,
        source: 'airbnb',
        ical_url: ical_url.trim(),
        label: 'airbnb',
      })
    }
    setShowForm(false)
  }

  if (properties.length === 0) {
    return (
      <div className="pt-8">
        <EmptyState
          icon={<Home className="h-16 w-16" strokeWidth={1} />}
          title={t('properties.emptyTitle')}
          subtitle={t('properties.emptySubtitle')}
          actionLabel={t('properties.addFirst')}
          onAction={openAddPropertyForm}
          showTutorial={showAddPropertyTutorial}
          tutorialHint={t('tutorial.addPropertyButtonHint')}
        />
        <Sheet open={showForm} onOpenChange={setShowForm}>
          <SheetContent side="center" className="px-4">
            <SheetHeader>
              <SheetTitle>{t('properties.addProperty')}</SheetTitle>
            </SheetHeader>
            <div className="py-4">
              <PropertyForm onSave={handleSave} onCancel={() => setShowForm(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    )
  }

  const addPropertyButton = (
    <Button
      size="sm"
      onClick={openAddPropertyForm}
      className="app-btn-primary press-scale"
    >
      <Plus className="mr-1 h-4 w-4" />
      {t('properties.addProperty')}
    </Button>
  )

  return (
    <div>
      <PageHeader
        title={t('properties.title')}
        action={
          showAddPropertyTutorial ? (
            <TutorialSpotlight
              show
              tooltipText={t('tutorial.addPropertyButtonHint')}
              placement="below"
            >
              {addPropertyButton}
            </TutorialSpotlight>
          ) : (
            addPropertyButton
          )
        }
      />

      <div className="space-y-3 px-4 pb-6">
        {properties.map((p) => (
          <PropertyCard
            key={p.id}
            property={p}
            channels={channels.filter((c) => c.property_id === p.id)}
            daysUsed={dognMap.get(p.id)}
            onClick={() => {
              setForceShowPropertyTutorial(false)
              navigate(`/properties/${p.id}`)
            }}
          />
        ))}
      </div>

      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent side="center" className="px-4">
          <SheetHeader>
            <SheetTitle>{t('properties.addProperty')}</SheetTitle>
          </SheetHeader>
          <div className="py-4">
            <PropertyForm onSave={handleSave} onCancel={() => setShowForm(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
