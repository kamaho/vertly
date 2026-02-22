import { useEffect } from 'react'
import { usePropertyStore } from '@/stores/propertyStore'
import { useAuthStore } from '@/stores/authStore'

export function useProperties() {
  const { properties, channels, isLoading, error, fetchProperties, fetchChannels } =
    usePropertyStore()
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    if (user) {
      fetchProperties()
      fetchChannels()
    }
  }, [user, fetchProperties, fetchChannels])

  return { properties, channels, isLoading, error }
}

export function usePropertyChannels(propertyId: string) {
  const { channels, fetchChannels } = usePropertyStore()

  useEffect(() => {
    if (propertyId) {
      fetchChannels(propertyId)
    }
  }, [propertyId, fetchChannels])

  return channels.filter((c) => c.property_id === propertyId)
}
