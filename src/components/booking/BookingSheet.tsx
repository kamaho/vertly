import { useTranslation } from 'react-i18next'
import { format, differenceInCalendarDays } from 'date-fns'
import { nb } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import type { Booking, Property, BookingStatus } from '@/types/index'

interface BookingSheetProps {
  booking: Booking | null
  property?: Property
  open: boolean
  onClose: () => void
}

const SOURCE_COLORS: Record<string, string> = {
  airbnb: 'bg-[var(--color-channel-airbnb)]/10 text-[var(--color-channel-airbnb)]',
  booking: 'bg-[var(--color-channel-booking)]/10 text-[var(--color-channel-booking)]',
  vrbo: 'bg-[var(--color-channel-vrbo)]/10 text-[var(--color-channel-vrbo)]',
  manual: 'bg-[var(--color-channel-manual)]/10 text-[var(--color-channel-manual)]',
}

const STATUS_STYLES: Record<BookingStatus, string> = {
  confirmed: 'bg-[var(--color-success)]/10 text-[var(--color-success)]',
  tentative: 'bg-[var(--color-warning)]/10 text-[var(--color-warning)]',
  cancelled: 'bg-gray-100 text-muted-foreground line-through',
  completed: 'bg-gray-100 text-muted-foreground',
  blocked: 'bg-[var(--color-error)]/10 text-[var(--color-error)]',
}

function DetailRow({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold text-gray-900">{children}</span>
    </div>
  )
}

export function BookingSheet({
  booking,
  property,
  open,
  onClose,
}: BookingSheetProps) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'nb' ? nb : undefined

  if (!booking) return null

  const checkIn = new Date(booking.check_in)
  const checkOut = new Date(booking.check_out)
  const nights = differenceInCalendarDays(checkOut, checkIn)
  const sourceKey = booking.source.toLowerCase()
  const sourceStyle = SOURCE_COLORS[sourceKey] ?? SOURCE_COLORS.manual

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="center" className="px-4 shadow-sheet max-h-[85dvh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t('booking.details')}</SheetTitle>
          {property && (
            <SheetDescription>{property.name}</SheetDescription>
          )}
        </SheetHeader>

        <div className="flex flex-col px-4 pb-4">
          <div className="divide-y divide-gray-100">
            <DetailRow label={t('booking.guest')}>
              {booking.guest_name ||
                t('booking.guestPlaceholder', { source: booking.source })}
            </DetailRow>

            <DetailRow label={t('booking.checkIn')}>
              {format(checkIn, 'd. MMM yyyy', { locale })}
            </DetailRow>

            <DetailRow label={t('booking.checkOut')}>
              {format(checkOut, 'd. MMM yyyy', { locale })}
            </DetailRow>

            <DetailRow label={t('booking.nights')}>
              {nights} {t('common.nights')}
            </DetailRow>

            {booking.total_amount != null && (
              <DetailRow label={t('booking.amount')}>
                {booking.total_amount.toLocaleString('nb-NO')} {t('common.kr')}
              </DetailRow>
            )}

            {booking.nightly_rate != null && (
              <DetailRow label={t('booking.nightlyRate')}>
                {booking.nightly_rate.toLocaleString('nb-NO')} {t('common.kr')}
              </DetailRow>
            )}

            {booking.num_guests != null && booking.num_guests > 0 && (
              <DetailRow label={t('booking.numGuests')}>
                {booking.num_guests}
              </DetailRow>
            )}

            <div className="flex items-center justify-between py-3">
              <span className="text-sm text-muted-foreground">
                {t('booking.source')}
              </span>
              <Badge
                variant="secondary"
                className={cn('border-0', sourceStyle)}
              >
                {booking.source}
              </Badge>
            </div>

            <div className="flex items-center justify-between py-3">
              <span className="text-sm text-muted-foreground">
                {t('booking.status')}
              </span>
              <Badge
                variant="secondary"
                className={cn('border-0', STATUS_STYLES[booking.status])}
              >
                {t(`booking.${booking.status}`)}
              </Badge>
            </div>
          </div>

          {booking.is_conflict && (
            <div className="mt-3 rounded-lg bg-[var(--color-error)]/10 px-3 py-2.5 text-sm font-medium text-[var(--color-error)]">
              {t('calendar.conflict')}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
