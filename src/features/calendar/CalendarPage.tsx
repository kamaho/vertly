import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  addMonths,
  startOfMonth,
  format,
  isSameMonth,
} from 'date-fns'
import { nb } from 'date-fns/locale'
import { Plus, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useProperties } from '@/hooks/useProperties'
import { useBookings } from '@/hooks/useBookings'
import { useSync } from '@/hooks/useSync'
import { MonthCalendar } from '@/components/calendar/MonthCalendar'
import { BookingSheet } from '@/components/booking/BookingSheet'
import { ManualBookingForm } from '@/components/booking/ManualBookingForm'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/layout/EmptyState'
import { useBookingStore } from '@/stores/bookingStore'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { Booking } from '@/types'
import { Calendar as CalendarIcon } from 'lucide-react'

const MONTHS_BEFORE = 2
const MONTHS_AFTER = 12

export function CalendarPage() {
  const { t, i18n } = useTranslation()
  const { properties } = useProperties()
  const { bookings } = useBookings()
  const { syncAll, isSyncing } = useSync()
  const addBooking = useBookingStore((s) => s.addBooking)

  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)

  const activeProperties = properties.filter((p) => p.is_active)
  const locale = i18n.language === 'nb' ? nb : undefined

  const currentProperty = useMemo(() => {
    if (activeProperties.length === 0) return null
    if (selectedPropertyId) {
      return activeProperties.find((p) => p.id === selectedPropertyId) ?? activeProperties[0]
    }
    return activeProperties[0]
  }, [activeProperties, selectedPropertyId])

  const selectedProperty = selectedBooking
    ? properties.find((p) => p.id === selectedBooking.property_id)
    : undefined

  const months = useMemo(() => {
    const now = startOfMonth(new Date())
    const result: Date[] = []
    for (let i = -MONTHS_BEFORE; i <= MONTHS_AFTER; i++) {
      result.push(addMonths(now, i))
    }
    return result
  }, [])

  const currentMonthIdx = MONTHS_BEFORE

  const scrollRef = useRef<HTMLDivElement>(null)
  const monthRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const el = monthRefs.current[currentMonthIdx]
    if (el) {
      el.scrollIntoView({ block: 'start' })
    }
  }, [currentMonthIdx])

  const handleAddBooking = useCallback(
    async (data: Partial<Booking>) => {
      await addBooking(data)
      setShowAddForm(false)
    },
    [addBooking]
  )

  if (activeProperties.length === 0) {
    return (
      <div className="pt-8">
        <EmptyState
          icon={<CalendarIcon className="h-16 w-16" strokeWidth={1} />}
          title={t('calendar.noBookings')}
          subtitle={t('properties.emptySubtitle')}
        />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col md:h-dvh">
      <PageHeader
        title={t('calendar.title')}
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={syncAll}
              disabled={isSyncing}
              className="rounded-full p-2 hover:bg-gray-100"
            >
              <RefreshCw
                className={cn(
                  'h-4 w-4 text-gray-400',
                  isSyncing && 'animate-spin text-foreground'
                )}
              />
            </button>
            <Button
              size="sm"
              onClick={() => setShowAddForm(true)}
              className="app-btn-primary press-scale"
            >
              <Plus className="mr-1 h-4 w-4" />
              {t('calendar.addBooking')}
            </Button>
          </div>
        }
      />

      {/* Property tabs */}
      {activeProperties.length > 1 && (
        <div className="flex gap-1 overflow-x-auto px-4 pb-2 scrollbar-hide">
          {activeProperties.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPropertyId(p.id)}
              className={cn(
                'whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                currentProperty?.id === p.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      {/* Sticky weekday header */}
      <div className="grid grid-cols-7 border-b border-gray-200/60 px-2 sm:px-4">
        {['Ma', 'Ti', 'On', 'To', 'Fr', 'Lø', 'Sø'].map((day) => (
          <div
            key={day}
            className="py-2 text-center text-[11px] font-semibold uppercase tracking-widest text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Scrollable months */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto scroll-smooth snap-y snap-mandatory px-2 sm:px-4 scrollbar-hide"
      >
        {months.map((m, idx) => {
          const isCurrentMonth = isSameMonth(m, new Date())
          return (
            <div
              key={m.toISOString()}
              ref={(el) => { monthRefs.current[idx] = el }}
              className="snap-start"
            >
              {/* Month label */}
              <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm pb-1 pt-4">
                <h2 className={cn(
                  'text-lg font-bold capitalize text-gray-900',
                  isCurrentMonth && 'text-foreground'
                )}>
                  {format(m, 'MMMM', { locale })}
                </h2>
                {!isSameMonth(m, months[0]) || true ? (
                  <span className="text-xs text-muted-foreground">
                    {format(m, 'yyyy')}
                  </span>
                ) : null}
              </div>

              {/* Month grid */}
              {currentProperty && (
                <MonthCalendar
                  property={currentProperty}
                  bookings={bookings}
                  month={m}
                  onBookingClick={setSelectedBooking}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Booking Detail Sheet */}
      <BookingSheet
        booking={selectedBooking}
        property={selectedProperty}
        open={!!selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />

      {/* Add Booking Sheet */}
      <Sheet open={showAddForm} onOpenChange={setShowAddForm}>
        <SheetContent side="center" className="px-4">
          <SheetHeader>
            <SheetTitle>{t('booking.manual')}</SheetTitle>
          </SheetHeader>
          <div className="py-4">
            <ManualBookingForm
              properties={activeProperties}
              onSave={handleAddBooking}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
