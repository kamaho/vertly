import { useState, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import {
  addDays,
  startOfWeek,
  format,
  parseISO,
  isAfter,
  isBefore,
  addWeeks,
} from 'date-fns'
import { nb } from 'date-fns/locale'
import { Plus, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useProperties } from '@/hooks/useProperties'
import { useBookings } from '@/hooks/useBookings'
import { useSync } from '@/hooks/useSync'
import { TimelineCalendar } from '@/components/calendar/TimelineCalendar'
import { BookingSheet } from '@/components/booking/BookingSheet'
import { ManualBookingForm } from '@/components/booking/ManualBookingForm'
import { BookingCard } from '@/components/booking/BookingCard'
import { PullToRefresh } from '@/components/layout/PullToRefresh'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/layout/EmptyState'
import { useBookingStore } from '@/stores/bookingStore'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { Booking } from '@/types'
import { Calendar as CalendarIcon } from 'lucide-react'

type ViewMode = 'week' | 'twoWeeks' | 'month'

export function CalendarPage() {
  const { t } = useTranslation()
  const { properties } = useProperties()
  const { bookings } = useBookings()
  const { syncAll, isSyncing } = useSync()
  const addBooking = useBookingStore((s) => s.addBooking)

  const [viewMode, setViewMode] = useState<ViewMode>('twoWeeks')
  const [startDate, setStartDate] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 })
  )
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)

  const activeProperties = properties.filter((p) => p.is_active)

  const handlePrev = () => {
    const days = viewMode === 'week' ? 7 : viewMode === 'twoWeeks' ? 14 : 30
    setStartDate((d) => addDays(d, -days))
  }

  const handleNext = () => {
    const days = viewMode === 'week' ? 7 : viewMode === 'twoWeeks' ? 14 : 30
    setStartDate((d) => addDays(d, days))
  }

  const handleToday = () => {
    setStartDate(startOfWeek(new Date(), { weekStartsOn: 1 }))
  }

  const upcomingEvents = useMemo(() => {
    const now = new Date()
    const weekAhead = addWeeks(now, 1)
    const events: { booking: Booking; type: 'arrival' | 'departure'; date: Date }[] = []

    for (const b of bookings) {
      if (b.status === 'cancelled' || b.status === 'blocked') continue
      const checkIn = parseISO(b.check_in)
      const checkOut = parseISO(b.check_out)
      if (isAfter(checkIn, now) && isBefore(checkIn, weekAhead)) {
        events.push({ booking: b, type: 'arrival', date: checkIn })
      }
      if (isAfter(checkOut, now) && isBefore(checkOut, weekAhead)) {
        events.push({ booking: b, type: 'departure', date: checkOut })
      }
    }

    return events.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 8)
  }, [bookings])

  const propertyNameMap = useMemo(() => {
    const map = new Map<string, string>()
    properties.forEach((p) => map.set(p.id, p.name))
    return map
  }, [properties])

  const selectedProperty = selectedBooking
    ? properties.find((p) => p.id === selectedBooking.property_id)
    : undefined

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

  const viewModes: { key: ViewMode; label: string }[] = [
    { key: 'week', label: t('calendar.week') },
    { key: 'twoWeeks', label: t('calendar.twoWeeks') },
    { key: 'month', label: t('calendar.month') },
  ]

  return (
    <PullToRefresh onRefresh={syncAll}>
      <div className="flex flex-col">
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
                    isSyncing && 'animate-spin text-violet-500'
                  )}
                />
              </button>
              <Button
                size="sm"
                onClick={() => setShowAddForm(true)}
                className="aurora-gradient text-white shadow-aurora press-scale"
              >
                <Plus className="mr-1 h-4 w-4" />
                {t('calendar.addBooking')}
              </Button>
            </div>
          }
        />

        {/* Navigation */}
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-2">
            <button onClick={handlePrev} className="rounded-lg p-1.5 hover:bg-gray-100">
              <span className="text-sm text-gray-600">◀</span>
            </button>
            <button onClick={handleToday} className="rounded-lg px-2 py-1 text-xs font-medium text-violet-500 hover:bg-violet-50">
              {t('calendar.today')}
            </button>
            <span className="text-sm font-medium text-gray-800 capitalize">
              {format(startDate, 'MMMM yyyy', { locale: nb })}
            </span>
            <button onClick={handleNext} className="rounded-lg p-1.5 hover:bg-gray-100">
              <span className="text-sm text-gray-600">▶</span>
            </button>
          </div>
          <div className="flex rounded-lg bg-gray-100 p-0.5">
            {viewModes.map((vm) => (
              <button
                key={vm.key}
                onClick={() => setViewMode(vm.key)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-all',
                  viewMode === vm.key
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500'
                )}
              >
                {vm.label}
              </button>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="border-t border-gray-100">
          <TimelineCalendar
            properties={activeProperties}
            bookings={bookings}
            viewMode={viewMode}
            startDate={startDate}
            onBookingClick={setSelectedBooking}
          />
        </div>

        {/* Upcoming Events */}
        {upcomingEvents.length > 0 && (
          <div className="px-4 py-4">
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">
              {t('calendar.nextEvents')}
            </h3>
            <div className="space-y-2">
              {upcomingEvents.map((e) => (
                <BookingCard
                  key={`${e.booking.id}-${e.type}`}
                  booking={e.booking}
                  propertyName={propertyNameMap.get(e.booking.property_id) || ''}
                  type={e.type}
                />
              ))}
            </div>
          </div>
        )}

        {/* Booking Detail Sheet */}
        <BookingSheet
          booking={selectedBooking}
          property={selectedProperty}
          open={!!selectedBooking}
          onClose={() => setSelectedBooking(null)}
        />

        {/* Add Booking Sheet */}
        <Sheet open={showAddForm} onOpenChange={setShowAddForm}>
          <SheetContent side="bottom" className="rounded-t-2xl max-h-[85dvh] overflow-y-auto">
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
    </PullToRefresh>
  )
}
