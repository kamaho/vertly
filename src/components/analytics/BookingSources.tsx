import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPct } from '@/lib/analytics-engine'

interface BookingSourceEntry {
  source: string
  count: number
  percentage: number
}

interface BookingSourcesProps {
  data: BookingSourceEntry[]
}

const channelColors: Record<string, string> = {
  airbnb: '#FF385C',
  booking: '#003580',
  vrbo: '#4B5EAA',
  manual: '#71717A',
}

const channelLabelKeys: Record<string, string> = {
  airbnb: 'channels.airbnb',
  booking: 'channels.booking',
  vrbo: 'channels.vrbo',
  manual: 'channels.manual',
  other: 'channels.other',
}

function getChannelColor(source: string): string {
  return channelColors[source.toLowerCase()] ?? '#A1A1AA'
}

export function BookingSources({ data }: BookingSourcesProps) {
  const { t } = useTranslation()

  const maxCount = Math.max(...data.map((d) => d.count), 1)

  return (
    <Card className="shadow-card border-0 bg-white">
      <CardHeader className="px-4 pb-0 pt-4">
        <CardTitle className="text-sm font-semibold text-gray-900">
          {t('analytics.bookingSources')}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 px-4 pb-4 pt-3">
        {data.map((entry) => {
          const color = getChannelColor(entry.source)
          const labelKey = channelLabelKeys[entry.source.toLowerCase()]
          const label = labelKey ? t(labelKey) : entry.source

          return (
            <div key={entry.source} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-sm text-gray-900">{label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-gray-700">
                    {entry.count}
                  </span>
                  <span className={cn('text-xs text-muted-foreground w-12 text-right')}>
                    {formatPct(entry.percentage)}
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(entry.count / maxCount) * 100}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
