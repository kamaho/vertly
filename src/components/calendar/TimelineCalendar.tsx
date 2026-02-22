import { useEffect, useMemo, useRef } from 'react'
import {
  addDays,
  differenceInDays,
  isToday,
  startOfDay,
  isSameDay,
} from 'date-fns'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import type { Booking, Property } from '@/types'
import { DayColumn } from './DayColumn'
import { BookingBar } from './BookingBar'

type ViewMode = 'week' | 'twoWeeks' | 'month'

interface TimelineCalendarProps {
  properties: Property[]
  bookings: Booking[]
  viewMode: ViewMode
  onBookingClick: (booking: Booking) => void
  startDate: Date
}

const VIEW_DAYS: Record<ViewMode, number> = {
  week: 7,
  twoWeeks: 14,
  month: 30,
}

const DAY_WIDTH = 48
const PROPERTY_COL_WIDTH = 120
const ROW_HEIGHT = 36

export function TimelineCalendar({
  properties,
  bookings,
  viewMode,
  onBookingClick,
  startDate,
}: TimelineCalendarProps) {
  const { t } = useTranslation()
  const scrollRef = useRef<HTMLDivElement>(null)

  const totalDays = VIEW_DAYS[viewMode]
  const timelineStart = startOfDay(startDate)

  const days = useMemo(
    () => Array.from({ length: totalDays }, (_, i) => addDays(timelineStart, i)),
    [timelineStart, totalDays]
  )

  const bookingsByProperty = useMemo(() => {
    const map = new Map<string, Booking[]>()
    for (const b of bookings) {
      const list = map.get(b.property_id) ?? []
      list.push(b)
      map.set(b.property_id, list)
    }
    return map
  }, [bookings])

  const todayIndex = useMemo(
    () => days.findIndex((d) => isSameDay(d, new Date())),
    [days]
  )

  useEffect(() => {
    if (scrollRef.current && todayIndex >= 0) {
      const scrollTo = todayIndex * DAY_WIDTH - scrollRef.current.clientWidth / 2 + DAY_WIDTH / 2
      scrollRef.current.scrollLeft = Math.max(0, scrollTo)
    }
  }, [todayIndex, viewMode])

  const gridWidth = totalDays * DAY_WIDTH

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200/60 bg-white shadow-sm dark:border-white/10 dark:bg-gray-950">
      {/* Scrollable container */}
      <div ref={scrollRef} className="flex flex-1 overflow-auto">
        {/* Sticky property column */}
        <div
          className="sticky left-0 z-30 flex shrink-0 flex-col border-r border-gray-200/60 bg-white/95 backdrop-blur-sm dark:border-white/10 dark:bg-gray-950/95"
          style={{ width: PROPERTY_COL_WIDTH }}
        >
          {/* Corner cell */}
          <div
            className="flex shrink-0 items-end border-b border-gray-200/60 px-3 pb-2 dark:border-white/10"
            style={{ height: ROW_HEIGHT + 16 }}
          >
            <span className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
              {t('properties.title')}
            </span>
          </div>

          {/* Property rows */}
          {properties.map((property) => (
            <div
              key={property.id}
              className="flex items-center border-b border-gray-100/80 px-3 dark:border-white/5"
              style={{ height: ROW_HEIGHT }}
            >
              <span className="truncate text-xs font-medium text-gray-700 dark:text-gray-300">
                {property.name}
              </span>
            </div>
          ))}
        </div>

        {/* Timeline grid */}
        <div className="relative flex-1">
          {/* Day headers */}
          <div
            className="sticky top-0 z-20 flex border-b border-gray-200/60 bg-white/95 backdrop-blur-sm dark:border-white/10 dark:bg-gray-950/95"
            style={{ width: gridWidth }}
          >
            {days.map((date) => (
              <div
                key={date.toISOString()}
                className="shrink-0"
                style={{ width: DAY_WIDTH }}
              >
                <DayColumn date={date} isToday={isToday(date)} />
              </div>
            ))}
          </div>

          {/* Property rows with bookings */}
          <div style={{ width: gridWidth }}>
            {properties.map((property) => {
              const propertyBookings = bookingsByProperty.get(property.id) ?? []

              return (
                <div
                  key={property.id}
                  className="relative border-b border-gray-100/80 dark:border-white/5"
                  style={{ height: ROW_HEIGHT }}
                >
                  {/* Day grid lines */}
                  <div className="absolute inset-0 flex">
                    {days.map((date) => {
                      const dayOfWeek = date.getDay()
                      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6

                      return (
                        <div
                          key={date.toISOString()}
                          className={cn(
                            'shrink-0 border-r border-gray-100/60 dark:border-white/[0.03]',
                            isWeekend && 'bg-gray-50/40 dark:bg-white/[0.01]'
                          )}
                          style={{ width: DAY_WIDTH }}
                        />
                      )
                    })}
                  </div>

                  {/* Booking bars */}
                  {propertyBookings.map((booking) => (
                    <BookingBar
                      key={booking.id}
                      booking={booking}
                      dayWidth={DAY_WIDTH}
                      startDate={timelineStart}
                      onClick={() => onBookingClick(booking)}
                    />
                  ))}
                </div>
              )
            })}
          </div>

          {/* Today marker */}
          {todayIndex >= 0 && (
            <div
              className="pointer-events-none absolute top-0 z-20 h-full w-px"
              style={{
                left: todayIndex * DAY_WIDTH + DAY_WIDTH / 2,
                background: 'linear-gradient(to bottom, #8B5CF6, #D946EF)',
              }}
            >
              <div className="absolute -left-1 top-0 h-2 w-2 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-sm shadow-fuchsia-500/40" />
            </div>
          )}

          {/* Empty state */}
          {properties.length === 0 && (
            <div className="flex h-48 items-center justify-center">
              <p className="text-sm text-gray-400">
                {t('calendar.noBookings')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
