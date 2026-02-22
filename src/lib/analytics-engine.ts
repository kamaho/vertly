import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isWithinInterval,
  differenceInDays,
  startOfYear,
  endOfYear,
  subMonths,
  format,
  addDays,
} from 'date-fns'
import { nb } from 'date-fns/locale'
import type { Booking, Property, KPIs, DateRange } from '@/types'

const NOK = new Intl.NumberFormat('nb-NO', {
  style: 'decimal',
  maximumFractionDigits: 0,
})

const PCT = new Intl.NumberFormat('nb-NO', {
  style: 'decimal',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function formatNOK(value: number): string {
  return `${NOK.format(value)} kr`
}

export function formatPct(value: number): string {
  return `${PCT.format(value)}%`
}

export function formatNumber(value: number): string {
  return NOK.format(value)
}

export function formatDateNb(date: Date, fmt: string = 'd. MMMM yyyy'): string {
  return format(date, fmt, { locale: nb })
}

function activeBookings(bookings: Booking[]): Booking[] {
  return bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'completed'
  )
}

function bookedNightsInRange(bookings: Booking[], range: DateRange): number {
  const days = eachDayOfInterval({ start: range.from, end: range.to })
  let count = 0
  for (const day of days) {
    for (const b of bookings) {
      const checkIn = new Date(b.check_in)
      const checkOut = new Date(b.check_out)
      if (day >= checkIn && day < checkOut) {
        count++
        break
      }
    }
  }
  return count
}

export function computeKPIs(
  bookings: Booking[],
  properties: Property[],
  dateRange: DateRange,
  propertyId?: string
): KPIs {
  let filtered = activeBookings(bookings)
  let props = properties.filter((p) => p.is_active)

  if (propertyId) {
    filtered = filtered.filter((b) => b.property_id === propertyId)
    props = props.filter((p) => p.id === propertyId)
  }

  const bookingsInRange = filtered.filter((b) => {
    const checkIn = new Date(b.check_in)
    return isWithinInterval(checkIn, { start: dateRange.from, end: dateRange.to })
  })

  const totalDays =
    differenceInDays(dateRange.to, dateRange.from) + 1
  const availableNights = totalDays * Math.max(props.length, 1)
  const bookedNights = bookedNightsInRange(filtered, dateRange)
  const occupancyRate =
    availableNights > 0 ? (bookedNights / availableNights) * 100 : 0

  const totalRevenue = bookingsInRange.reduce((sum, b) => {
    if (b.total_amount) return sum + Number(b.total_amount)
    if (b.nightly_rate) {
      const nights = differenceInDays(
        new Date(b.check_out),
        new Date(b.check_in)
      )
      return sum + Number(b.nightly_rate) * nights
    }
    return sum
  }, 0)

  const totalNights = bookingsInRange.reduce(
    (sum, b) =>
      sum + differenceInDays(new Date(b.check_out), new Date(b.check_in)),
    0
  )

  const avgNightlyRate = totalNights > 0 ? totalRevenue / totalNights : 0

  const prevRange = getPreviousPeriod(dateRange)
  const prevBookingsInRange = filtered.filter((b) => {
    const checkIn = new Date(b.check_in)
    return isWithinInterval(checkIn, {
      start: prevRange.from,
      end: prevRange.to,
    })
  })
  const prevRevenue = prevBookingsInRange.reduce((sum, b) => {
    if (b.total_amount) return sum + Number(b.total_amount)
    return sum
  }, 0)
  const prevBookedNights = bookedNightsInRange(filtered, prevRange)
  const prevAvailableNights =
    (differenceInDays(prevRange.to, prevRange.from) + 1) *
    Math.max(props.length, 1)
  const prevOccupancy =
    prevAvailableNights > 0
      ? (prevBookedNights / prevAvailableNights) * 100
      : 0

  const revenueChange =
    prevRevenue > 0
      ? ((totalRevenue - prevRevenue) / prevRevenue) * 100
      : 0
  const occupancyChange = occupancyRate - prevOccupancy

  return {
    occupancyRate,
    totalRevenue,
    avgNightlyRate,
    totalBookings: bookingsInRange.length,
    totalNights,
    revenueChange,
    occupancyChange,
  }
}

export function getPreviousPeriod(range: DateRange): DateRange {
  const days = differenceInDays(range.to, range.from)
  return {
    from: new Date(range.from.getTime() - (days + 1) * 86400000),
    to: new Date(range.from.getTime() - 86400000),
  }
}

export function getDateRangePreset(
  preset: string
): DateRange {
  const now = new Date()
  switch (preset) {
    case 'thisMonth':
      return { from: startOfMonth(now), to: endOfMonth(now) }
    case 'lastMonth':
      return {
        from: startOfMonth(subMonths(now, 1)),
        to: endOfMonth(subMonths(now, 1)),
      }
    case 'last3Months':
      return { from: startOfMonth(subMonths(now, 2)), to: endOfMonth(now) }
    case 'last12Months':
      return { from: startOfMonth(subMonths(now, 11)), to: endOfMonth(now) }
    case 'thisYear':
      return { from: startOfYear(now), to: endOfYear(now) }
    default:
      return { from: startOfMonth(now), to: endOfMonth(now) }
  }
}

export function computeDognTeller(
  bookings: Booking[],
  property: Property
): {
  daysUsed: number
  daysRemaining: number
  percentage: number
  projectedExhaustionDate: Date | null
  monthlyBreakdown: { month: string; days: number }[]
} {
  const yearStart = startOfYear(new Date())
  const yearEnd = endOfYear(new Date())
  const now = new Date()

  const active = activeBookings(bookings).filter(
    (b) => b.property_id === property.id
  )

  const daysInYear = eachDayOfInterval({ start: yearStart, end: yearEnd })
  let daysUsed = 0
  const monthMap = new Map<string, number>()

  for (const day of daysInYear) {
    if (day > now && day > yearStart) {
      const monthKey = format(day, 'MMM', { locale: nb })
      if (!monthMap.has(monthKey)) monthMap.set(monthKey, 0)
      continue
    }

    let booked = false
    for (const b of active) {
      const checkIn = new Date(b.check_in)
      const checkOut = new Date(b.check_out)
      if (day >= checkIn && day < checkOut) {
        booked = true
        break
      }
    }
    const monthKey = format(day, 'MMM', { locale: nb })
    if (!monthMap.has(monthKey)) monthMap.set(monthKey, 0)
    if (booked) {
      daysUsed++
      monthMap.set(monthKey, (monthMap.get(monthKey) || 0) + 1)
    }
  }

  const limit = property.rental_day_limit
  const daysRemaining = Math.max(0, limit - daysUsed)
  const percentage = limit > 0 ? (daysUsed / limit) * 100 : 0

  let projectedExhaustionDate: Date | null = null
  if (daysUsed > 0 && daysRemaining > 0) {
    const daysSinceYearStart = differenceInDays(now, yearStart) || 1
    const dailyRate = daysUsed / daysSinceYearStart
    if (dailyRate > 0) {
      const daysUntilExhaustion = Math.ceil(daysRemaining / dailyRate)
      projectedExhaustionDate = addDays(now, daysUntilExhaustion)
    }
  }

  const monthlyBreakdown = Array.from(monthMap.entries()).map(
    ([month, days]) => ({ month, days })
  )

  return {
    daysUsed,
    daysRemaining,
    percentage,
    projectedExhaustionDate,
    monthlyBreakdown,
  }
}

export function computeOccupancyByProperty(
  bookings: Booking[],
  properties: Property[],
  dateRange: DateRange
): { propertyId: string; propertyName: string; occupancy: number }[] {
  return properties
    .filter((p) => p.is_active)
    .map((p) => {
      const propBookings = activeBookings(bookings).filter(
        (b) => b.property_id === p.id
      )
      const totalDays = differenceInDays(dateRange.to, dateRange.from) + 1
      const bookedNights = bookedNightsInRange(propBookings, dateRange)
      return {
        propertyId: p.id,
        propertyName: p.name,
        occupancy: totalDays > 0 ? (bookedNights / totalDays) * 100 : 0,
      }
    })
    .sort((a, b) => b.occupancy - a.occupancy)
}

export function computeMonthlyRevenue(
  bookings: Booking[],
  dateRange: DateRange,
  propertyId?: string
): { month: string; revenue: number }[] {
  let filtered = activeBookings(bookings)
  if (propertyId) {
    filtered = filtered.filter((b) => b.property_id === propertyId)
  }

  const months = new Map<string, number>()
  for (const b of filtered) {
    const checkIn = new Date(b.check_in)
    if (!isWithinInterval(checkIn, { start: dateRange.from, end: dateRange.to }))
      continue
    const key = format(checkIn, 'MMM yy', { locale: nb })
    const amount =
      Number(b.total_amount) ||
      (b.nightly_rate
        ? Number(b.nightly_rate) *
          differenceInDays(new Date(b.check_out), checkIn)
        : 0)
    months.set(key, (months.get(key) || 0) + amount)
  }

  return Array.from(months.entries()).map(([month, revenue]) => ({
    month,
    revenue,
  }))
}

export function computeBookingSources(
  bookings: Booking[],
  dateRange: DateRange
): { source: string; count: number; percentage: number }[] {
  const filtered = activeBookings(bookings).filter((b) => {
    const checkIn = new Date(b.check_in)
    return isWithinInterval(checkIn, { start: dateRange.from, end: dateRange.to })
  })

  const sourceMap = new Map<string, number>()
  for (const b of filtered) {
    sourceMap.set(b.source, (sourceMap.get(b.source) || 0) + 1)
  }

  const total = filtered.length || 1
  return Array.from(sourceMap.entries())
    .map(([source, count]) => ({
      source,
      count,
      percentage: (count / total) * 100,
    }))
    .sort((a, b) => b.count - a.count)
}
