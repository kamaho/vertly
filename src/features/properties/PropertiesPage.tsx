import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useProperties } from '@/hooks/useProperties'
import { useBookings } from '@/hooks/useBookings'
import { usePropertyStore } from '@/stores/propertyStore'
import { PropertyCard } from '@/components/property/PropertyCard'
import { PropertyForm } from '@/components/property/PropertyForm'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/layout/EmptyState'
import { computeDognTeller } from '@/lib/analytics-engine'
import type { Property } from '@/types'

export function PropertiesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { properties, channels } = useProperties()
  const { bookings } = useBookings()
  const { addProperty } = usePropertyStore()
  const [showForm, setShowForm] = useState(false)
  const user_id = properties[0]?.user_id

  const dognMap = useMemo(() => {
    const map = new Map<string, number>()
    properties.forEach((p) => {
      const data = computeDognTeller(bookings, p)
      map.set(p.id, data.daysUsed)
    })
    return map
  }, [properties, bookings])

  const handleSave = async (data: Partial<Property>) => {
    await addProperty({ ...data, user_id })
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
          onAction={() => setShowForm(true)}
        />
        <Sheet open={showForm} onOpenChange={setShowForm}>
          <SheetContent side="bottom" className="rounded-t-2xl max-h-[85dvh] overflow-y-auto">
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

  return (
    <div>
      <PageHeader
        title={t('properties.title')}
        action={
          <Button
            size="sm"
            onClick={() => setShowForm(true)}
            className="aurora-gradient text-white shadow-aurora press-scale"
          >
            <Plus className="mr-1 h-4 w-4" />
            {t('properties.addProperty')}
          </Button>
        }
      />

      <div className="space-y-3 px-4 pb-6">
        {properties.map((p) => (
          <PropertyCard
            key={p.id}
            property={p}
            channels={channels.filter((c) => c.property_id === p.id)}
            daysUsed={dognMap.get(p.id)}
            onClick={() => navigate(`/properties/${p.id}`)}
          />
        ))}
      </div>

      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[85dvh] overflow-y-auto">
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
