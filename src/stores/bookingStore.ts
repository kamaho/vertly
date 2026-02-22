import { create } from 'zustand'
import type { Booking } from '@/types'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { DEMO_BOOKINGS } from '@/lib/demo-data'

interface BookingState {
  bookings: Booking[]
  isLoading: boolean
  isSyncing: boolean
  error: string | null

  fetchBookings: () => Promise<void>
  addBooking: (booking: Partial<Booking>) => Promise<Booking | null>
  updateBooking: (id: string, updates: Partial<Booking>) => Promise<void>
  deleteBooking: (id: string) => Promise<void>
  setSyncing: (v: boolean) => void
}

export const useBookingStore = create<BookingState>((set, get) => ({
  bookings: [],
  isLoading: false,
  isSyncing: false,
  error: null,

  fetchBookings: async () => {
    set({ isLoading: true, error: null })
    if (!isSupabaseConfigured) {
      set({ bookings: DEMO_BOOKINGS, isLoading: false })
      return
    }
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('check_in', { ascending: true })
    if (error) {
      set({ error: error.message, isLoading: false })
    } else {
      set({ bookings: (data || []) as Booking[], isLoading: false })
    }
  },

  addBooking: async (booking) => {
    if (!isSupabaseConfigured) {
      const newBooking: Booking = {
        id: `b-${Date.now()}`,
        property_id: booking.property_id || '',
        channel_id: null,
        guest_name: booking.guest_name || null,
        guest_email: null,
        guest_phone: null,
        check_in: booking.check_in || '',
        check_out: booking.check_out || '',
        num_guests: booking.num_guests || null,
        source: booking.source || 'manual',
        status: booking.status || 'confirmed',
        nightly_rate: booking.nightly_rate || null,
        total_amount: booking.total_amount || null,
        currency: 'NOK',
        notes: booking.notes || null,
        ical_uid: null,
        is_conflict: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      set({ bookings: [...get().bookings, newBooking] })
      return newBooking
    }
    const { data, error } = await supabase
      .from('bookings')
      .insert(booking)
      .select()
      .single()
    if (error) {
      set({ error: error.message })
      return null
    }
    const b = data as Booking
    set({ bookings: [...get().bookings, b] })
    return b
  },

  updateBooking: async (id, updates) => {
    if (!isSupabaseConfigured) {
      set({
        bookings: get().bookings.map((b) =>
          b.id === id ? { ...b, ...updates, updated_at: new Date().toISOString() } : b
        ),
      })
      return
    }
    const { error } = await supabase
      .from('bookings')
      .update(updates)
      .eq('id', id)
    if (error) {
      set({ error: error.message })
    } else {
      set({
        bookings: get().bookings.map((b) =>
          b.id === id ? { ...b, ...updates } : b
        ),
      })
    }
  },

  deleteBooking: async (id) => {
    if (!isSupabaseConfigured) {
      set({ bookings: get().bookings.filter((b) => b.id !== id) })
      return
    }
    const { error } = await supabase.from('bookings').delete().eq('id', id)
    if (!error) {
      set({ bookings: get().bookings.filter((b) => b.id !== id) })
    }
  },

  setSyncing: (v) => set({ isSyncing: v }),
}))
