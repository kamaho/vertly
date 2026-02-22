import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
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
import type { Property, Booking } from '@/types/index'

interface ManualBookingFormProps {
  properties: Property[]
  onSave: (data: Partial<Booking>) => Promise<void>
  onCancel: () => void
}

const manualBookingSchema = z
  .object({
    property_id: z.string().min(1),
    guest_name: z.string().optional(),
    check_in: z.string().min(1),
    check_out: z.string().min(1),
    total_amount: z.number().nullable(),
  })
  .refine(
    (data) => new Date(data.check_out) > new Date(data.check_in),
    { path: ['check_out'] }
  )

type FormValues = z.infer<typeof manualBookingSchema>

export function ManualBookingForm({
  properties,
  onSave,
  onCancel,
}: ManualBookingFormProps) {
  const { t } = useTranslation()
  const [saving, setSaving] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(manualBookingSchema),
    defaultValues: {
      property_id: properties[0]?.id ?? '',
      guest_name: '',
      check_in: '',
      check_out: '',
      total_amount: null,
    },
  })

  const handleSubmit = async (values: FormValues) => {
    setSaving(true)
    try {
      await onSave({
        ...values,
        source: 'manual',
        status: 'confirmed',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="flex flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="property_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('booking.selectProperty')}</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger className="w-full min-h-[44px]">
                    <SelectValue placeholder={t('booking.selectProperty')} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {properties.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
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
          name="guest_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('booking.guest')}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder={t('booking.guest')}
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
            name="check_in"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('booking.checkIn')}</FormLabel>
                <FormControl>
                  <Input
                    type="date"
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
            name="check_out"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('booking.checkOut')}</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    {...field}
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
          name="total_amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {t('booking.amount')} ({t('common.kr')})
              </FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={field.value ?? ''}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === '' ? null : Number(e.target.value)
                    )
                  }
                  className="min-h-[44px]"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex items-center gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            className="min-h-[44px] flex-1"
          >
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            disabled={saving}
            className="min-h-[44px] flex-1 aurora-gradient text-white shadow-aurora"
          >
            {saving ? t('common.loading') : t('common.save')}
          </Button>
        </div>
      </form>
    </Form>
  )
}
