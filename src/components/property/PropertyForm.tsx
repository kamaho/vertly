import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { ImagePlus, X } from 'lucide-react'
import type { Property, PropertyType } from '@/types/index'

export type PropertyFormSubmitData = Partial<Property> & { ical_url?: string }

interface PropertyFormProps {
  property?: Property
  onSave: (data: PropertyFormSubmitData) => Promise<void>
  onCancel: () => void
}

const TOTAL_STEPS = 2

const PROPERTY_TYPES: PropertyType[] = [
  'apartment',
  'house',
  'cabin',
  'room',
  'other',
]

const TIMEZONES = [
  'Europe/Oslo',
  'Europe/Stockholm',
  'Europe/Copenhagen',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'America/New_York',
  'UTC',
]

const propertySchema = z.object({
  name: z.string().min(1),
  property_type: z.enum(['apartment', 'house', 'cabin', 'room', 'other']),
  address: z.string().min(1),
  city: z.string().optional(),
  postal_code: z.string().optional(),
  bedrooms: z.number().min(0),
  bathrooms: z.number().min(0).optional(),
  max_guests: z.number().min(1),
  timezone: z.string().min(1),
  block_days_before_booking: z.number().min(0).optional(),
  block_days_after_booking: z.number().min(0).optional(),
  photo_url: z.string().optional(),
  ical_url: z.string().optional(),
})

type FormValues = z.infer<typeof propertySchema>

export function PropertyForm({ property, onSave, onCancel }: PropertyFormProps) {
  const { t } = useTranslation()
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    property?.photo_url ?? null
  )
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      name: property?.name ?? '',
      property_type: property?.property_type ?? 'apartment',
      address: property?.address ?? '',
      city: property?.city ?? '',
      postal_code: property?.postal_code ?? '',
      bedrooms: property?.bedrooms ?? 1,
      bathrooms: property?.bathrooms ?? 1,
      max_guests: property?.max_guests ?? 2,
      timezone: property?.timezone ?? 'Europe/Oslo',
      block_days_before_booking: property?.block_days_before_booking ?? 0,
      block_days_after_booking: property?.block_days_after_booking ?? 0,
      photo_url: property?.photo_url ?? '',
      ical_url: '',
    },
  })

  const canAdvance = async () => {
    if (step === 1) {
      return form.trigger(['name', 'property_type', 'address', 'bedrooms', 'max_guests'])
    }
    return true
  }

  const handleNext = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const valid = await canAdvance()
    if (valid && step < TOTAL_STEPS) setStep(step + 1)
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
    else onCancel()
  }

  const handlePhotoFile = (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoFile(file)
    const url = URL.createObjectURL(file)
    setPhotoPreview(url)
    form.setValue('photo_url', url)
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    handlePhotoFile(file ?? null)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    handlePhotoFile(file ?? null)
  }

  const removePhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoPreview(null)
    setPhotoFile(null)
    form.setValue('photo_url', '')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (values: FormValues) => {
    if (step !== TOTAL_STEPS) return
    setSaving(true)
    try {
      const { ical_url, ...rest } = values
      const payload: PropertyFormSubmitData = {
        ...rest,
        check_in_time: property?.check_in_time ?? '15:00',
        check_out_time: property?.check_out_time ?? '11:00',
        rental_day_limit: property?.rental_day_limit ?? 90,
        rental_day_limit_type: property?.rental_day_limit_type ?? 'sameie',
      }
      if (ical_url?.trim()) payload.ical_url = ical_url.trim()
      await onSave(payload)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (step === TOTAL_STEPS) {
            form.handleSubmit(handleSubmit)(e)
          }
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex items-center gap-2 px-1">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <div
              key={i}
              className={cn(
                'h-1 flex-1 rounded-full transition-colors',
                i < step ? 'bg-primary' : 'bg-gray-200'
              )}
            />
          ))}
        </div>

        {/* Step 1: Name, type, address, bedrooms, max guests */}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('properties.name')}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder={t('properties.name')}
                      className="min-h-[44px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="property_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('properties.type')}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full min-h-[44px]">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {PROPERTY_TYPES.map((pt) => (
                        <SelectItem key={pt} value={pt}>
                          {t(`properties.${pt}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('properties.address')}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder={t('properties.address')}
                      className="min-h-[44px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('properties.city')}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={t('properties.city')}
                        className="min-h-[44px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="postal_code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('properties.postalCode')}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={t('properties.postalCode')}
                        className="min-h-[44px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <FormField
                control={form.control}
                name="bedrooms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('properties.bedrooms')}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        {...field}
                        onChange={(e) =>
                          field.onChange(Number(e.target.value) || 0)
                        }
                        className="min-h-[44px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bathrooms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('properties.bathrooms')}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        {...field}
                        onChange={(e) =>
                          field.onChange(Number(e.target.value) || 0)
                        }
                        className="min-h-[44px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="max_guests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('properties.maxGuests')}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        {...field}
                        onChange={(e) =>
                          field.onChange(Number(e.target.value) || 1)
                        }
                        className="min-h-[44px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        {/* Step 2: Images (drag & drop), block days, timezone, iCal */}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="photo_url"
              render={() => (
                <FormItem>
                  <FormLabel>{t('properties.uploadImages')}</FormLabel>
                  <FormControl>
                    <div className="space-y-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoChange}
                      />
                      {photoPreview ? (
                        <div className="relative inline-block w-full">
                          <img
                            src={photoPreview}
                            alt=""
                            className="h-40 w-full rounded-xl object-cover border border-gray-200"
                          />
                          <button
                            type="button"
                            onClick={removePhoto}
                            className="absolute right-2 top-2 rounded-full bg-gray-900/70 p-1.5 text-white hover:bg-gray-900"
                          >
                            <X className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-2 left-2 rounded-lg bg-white/90 px-2 py-1 text-xs font-medium text-gray-700 shadow-sm hover:bg-white"
                          >
                            {t('common.edit')}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          className={cn(
                            'flex min-h-[140px] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed transition-colors',
                            isDragging
                              ? 'border-primary bg-gray-100'
                              : 'border-gray-200 bg-gray-50/50 hover:border-gray-300 hover:bg-gray-50'
                          )}
                        >
                          <ImagePlus className="h-10 w-10 text-gray-400" />
                          <span className="text-sm font-medium text-gray-600">
                            {t('properties.dragDropImages')}
                          </span>
                        </button>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* iCal – tydelig eget område */}
            <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4">
              <h4 className="text-sm font-semibold text-gray-900">
                {t('properties.connectCalendar')}
              </h4>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t('properties.connectCalendarHint')}
              </p>
              <FormField
                control={form.control}
                name="ical_url"
                render={({ field }) => (
                  <FormItem className="mt-3">
                    <FormControl>
                      <Input
                        {...field}
                        type="url"
                        placeholder={t('properties.icalLinkPlaceholder')}
                        className="min-h-[44px] mt-1"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="timezone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('properties.timezone')}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full min-h-[44px]">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz} value={tz}>
                          {tz.replace('_', ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="block_days_before_booking"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('properties.blockDaysBefore')}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        {...field}
                        value={field.value ?? 0}
                        onChange={(e) =>
                          field.onChange(Number(e.target.value) || 0)
                        }
                        className="min-h-[44px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="block_days_after_booking"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('properties.blockDaysAfter')}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        {...field}
                        value={field.value ?? 0}
                        onChange={(e) =>
                          field.onChange(Number(e.target.value) || 0)
                        }
                        className="min-h-[44px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={handleBack}
            className="min-h-[44px] flex-1"
          >
            {step === 1 ? t('common.cancel') : t('common.back')}
          </Button>

          {step < TOTAL_STEPS ? (
            <Button
              type="button"
              onClick={handleNext}
              className="min-h-[44px] flex-1 app-btn-primary"
            >
              {t('common.next')}
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={saving}
              className="min-h-[44px] flex-1 app-btn-primary"
            >
              {saving ? t('common.loading') : t('common.save')}
            </Button>
          )}
        </div>
      </form>
    </Form>
  )
}
