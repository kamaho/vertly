export type PropertyType = 'apartment' | 'house' | 'cabin' | 'room' | 'other'
export type ChannelSource = 'airbnb' | 'booking' | 'vrbo' | 'manual' | 'other'
export type SyncStatus = 'pending' | 'success' | 'error'
export type BookingStatus = 'confirmed' | 'tentative' | 'cancelled' | 'completed' | 'blocked'
export type RentalLimitType = 'sameie' | 'borettslag' | 'fritidsbolig' | 'custom'

export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  company_name: string | null
  language: string
  created_at: string
  updated_at: string
}

export interface Property {
  id: string
  user_id: string
  name: string
  address: string | null
  city: string | null
  postal_code: string | null
  bedrooms: number
  bathrooms: number
  max_guests: number
  property_type: PropertyType
  photo_url: string | null
  notes: string | null
  wifi_name: string | null
  wifi_password: string | null
  check_in_time: string
  check_out_time: string
  is_active: boolean
  sort_order: number
  rental_day_limit: number
  rental_day_limit_type: RentalLimitType
  /** IANA timezone e.g. Europe/Oslo */
  timezone?: string | null
  /** Block this many days before each booking (buffer) */
  block_days_before_booking?: number | null
  /** Block this many days after each booking (buffer) */
  block_days_after_booking?: number | null
  created_at: string
  updated_at: string
}

export interface Channel {
  id: string
  property_id: string
  source: ChannelSource
  label: string | null
  ical_url: string
  is_active: boolean
  last_synced_at: string | null
  last_sync_status: SyncStatus
  last_sync_error: string | null
  created_at: string
}

export interface Booking {
  id: string
  property_id: string
  channel_id: string | null
  guest_name: string | null
  guest_email: string | null
  guest_phone: string | null
  check_in: string
  check_out: string
  num_guests: number | null
  source: string
  status: BookingStatus
  nightly_rate: number | null
  total_amount: number | null
  currency: string
  notes: string | null
  ical_uid: string | null
  is_conflict: boolean
  created_at: string
  updated_at: string
}

export interface RentalDaysUsed {
  property_id: string
  property_name: string
  rental_day_limit: number
  rental_day_limit_type: RentalLimitType
  days_used: number
  days_remaining: number
}

export interface MonthlyOccupancy {
  property_id: string
  property_name: string
  month: string
  booked_days: number
  total_days: number
  occupancy_pct: number
}

export interface MonthlyRevenue {
  property_id: string
  property_name: string
  month: string
  booking_count: number
  total_revenue: number
  avg_nightly_rate: number
  total_nights: number
}

export interface KPIs {
  occupancyRate: number
  totalRevenue: number
  avgNightlyRate: number
  totalBookings: number
  totalNights: number
  revenueChange: number
  occupancyChange: number
}

export interface DateRange {
  from: Date
  to: Date
}
