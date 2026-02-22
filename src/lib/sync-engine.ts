import { supabase } from './supabase'
import { parseICalFeed, mapEventsToBookings } from './ical-parser'
import type { Channel, ChannelSource } from '@/types'

export async function syncChannel(channel: Channel): Promise<{
  success: boolean
  newBookings: number
  updatedBookings: number
  error?: string
}> {
  try {
    const response = await fetch(channel.ical_url, {
      headers: { Accept: 'text/calendar' },
    })

    if (!response.ok) {
      throw new Error(`Feed returned ${response.status}`)
    }

    const icalText = await response.text()
    const events = parseICalFeed(icalText)
    const parsedBookings = mapEventsToBookings(
      events,
      channel.source as ChannelSource
    )

    let newCount = 0
    let updatedCount = 0

    const existingUIDs = new Set<string>()

    for (const pb of parsedBookings) {
      existingUIDs.add(pb.ical_uid)

      const { data: existing } = await supabase
        .from('bookings')
        .select('id, status, guest_name, check_in, check_out')
        .eq('property_id', channel.property_id)
        .eq('ical_uid', pb.ical_uid)
        .single()

      if (existing) {
        const needsUpdate =
          existing.check_in !== pb.check_in ||
          existing.check_out !== pb.check_out ||
          existing.guest_name !== pb.guest_name ||
          existing.status !== pb.status

        if (needsUpdate) {
          await supabase
            .from('bookings')
            .update({
              guest_name: pb.guest_name,
              check_in: pb.check_in,
              check_out: pb.check_out,
              status: pb.status,
            })
            .eq('id', existing.id)
          updatedCount++
        }
      } else {
        await supabase.from('bookings').insert({
          property_id: channel.property_id,
          channel_id: channel.id,
          guest_name: pb.guest_name,
          check_in: pb.check_in,
          check_out: pb.check_out,
          source: pb.source,
          status: pb.status,
          ical_uid: pb.ical_uid,
        })
        newCount++
      }
    }

    const { data: allChannelBookings } = await supabase
      .from('bookings')
      .select('id, ical_uid')
      .eq('channel_id', channel.id)
      .not('ical_uid', 'is', null)

    if (allChannelBookings) {
      for (const b of allChannelBookings) {
        if (b.ical_uid && !existingUIDs.has(b.ical_uid)) {
          await supabase
            .from('bookings')
            .update({ status: 'cancelled' })
            .eq('id', b.id)
        }
      }
    }

    await supabase
      .from('channels')
      .update({
        last_synced_at: new Date().toISOString(),
        last_sync_status: 'success',
        last_sync_error: null,
      })
      .eq('id', channel.id)

    return { success: true, newBookings: newCount, updatedBookings: updatedCount }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error'

    await supabase
      .from('channels')
      .update({
        last_synced_at: new Date().toISOString(),
        last_sync_status: 'error',
        last_sync_error: errorMessage,
      })
      .eq('id', channel.id)

    return { success: false, newBookings: 0, updatedBookings: 0, error: errorMessage }
  }
}

export async function syncAllChannels(
  channels: Channel[]
): Promise<{ total: number; succeeded: number; failed: number }> {
  const activeChannels = channels.filter((c) => c.is_active)
  let succeeded = 0
  let failed = 0

  for (const channel of activeChannels) {
    const result = await syncChannel(channel)
    if (result.success) succeeded++
    else failed++
  }

  return { total: activeChannels.length, succeeded, failed }
}
