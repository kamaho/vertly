import { create } from 'zustand'
import type { Property, Channel } from '@/types'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { DEMO_PROPERTIES, DEMO_CHANNELS } from '@/lib/demo-data'

interface PropertyState {
  properties: Property[]
  channels: Channel[]
  isLoading: boolean
  error: string | null

  fetchProperties: () => Promise<void>
  fetchChannels: (propertyId?: string) => Promise<void>
  addProperty: (property: Partial<Property>) => Promise<Property | null>
  updateProperty: (id: string, updates: Partial<Property>) => Promise<void>
  deleteProperty: (id: string) => Promise<void>
  addChannel: (channel: Partial<Channel>) => Promise<Channel | null>
  deleteChannel: (id: string) => Promise<void>
}

export const usePropertyStore = create<PropertyState>((set, get) => ({
  properties: [],
  channels: [],
  isLoading: false,
  error: null,

  fetchProperties: async () => {
    set({ isLoading: true, error: null })
    if (!isSupabaseConfigured) {
      set({ properties: DEMO_PROPERTIES, isLoading: false })
      return
    }
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('sort_order', { ascending: true })
    if (error) {
      set({ error: error.message, isLoading: false })
    } else {
      set({ properties: (data || []) as Property[], isLoading: false })
    }
  },

  fetchChannels: async (propertyId?: string) => {
    if (!isSupabaseConfigured) {
      if (propertyId) {
        const existing = get().channels.filter((c) => c.property_id !== propertyId)
        const matching = DEMO_CHANNELS.filter((c) => c.property_id === propertyId)
        set({ channels: [...existing, ...matching] })
      } else {
        set({ channels: DEMO_CHANNELS })
      }
      return
    }
    let query = supabase.from('channels').select('*')
    if (propertyId) {
      query = query.eq('property_id', propertyId)
    }
    const { data } = await query.order('created_at', { ascending: true })
    if (data) {
      if (propertyId) {
        const existing = get().channels.filter((c) => c.property_id !== propertyId)
        set({ channels: [...existing, ...(data as Channel[])] })
      } else {
        set({ channels: (data || []) as Channel[] })
      }
    }
  },

  addProperty: async (property) => {
    if (!isSupabaseConfigured) {
      const newProp: Property = {
        id: `prop-${Date.now()}`,
        user_id: property.user_id || 'demo-user',
        name: property.name || 'Ny eiendom',
        address: property.address || null,
        city: property.city || null,
        postal_code: property.postal_code || null,
        bedrooms: property.bedrooms ?? 1,
        bathrooms: property.bathrooms ?? 1,
        max_guests: property.max_guests ?? 2,
        property_type: property.property_type || 'apartment',
        photo_url: property.photo_url ?? null,
        notes: null,
        wifi_name: null,
        wifi_password: null,
        check_in_time: property.check_in_time || '15:00',
        check_out_time: property.check_out_time || '11:00',
        is_active: true,
        sort_order: get().properties.length,
        rental_day_limit: property.rental_day_limit ?? 90,
        rental_day_limit_type: property.rental_day_limit_type || 'sameie',
        timezone: property.timezone ?? 'Europe/Oslo',
        block_days_before_booking: property.block_days_before_booking ?? 0,
        block_days_after_booking: property.block_days_after_booking ?? 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      set({ properties: [...get().properties, newProp] })
      return newProp
    }
    const { data, error } = await supabase
      .from('properties')
      .insert(property)
      .select()
      .single()
    if (error) {
      set({ error: error.message })
      return null
    }
    const p = data as Property
    set({ properties: [...get().properties, p] })
    return p
  },

  updateProperty: async (id, updates) => {
    if (!isSupabaseConfigured) {
      set({
        properties: get().properties.map((p) =>
          p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p
        ),
      })
      return
    }
    const { error } = await supabase
      .from('properties')
      .update(updates)
      .eq('id', id)
    if (error) {
      set({ error: error.message })
    } else {
      set({
        properties: get().properties.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
      })
    }
  },

  deleteProperty: async (id) => {
    if (!isSupabaseConfigured) {
      set({ properties: get().properties.filter((p) => p.id !== id) })
      return
    }
    const { error } = await supabase.from('properties').delete().eq('id', id)
    if (!error) {
      set({ properties: get().properties.filter((p) => p.id !== id) })
    }
  },

  addChannel: async (channel) => {
    if (!isSupabaseConfigured) {
      const newCh: Channel = {
        id: `ch-${Date.now()}`,
        property_id: channel.property_id || '',
        source: channel.source || 'other',
        label: channel.label || null,
        ical_url: channel.ical_url || '',
        is_active: true,
        last_synced_at: null,
        last_sync_status: 'pending',
        last_sync_error: null,
        created_at: new Date().toISOString(),
      }
      set({ channels: [...get().channels, newCh] })
      return newCh
    }
    const { data, error } = await supabase
      .from('channels')
      .insert(channel)
      .select()
      .single()
    if (error) {
      set({ error: error.message })
      return null
    }
    const c = data as Channel
    set({ channels: [...get().channels, c] })
    return c
  },

  deleteChannel: async (id) => {
    if (!isSupabaseConfigured) {
      set({ channels: get().channels.filter((c) => c.id !== id) })
      return
    }
    const { error } = await supabase.from('channels').delete().eq('id', id)
    if (!error) {
      set({ channels: get().channels.filter((c) => c.id !== id) })
    }
  },
}))
