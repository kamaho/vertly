import { useTranslation } from 'react-i18next'
import { Home, Building2, Trees, DoorOpen, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Property, Channel, PropertyType, ChannelSource } from '@/types/index'

interface PropertyCardProps {
  property: Property
  channels: Channel[]
  daysUsed?: number
  onClick: () => void
}

const PROPERTY_ICONS: Record<PropertyType, typeof Home> = {
  apartment: Building2,
  house: Home,
  cabin: Trees,
  room: DoorOpen,
  other: Home,
}

const CHANNEL_COLORS: Record<ChannelSource, string> = {
  airbnb: 'bg-[var(--color-channel-airbnb)]',
  booking: 'bg-[var(--color-channel-booking)]',
  vrbo: 'bg-[var(--color-channel-vrbo)]',
  manual: 'bg-[var(--color-channel-manual)]',
  other: 'bg-[var(--color-channel-manual)]',
}

export function PropertyCard({
  property,
  channels,
  daysUsed,
  onClick,
}: PropertyCardProps) {
  const { t } = useTranslation()
  const Icon = PROPERTY_ICONS[property.property_type] ?? Home
  const limitPct =
    property.rental_day_limit > 0 && daysUsed != null
      ? Math.min((daysUsed / property.rental_day_limit) * 100, 100)
      : null

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-start gap-3.5 rounded-xl bg-white p-4 text-left shadow-card press-scale min-h-[44px]"
    >
      {property.photo_url ? (
        <img
          src={property.photo_url}
          alt={property.name}
          className="size-14 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-gray-100">
          <Icon className="size-6 text-gray-400" />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <span className="truncate text-[15px] font-semibold text-gray-900">
            {property.name}
          </span>
          {!property.is_active && (
            <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-muted-foreground">
              {t('properties.inactive')}
            </span>
          )}
        </div>

        {property.city && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3 shrink-0" />
            <span className="truncate">{property.city}</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          {channels.length > 0 && (
            <div className="flex items-center gap-1.5">
              {channels.map((ch) => (
                <span
                  key={ch.id}
                  className={cn(
                    'size-2 rounded-full',
                    CHANNEL_COLORS[ch.source] ?? CHANNEL_COLORS.other
                  )}
                  title={t(`channels.${ch.source}`)}
                />
              ))}
            </div>
          )}

          {limitPct != null && (
            <div className="flex flex-1 items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    limitPct >= 90
                      ? 'bg-[var(--color-error)]'
                      : limitPct >= 70
                        ? 'bg-[var(--color-warning)]'
                        : 'aurora-gradient'
                  )}
                  style={{ width: `${limitPct}%` }}
                />
              </div>
              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                {daysUsed}/{property.rental_day_limit}
              </span>
            </div>
          )}
        </div>
      </div>
    </button>
  )
}
