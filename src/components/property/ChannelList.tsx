import { useTranslation } from 'react-i18next'
import { formatDistanceToNow } from 'date-fns'
import { nb } from 'date-fns/locale'
import { Plus, RefreshCw, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type { Channel, ChannelSource, SyncStatus } from '@/types/index'

interface ChannelListProps {
  channels: Channel[]
  onAdd: () => void
  onDelete: (id: string) => void
  onSync: (channel: Channel) => void
}

const CHANNEL_COLORS: Record<ChannelSource, string> = {
  airbnb: 'text-[var(--color-channel-airbnb)]',
  booking: 'text-[var(--color-channel-booking)]',
  vrbo: 'text-[var(--color-channel-vrbo)]',
  manual: 'text-[var(--color-channel-manual)]',
  other: 'text-[var(--color-channel-manual)]',
}

const CHANNEL_BG: Record<ChannelSource, string> = {
  airbnb: 'bg-[var(--color-channel-airbnb)]/10',
  booking: 'bg-[var(--color-channel-booking)]/10',
  vrbo: 'bg-[var(--color-channel-vrbo)]/10',
  manual: 'bg-[var(--color-channel-manual)]/10',
  other: 'bg-[var(--color-channel-manual)]/10',
}

const STATUS_DOT: Record<SyncStatus, string> = {
  success: 'bg-[var(--color-success)]',
  pending: 'bg-[var(--color-warning)]',
  error: 'bg-[var(--color-error)]',
}

export function ChannelList({
  channels,
  onAdd,
  onDelete,
  onSync,
}: ChannelListProps) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'nb' ? nb : undefined

  return (
    <div className="flex flex-col gap-2">
      {channels.map((channel) => (
        <div
          key={channel.id}
          className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-card"
        >
          <div
            className={cn(
              'flex size-10 items-center justify-center rounded-lg text-sm font-semibold',
              CHANNEL_BG[channel.source],
              CHANNEL_COLORS[channel.source]
            )}
          >
            {t(`channels.${channel.source}`).slice(0, 2).toUpperCase()}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-gray-900">
                {channel.label || t(`channels.${channel.source}`)}
              </span>
              <span
                className={cn(
                  'size-2 shrink-0 rounded-full',
                  STATUS_DOT[channel.last_sync_status]
                )}
              />
            </div>
            <span className="text-xs text-muted-foreground">
              {channel.last_synced_at
                ? `${t('channels.lastSynced')} ${formatDistanceToNow(
                    new Date(channel.last_synced_at),
                    { addSuffix: true, locale }
                  )}`
                : t('channels.never')}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onSync(channel)}
              className="size-10"
            >
              <RefreshCw className="size-4 text-muted-foreground" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onDelete(channel.id)}
              className="size-10"
            >
              <Trash2 className="size-4 text-muted-foreground" />
            </Button>
          </div>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={onAdd}
        className="mt-1 min-h-[44px] w-full gap-2"
      >
        <Plus className="size-4" />
        {t('properties.addChannel')}
      </Button>
    </div>
  )
}
