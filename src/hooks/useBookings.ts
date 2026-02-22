import { useEffect, useMemo } from 'react'
import { useBookingStore } from '@/stores/bookingStore'
import { useAuthStore } from '@/stores/authStore'
import { isToday, parseISO } from 'date-fns'
import { detectConflicts } from '@/lib/conflict-detector'

export function useBookings() {
  const { bookings, isLoading, error, fetchBookings } = useBookingStore()
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    if (user) {
      fetchBookings()
    }
  }, [user, fetchBookings])

  const conflicts = useMemo(() => detectConflicts(bookings), [bookings])

  const todayArrivals = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.status !== 'cancelled' &&
          b.status !== 'blocked' &&
          isToday(parseISO(b.check_in))
      ),
    [bookings]
  )

  const todayDepartures = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.status !== 'cancelled' &&
          b.status !== 'blocked' &&
          isToday(parseISO(b.check_out))
      ),
    [bookings]
  )

  return {
    bookings,
    isLoading,
    error,
    conflicts,
    todayArrivals,
    todayDepartures,
  }
}
