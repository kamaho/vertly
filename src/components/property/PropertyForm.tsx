import { useState } from 'react'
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
import type { Property, PropertyType, RentalLimitType } from '@/types/index'

interface PropertyFormProps {
  property?: Property
  onSave: (data: Partial<Property>) => Promise<void>
  onCancel: () => void
}

const TOTAL_STEPS = 3

const PROPERTY_TYPES: PropertyType[] = [
  'apartment',
  'house',
  'cabin',
  'room',
  'other',
]

const RENTAL_LIMITS: { type: RentalLimitType; days: number | null }[] = [
  { type: 'sameie', days: 90 },
  { type: 'borettslag', days: 30 },
  { type: 'fritidsbolig', days: null },
  { type: 'custom', days: null },
]

const propertySchema = z.object({
  name: z.string().min(1),
  property_type: z.enum(['apartment', 'house', 'cabin', 'room', 'other']),
  city: z.string().optional(),
  rental_day_limit_type: z.enum([
    'sameie',
    'borettslag',
    'fritidsbolig',
    'custom',
  ]),
  rental_day_limit: z.number().min(0),
  check_in_time: z.string().min(1),
  check_out_time: z.string().min(1),
  bedrooms: z.number().min(0),
  bathrooms: z.number().min(0),
  max_guests: z.number().min(1),
  address: z.string().optional(),
})

type FormValues = z.infer<typeof propertySchema>

function limitDaysForType(type: RentalLimitType): number {
  const match = RENTAL_LIMITS.find((r) => r.type === type)
  if (match?.days != null) return match.days
  return 0
}

export function PropertyForm({ property, onSave, onCancel }: PropertyFormProps) {
  const { t } = useTranslation()
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      name: property?.name ?? '',
      property_type: property?.property_type ?? 'apartment',
      city: property?.city ?? '',
      rental_day_limit_type: property?.rental_day_limit_type ?? 'sameie',
      rental_day_limit: property?.rental_day_limit ?? 90,
      check_in_time: property?.check_in_time ?? '15:00',
      check_out_time: property?.check_out_time ?? '11:00',
      bedrooms: property?.bedrooms ?? 1,
      bathrooms: property?.bathrooms ?? 1,
      max_guests: property?.max_guests ?? 2,
      address: property?.address ?? '',
    },
  })

  const canAdvance = async () => {
    if (step === 1) {
      return form.trigger(['name', 'property_type'])
    }
    if (step === 2) {
      return form.trigger([
        'rental_day_limit_type',
        'rental_day_limit',
        'check_in_time',
        'check_out_time',
      ])
    }
    return true
  }

  const handleNext = async () => {
    const valid = await canAdvance()
    if (valid && step < TOTAL_STEPS) setStep(step + 1)
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
    else onCancel()
  }

  const handleSubmit = async (values: FormValues) => {
    setSaving(true)
    try {
      await onSave(values)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="flex flex-col gap-6"
      >
        {/* Step indicator */}
        <div className="flex items-center gap-2 px-1">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <div
              key={i}
              className={cn(
                'h-1 flex-1 rounded-full transition-colors',
                i < step ? 'aurora-gradient' : 'bg-gray-200'
              )}
            />
          ))}
        </div>

        {/* Step 1: Basics */}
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
          </div>
        )}

        {/* Step 2: Rental limit & times */}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="rental_day_limit_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('properties.rentalLimit')}</FormLabel>
                  <Select
                    onValueChange={(val: RentalLimitType) => {
                      field.onChange(val)
                      const days = limitDaysForType(val)
                      if (days > 0) form.setValue('rental_day_limit', days)
                    }}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full min-h-[44px]">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {RENTAL_LIMITS.map((rl) => (
                        <SelectItem key={rl.type} value={rl.type}>
                          {t(`properties.${rl.type}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.watch('rental_day_limit_type') === 'custom' && (
              <FormField
                control={form.control}
                name="rental_day_limit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t('properties.rentalLimit')} ({t('common.days')})
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        className="min-h-[44px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="check_in_time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('properties.checkIn')}</FormLabel>
                    <FormControl>
                      <Input
                        type="time"
                        {...field}
                        className="min-h-[44px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="check_out_time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('properties.checkOut')}</FormLabel>
                    <FormControl>
                      <Input
                        type="time"
                        {...field}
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

        {/* Step 3: Details */}
        {step === 3 && (
          <div className="flex flex-col gap-4">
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
                        onChange={(e) => field.onChange(Number(e.target.value))}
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
                        onChange={(e) => field.onChange(Number(e.target.value))}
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
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        className="min-h-[44px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
          </div>
        )}

        {/* Navigation buttons */}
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
              className="min-h-[44px] flex-1 aurora-gradient text-white shadow-aurora"
            >
              {t('common.next')}
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={saving}
              className="min-h-[44px] flex-1 aurora-gradient text-white shadow-aurora"
            >
              {saving ? t('common.loading') : t('common.save')}
            </Button>
          )}
        </div>
      </form>
    </Form>
  )
}
