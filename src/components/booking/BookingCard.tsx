import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { nb } from 'date-fns/locale'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Booking } from '@/types/index'

interface BookingCardProps {
  booking: Booking
  propertyName: string
  type: 'arrival' | 'departure'
}

const SOURCE_COLORS: Record<string, string> = {
  airbnb: 'bg-[var(--color-channel-airbnb)]/10 text-[var(--color-channel-airbnb)]',
  booking: 'bg-[var(--color-channel-booking)]/10 text-[var(--color-channel-booking)]',
  vrbo: 'bg-[var(--color-channel-vrbo)]/10 text-[var(--color-channel-vrbo)]',
  manual: 'bg-[var(--color-channel-manual)]/10 text-[var(--color-channel-manual)]',
}

export function BookingCard({ booking, propertyName, type }: BookingCardProps) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'nb' ? nb : undefined
  const isArrival = type === 'arrival'
  const date = isArrival ? booking.check_in : booking.check_out

  const guestDisplay =
    booking.guest_name ||
    t('booking.guestPlaceholder', { source: booking.source })

  const sourceStyle =
    SOURCE_COLORS[booking.source.toLowerCase()] ?? SOURCE_COLORS.manual

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl bg-white p-4 shadow-card',
        booking.is_conflict && 'ring-2 ring-[var(--color-error)]/30'
      )}
    >
      <div
        className={cn(
          'flex size-10 items-center justify-center rounded-lg',
          isArrival
            ? 'bg-[var(--color-success)]/10 text-[var(--color-success)]'
            : 'bg-[var(--color-channel-airbnb)]/10 text-[var(--color-channel-airbnb)]'
        )}
      >
        {isArrival ? (
          <ArrowDownLeft className="size-5" />
        ) : (
          <ArrowUpRight className="size-5" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold text-gray-900">
          {guestDisplay}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {propertyName}
        </span>
      </div>

      <div className="flex flex-col items-end gap-1">
        <span className="text-sm font-semibold tabular-nums text-gray-900">
          {format(new Date(date), 'd. MMM', { locale })}
        </span>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-[11px] font-medium',
            sourceStyle
          )}
        >
          {isArrival ? t('calendar.arrival') : t('calendar.departure')}
        </span>
      </div>
    </div>
  )
}
