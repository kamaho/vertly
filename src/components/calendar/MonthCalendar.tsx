import { useMemo } from 'react'
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isToday,
  isSameDay,
  differenceInDays,
  parseISO,
  startOfDay,
  isBefore,
  isAfter,
  max as dateMax,
  min as dateMin,
} from 'date-fns'
import { cn } from '@/lib/utils'
import { getChannelColor } from './BookingBar'
import type { Booking, Property } from '@/types'

interface MonthCalendarProps {
  property: Property
  bookings: Booking[]
  month: Date
  onBookingClick: (booking: Booking) => void
}

interface BookingSegment {
  booking: Booking
  startCol: number
  span: number
  row: number
}

interface DayInfo {
  nightly_rate: number | null
  isBooked: boolean
  isCheckIn: boolean
  isCheckOut: boolean
}

function computeWeekSegments(
  weekStart: Date,
  weekEnd: Date,
  bookings: Booking[]
): BookingSegment[] {
  const segments: BookingSegment[] = []
  const rows: Date[][] = []

  const visible = bookings
    .filter((b) => {
      if (b.status === 'cancelled') return false
      const checkIn = startOfDay(parseISO(b.check_in))
      const checkOut = startOfDay(parseISO(b.check_out))
      return checkIn < weekEnd && checkOut > weekStart
    })
    .sort(
      (a, b) =>
        parseISO(a.check_in).getTime() - parseISO(b.check_in).getTime() ||
        parseISO(b.check_out).getTime() - parseISO(a.check_out).getTime()
    )

  for (const booking of visible) {
    const checkIn = startOfDay(parseISO(booking.check_in))
    const checkOut = startOfDay(parseISO(booking.check_out))
    const segStart = dateMax([checkIn, weekStart])
    const segEnd = dateMin([checkOut, weekEnd])
    const startCol = differenceInDays(segStart, weekStart)
    const span = Math.max(differenceInDays(segEnd, segStart), 1)

    let row = 0
    while (true) {
      if (!rows[row]) rows[row] = []
      const hasConflict = rows[row].some((occupiedDate) => {
        for (let d = 0; d < span; d++) {
          if (isSameDay(occupiedDate, addDays(segStart, d))) return true
        }
        return false
      })
      if (!hasConflict) break
      row++
    }

    if (!rows[row]) rows[row] = []
    for (let d = 0; d < span; d++) {
      rows[row].push(addDays(segStart, d))
    }

    segments.push({ booking, startCol, span, row })
  }

  return segments
}

function getDayInfo(date: Date, bookings: Booking[]): DayInfo {
  const day = startOfDay(date)
  let nightly_rate: number | null = null
  let isBooked = false
  let isCheckIn = false
  let isCheckOut = false

  for (const b of bookings) {
    if (b.status === 'cancelled') continue
    const checkIn = startOfDay(parseISO(b.check_in))
    const checkOut = startOfDay(parseISO(b.check_out))

    if (isSameDay(day, checkIn)) isCheckIn = true
    if (isSameDay(day, checkOut)) isCheckOut = true

    if (
      (isAfter(day, checkIn) || isSameDay(day, checkIn)) &&
      isBefore(day, checkOut)
    ) {
      isBooked = true
      if (b.nightly_rate != null) nightly_rate = b.nightly_rate
    }
  }

  return { nightly_rate, isBooked, isCheckIn, isCheckOut }
}

export function MonthCalendar({
  property,
  bookings,
  month,
  onBookingClick,
}: MonthCalendarProps) {
  const propertyBookings = useMemo(
    () => bookings.filter((b) => b.property_id === property.id),
    [bookings, property.id]
  )

  const weeks = useMemo(() => {
    const monthStart = startOfMonth(month)
    const monthEnd = endOfMonth(month)
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

    const result: Date[][] = []
    let current = calStart
    while (current <= calEnd) {
      const week: Date[] = []
      for (let i = 0; i < 7; i++) {
        week.push(addDays(current, i))
      }
      result.push(week)
      current = addDays(current, 7)
    }
    return result
  }, [month])

  const weekSegments = useMemo(() => {
    return weeks.map((week) => {
      const weekStart = startOfDay(week[0])
      const weekEnd = addDays(startOfDay(week[6]), 1)
      return computeWeekSegments(weekStart, weekEnd, propertyBookings)
    })
  }, [weeks, propertyBookings])

  const maxRows = useMemo(
    () =>
      weekSegments.map((segs) =>
        segs.length > 0 ? Math.max(...segs.map((s) => s.row)) + 1 : 0
      ),
    [weekSegments]
  )

  return (
    <div className="w-full">
      {/* Week rows */}
      {weeks.map((week, weekIdx) => {
        const segments = weekSegments[weekIdx]
        const bookingRows = maxRows[weekIdx]
        const barArea = bookingRows > 0 ? bookingRows * 42 + 6 : 0

        return (
          <div
            key={weekIdx}
            className="relative border-t border-gray-200/40"
            style={{ minHeight: `${Math.max(88, 68 + barArea)}px` }}
          >
            {/* Day cells */}
            <div className="grid h-full grid-cols-7">
              {week.map((date, dayIdx) => {
                const inMonth = isSameMonth(date, month)
                const today = isToday(date)
                const info = getDayInfo(date, propertyBookings)

                return (
                  <div
                    key={dayIdx}
                    className={cn(
                      'flex flex-col items-center pt-2',
                      dayIdx < 6 && 'border-r border-gray-200/40',
                      !inMonth && 'opacity-30'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-medium',
                        today
                          ? 'bg-foreground text-white'
                          : info.isBooked
                            ? 'border border-gray-300 text-foreground'
                            : 'text-foreground'
                      )}
                    >
                      {date.getDate()}
                    </span>
                    {inMonth && info.nightly_rate != null && (
                      <span className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                        {info.nightly_rate.toLocaleString('nb-NO')} kr
                      </span>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Booking bars */}
            {segments.map((seg) => {
              const color = getChannelColor(seg.booking.source)
              const isBlocked = seg.booking.status === 'blocked'
              const isCancelled = seg.booking.status === 'cancelled'

              const leftPct = (seg.startCol / 7) * 100
              const widthPct = (seg.span / 7) * 100
              const topPx = 58 + seg.row * 42

              const priceLabel =
                seg.booking.total_amount != null
                  ? `${seg.booking.total_amount.toLocaleString('nb-NO')} kr`
                  : null

              return (
                <button
                  key={seg.booking.id}
                  type="button"
                  onClick={() => onBookingClick(seg.booking)}
                  className={cn(
                    'absolute z-10 flex h-[36px] cursor-pointer flex-col justify-center rounded-lg px-2.5 transition-shadow hover:shadow-md',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    seg.booking.is_conflict && 'ring-2 ring-red-500',
                    isCancelled && 'opacity-50'
                  )}
                  style={{
                    left: `calc(${leftPct}% + 2px)`,
                    width: `calc(${widthPct}% - 4px)`,
                    top: `${topPx}px`,
                    backgroundColor: isBlocked ? '#e5e7eb' : `${color}`,
                  }}
                  title={
                    isBlocked
                      ? 'Blocked'
                      : `${seg.booking.guest_name ?? ''} (${seg.booking.source})`
                  }
                >
                  {!isBlocked && (
                    <div className="flex w-full flex-col overflow-hidden">
                      <span
                        className={cn(
                          'truncate text-[11px] font-semibold leading-tight text-white',
                          isCancelled && 'line-through'
                        )}
                      >
                        {seg.booking.guest_name ?? seg.booking.source}
                      </span>
                      <span className="truncate text-[10px] leading-tight text-white/75">
                        {[seg.booking.source, priceLabel]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
