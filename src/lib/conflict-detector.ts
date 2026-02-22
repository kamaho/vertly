import type { Booking } from '@/types'

export interface Conflict {
  bookingA: Booking
  bookingB: Booking
  propertyId: string
}

export function detectConflicts(bookings: Booking[]): Conflict[] {
  const conflicts: Conflict[] = []
  const active = bookings.filter(
    (b) => b.status !== 'cancelled' && b.status !== 'blocked'
  )

  const byProperty = new Map<string, Booking[]>()
  for (const b of active) {
    const list = byProperty.get(b.property_id) || []
    list.push(b)
    byProperty.set(b.property_id, list)
  }

  for (const [propertyId, propBookings] of byProperty) {
    const sorted = propBookings.sort(
      (a, b) => new Date(a.check_in).getTime() - new Date(b.check_in).getTime()
    )

    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const a = sorted[i]
        const b = sorted[j]
        const aOut = new Date(a.check_out)
        const bIn = new Date(b.check_in)

        if (aOut > bIn) {
          conflicts.push({ bookingA: a, bookingB: b, propertyId })
        }
      }
    }
  }

  return conflicts
}

export function hasConflict(booking: Booking, allBookings: Booking[]): boolean {
  const others = allBookings.filter(
    (b) =>
      b.id !== booking.id &&
      b.property_id === booking.property_id &&
      b.status !== 'cancelled' &&
      b.status !== 'blocked'
  )

  const checkIn = new Date(booking.check_in)
  const checkOut = new Date(booking.check_out)

  return others.some((b) => {
    const bIn = new Date(b.check_in)
    const bOut = new Date(b.check_out)
    return checkIn < bOut && checkOut > bIn
  })
}
