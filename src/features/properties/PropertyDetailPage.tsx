import { useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePropertyStore } from '@/stores/propertyStore'
import { usePropertyChannels } from '@/hooks/useProperties'
import { useSync } from '@/hooks/useSync'
import { PropertyForm, type PropertyFormSubmitData } from '@/components/property/PropertyForm'
import { ChannelList } from '@/components/property/ChannelList'
import type { Property, ChannelSource } from '@/types'

export function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { properties, updateProperty, deleteProperty, addChannel, deleteChannel } =
    usePropertyStore()
  const channels = usePropertyChannels(id || '')
  const { syncOne } = useSync()

  const property = properties.find((p) => p.id === id)
  const [showEdit, setShowEdit] = useState(false)
  const [showAddChannel, setShowAddChannel] = useState(false)
  const [channelUrl, setChannelUrl] = useState('')
  const [channelSource, setChannelSource] = useState<ChannelSource>('airbnb')

  const handleSave = useCallback(
    async (data: PropertyFormSubmitData) => {
      if (!id) return
      const { ical_url, ...propertyData } = data
      await updateProperty(id, propertyData)
      if (ical_url?.trim()) {
        await addChannel({
          property_id: id,
          source: channelSource,
          ical_url: ical_url.trim(),
          label: channelSource,
        })
      }
      setShowEdit(false)
    },
    [id, updateProperty, addChannel, channelSource]
  )

  const handleDelete = useCallback(async () => {
    if (id && confirm(t('common.delete') + '?')) {
      await deleteProperty(id)
      navigate('/properties')
    }
  }, [id, deleteProperty, navigate, t])

  const handleAddChannel = async () => {
    if (!channelUrl.trim() || !id) return
    await addChannel({
      property_id: id,
      source: channelSource,
      ical_url: channelUrl.trim(),
      label: channelSource,
    })
    setChannelUrl('')
    setShowAddChannel(false)
  }

  if (!property) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-muted-foreground">{t('common.loading')}</p>
      </div>
    )
  }

  const sources: { value: ChannelSource; label: string; color: string }[] = [
    { value: 'airbnb', label: 'Airbnb', color: '#FF385C' },
    { value: 'booking', label: 'Booking.com', color: '#003580' },
    { value: 'vrbo', label: 'VRBO', color: '#4B5EAA' },
    { value: 'other', label: t('channels.other'), color: '#71717A' },
  ]

  return (
    <div>
      <div className="flex items-center gap-3 px-4 pt-4 pb-2">
        <button
          onClick={() => navigate('/properties')}
          className="rounded-full p-2 hover:bg-gray-100"
        >
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">
            {property.name}
          </h1>
          {property.city && (
            <p className="text-sm text-muted-foreground">{property.city}</p>
          )}
        </div>
        <Button variant="ghost" size="icon" onClick={handleDelete}>
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      </div>

      <Tabs defaultValue="overview" className="px-4">
        <TabsList className="w-full">
          <TabsTrigger value="overview" className="flex-1">
            {t('properties.overview')}
          </TabsTrigger>
          <TabsTrigger value="channels" className="flex-1">
            {t('properties.channels')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="rounded-xl bg-white p-4 shadow-card space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('properties.type')}</span>
              <span className="font-medium text-gray-800">
                {t(`properties.${property.property_type}`)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('properties.rentalLimit')}</span>
              <span className="font-medium text-gray-800">
                {property.rental_day_limit} {t('common.days')} ({t(`properties.${property.rental_day_limit_type}`)})
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('properties.bedrooms')}</span>
              <span className="font-medium text-gray-800">{property.bedrooms}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('properties.bathrooms')}</span>
              <span className="font-medium text-gray-800">{property.bathrooms}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('properties.maxGuests')}</span>
              <span className="font-medium text-gray-800">{property.max_guests}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('properties.checkIn')}</span>
              <span className="font-medium text-gray-800">{property.check_in_time}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('properties.checkOut')}</span>
              <span className="font-medium text-gray-800">{property.check_out_time}</span>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => setShowEdit(true)}
            className="w-full"
          >
            {t('common.edit')}
          </Button>
        </TabsContent>

        <TabsContent value="channels" className="mt-4">
          <ChannelList
            channels={channels}
            onAdd={() => setShowAddChannel(true)}
            onDelete={deleteChannel}
            onSync={syncOne}
          />
        </TabsContent>
      </Tabs>

      {/* Edit Property Sheet */}
      <Sheet open={showEdit} onOpenChange={setShowEdit}>
        <SheetContent side="center" className="px-4">
          <SheetHeader>
            <SheetTitle>{t('common.edit')}</SheetTitle>
          </SheetHeader>
          <div className="py-4">
            <PropertyForm
              property={property}
              onSave={handleSave}
              onCancel={() => setShowEdit(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Add Channel Sheet */}
      <Sheet open={showAddChannel} onOpenChange={setShowAddChannel}>
        <SheetContent side="center" className="px-4 max-h-[85dvh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t('properties.addChannel')}</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t('channels.source')}</Label>
              <div className="flex gap-2">
                {sources.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setChannelSource(s.value)}
                    className="flex-1 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all"
                    style={
                      channelSource === s.value
                        ? { backgroundColor: s.color, borderColor: s.color, color: 'white' }
                        : { borderColor: '#E4E4E7', color: '#52525B' }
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
                value={channelUrl}
                onChange={(e) => setChannelUrl(e.target.value)}
                placeholder={t('channels.icalPlaceholder')}
                type="url"
              />
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowAddChannel(false)}
                className="flex-1"
              >
                {t('common.cancel')}
              </Button>
              <Button
                onClick={handleAddChannel}
                disabled={!channelUrl.trim()}
                className="flex-1 app-btn-primary press-scale"
              >
                {t('common.add')}
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
