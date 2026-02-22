import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateNb } from '@/lib/analytics-engine'

interface DognTellerEntry {
  property: {
    name: string
    rental_day_limit: number
    rental_day_limit_type: string
  }
  daysUsed: number
  daysRemaining: number
  percentage: number
  projectedExhaustionDate: Date | null
  monthlyBreakdown: { month: string; days: number }[]
}

interface DognTellerProps {
  data: DognTellerEntry[]
}

const limitTypeLabel: Record<string, string> = {
  sameie: 'Sameie',
  borettslag: 'Borettslag',
}

function getBarColor(pct: number) {
  if (pct >= 90) return 'bg-red-500'
  if (pct >= 75) return 'bg-amber-500'
  return 'aurora-gradient'
}

function getTextColor(pct: number) {
  if (pct >= 90) return 'text-red-600'
  if (pct >= 75) return 'text-amber-600'
  return 'text-gray-600'
}

export function DognTeller({ data }: DognTellerProps) {
  const { t } = useTranslation()

  if (!data.length) return null

  return (
    <Card className="shadow-card border-0 bg-white">
      <CardHeader className="px-4 pb-0 pt-4">
        <CardTitle className="text-sm font-semibold text-gray-900">
          {t('analytics.dognTeller')}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 px-4 pb-4 pt-3">
        {data.map((entry) => {
          const maxMonth = Math.max(...entry.monthlyBreakdown.map((m) => m.days), 1)

          return (
            <div key={entry.property.name} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-gray-900 truncate">
                  {entry.property.name}
                </span>
                <span className="text-label shrink-0">
                  {limitTypeLabel[entry.property.rental_day_limit_type] ??
                    entry.property.rental_day_limit_type}
                </span>
              </div>

              {/* Progress bar */}
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className={cn(
                    'absolute inset-y-0 left-0 rounded-full transition-all',
                    getBarColor(entry.percentage),
                  )}
                  style={{ width: `${Math.min(entry.percentage, 100)}%` }}
                />
              </div>

              {/* Stats line */}
              <div className="flex items-center gap-1 text-xs">
                <span className={cn('font-mono font-medium', getTextColor(entry.percentage))}>
                  {entry.daysUsed} {t('dashboard.of')} {entry.property.rental_day_limit}{' '}
                  {t('dashboard.daysUsed')}
                </span>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground">
                  {entry.daysRemaining} {t('analytics.daysLeft')}
                </span>
              </div>

              {/* Projection */}
              {entry.projectedExhaustionDate && (
                <p className="text-xs text-muted-foreground">
                  {t('analytics.projectedDate', {
                    date: formatDateNb(entry.projectedExhaustionDate),
                  })}
                </p>
              )}

              {/* Monthly mini-bars */}
              <div className="flex items-end gap-px pt-1">
                {entry.monthlyBreakdown.map((m) => (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-0.5">
                    <div
                      className={cn(
                        'w-full rounded-sm transition-all',
                        m.days > 0 ? getBarColor(entry.percentage) : 'bg-gray-100',
                      )}
                      style={{ height: `${Math.max((m.days / maxMonth) * 24, 2)}px` }}
                    />
                    <span className="text-[10px] leading-none text-muted-foreground">
                      {m.month}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
