import { useMemo, useState } from 'react'
import { useBookingStore } from '@/stores/bookingStore'
import { usePropertyStore } from '@/stores/propertyStore'
import {
  computeKPIs,
  computeOccupancyByProperty,
  computeMonthlyRevenue,
  computeBookingSources,
  computeDognTeller,
  getDateRangePreset,
} from '@/lib/analytics-engine'
import type { DateRange } from '@/types'

export function useAnalytics(initialPreset = 'thisMonth') {
  const bookings = useBookingStore((s) => s.bookings)
  const properties = usePropertyStore((s) => s.properties)
  const [preset, setPreset] = useState(initialPreset)
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | undefined>()

  const dateRange: DateRange = useMemo(
    () => getDateRangePreset(preset),
    [preset]
  )

  const kpis = useMemo(
    () => computeKPIs(bookings, properties, dateRange, selectedPropertyId),
    [bookings, properties, dateRange, selectedPropertyId]
  )

  const occupancyByProperty = useMemo(
    () => computeOccupancyByProperty(bookings, properties, dateRange),
    [bookings, properties, dateRange]
  )

  const monthlyRevenue = useMemo(
    () => computeMonthlyRevenue(bookings, dateRange, selectedPropertyId),
    [bookings, dateRange, selectedPropertyId]
  )

  const bookingSources = useMemo(
    () => computeBookingSources(bookings, dateRange),
    [bookings, dateRange]
  )

  const dognTellerData = useMemo(
    () =>
      properties
        .filter((p) => p.is_active && p.rental_day_limit_type !== 'fritidsbolig')
        .map((p) => ({
          property: p,
          ...computeDognTeller(bookings, p),
        })),
    [bookings, properties]
  )

  return {
    kpis,
    occupancyByProperty,
    monthlyRevenue,
    bookingSources,
    dognTellerData,
    dateRange,
    preset,
    setPreset,
    selectedPropertyId,
    setSelectedPropertyId,
    properties,
  }
}
