import { useCallback } from 'react'
import { useBookingStore } from '@/stores/bookingStore'
import { usePropertyStore } from '@/stores/propertyStore'
import { syncAllChannels, syncChannel } from '@/lib/sync-engine'
import type { Channel } from '@/types'

export function useSync() {
  const { channels, fetchChannels } = usePropertyStore()
  const { isSyncing, setSyncing, fetchBookings } = useBookingStore()

  const syncAll = useCallback(async () => {
    if (isSyncing) return
    setSyncing(true)
    try {
      await syncAllChannels(channels)
      await fetchBookings()
      await fetchChannels()
    } finally {
      setSyncing(false)
    }
  }, [channels, isSyncing, setSyncing, fetchBookings, fetchChannels])

  const syncOne = useCallback(
    async (channel: Channel) => {
      setSyncing(true)
      try {
        await syncChannel(channel)
        await fetchBookings()
        await fetchChannels(channel.property_id)
      } finally {
        setSyncing(false)
      }
    },
    [setSyncing, fetchBookings, fetchChannels]
  )

  return { syncAll, syncOne, isSyncing }
}
