import { differenceInDays, parseISO, startOfDay } from 'date-fns'
import { cn } from '@/lib/utils'
import type { Booking } from '@/types'

interface BookingBarProps {
  booking: Booking
  dayWidth: number
  startDate: Date
  onClick: () => void
}

const CHANNEL_COLORS: Record<string, string> = {
  airbnb: '#FF385C',
  'booking.com': '#003580',
  booking: '#003580',
  vrbo: '#4B5EAA',
  manual: '#71717A',
}

export function getChannelColor(source: string): string {
  return CHANNEL_COLORS[source.toLowerCase()] ?? '#71717A'
}

export function BookingBar({
  booking,
  dayWidth,
  startDate,
  onClick,
}: BookingBarProps) {
  const checkIn = startOfDay(parseISO(booking.check_in))
  const checkOut = startOfDay(parseISO(booking.check_out))
  const timelineStart = startOfDay(startDate)

  const offsetDays = differenceInDays(checkIn, timelineStart)
  const spanDays = differenceInDays(checkOut, checkIn)

  if (spanDays <= 0) return null

  const left = offsetDays * dayWidth
  const width = spanDays * dayWidth

  const isCancelled = booking.status === 'cancelled'
  const isBlocked = booking.status === 'blocked'
  const color = getChannelColor(booking.source)

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'absolute top-1 z-10 flex h-7 cursor-pointer items-center rounded-md px-2 transition-shadow hover:shadow-md',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-1',
        booking.is_conflict && 'animate-pulse ring-2 ring-red-500',
        isCancelled && 'opacity-60'
      )}
      style={{
        left: `${left}px`,
        width: `${Math.max(width - 2, dayWidth - 2)}px`,
        backgroundColor: isBlocked ? '#d1d5db' : `${color}e6`,
      }}
      title={
        isBlocked
          ? 'Blocked'
          : `${booking.guest_name ?? ''} (${booking.source})`
      }
    >
      {!isBlocked && (
        <span
          className={cn(
            'truncate text-xs font-medium text-white',
            isCancelled && 'line-through'
          )}
        >
          {booking.guest_name ?? booking.source}
        </span>
      )}
    </button>
  )
}
