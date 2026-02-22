import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { nb } from 'date-fns/locale'
import { AlertTriangle, RefreshCw, ArrowRight } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useProperties } from '@/hooks/useProperties'
import { useBookings } from '@/hooks/useBookings'
import { useSync } from '@/hooks/useSync'
import { useAnalytics } from '@/hooks/useAnalytics'
import { PullToRefresh } from '@/components/layout/PullToRefresh'
import { StatCard } from '@/components/analytics/StatCard'
import { BookingCard } from '@/components/booking/BookingCard'
import { formatNOK, formatPct, computeDognTeller } from '@/lib/analytics-engine'
import { cn } from '@/lib/utils'

export function DashboardPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const profile = useAuthStore((s) => s.profile)
  const { properties } = useProperties()
  const { bookings, todayArrivals, todayDepartures, conflicts } = useBookings()
  const { syncAll, isSyncing } = useSync()
  const { kpis } = useAnalytics('thisMonth')

  const greeting = useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return t('dashboard.goodMorning')
    if (hour < 18) return t('dashboard.goodAfternoon')
    return t('dashboard.goodEvening')
  }, [t])

  const dateStr = format(new Date(), "EEEE d. MMMM", { locale: nb })

  const dognData = useMemo(
    () =>
      properties
        .filter((p) => p.is_active && p.rental_day_limit_type !== 'fritidsbolig')
        .map((p) => ({ property: p, ...computeDognTeller(bookings, p) })),
    [properties, bookings]
  )

  const alerts = useMemo(() => {
    const items: { type: 'conflict' | 'sync' | 'limit'; message: string; path: string }[] = []

    for (const c of conflicts) {
      const prop = properties.find((p) => p.id === c.propertyId)
      if (prop) {
        items.push({
          type: 'conflict',
          message: t('dashboard.conflictAlert', { property: prop.name }),
          path: '/calendar',
        })
      }
    }

    for (const d of dognData) {
      if (d.percentage >= 80) {
        items.push({
          type: 'limit',
          message: t('dashboard.limitWarning', {
            property: d.property.name,
            used: d.daysUsed,
            limit: d.property.rental_day_limit,
          }),
          path: '/more/analytics',
        })
      }
    }

    return items.slice(0, 3)
  }, [conflicts, dognData, properties, t])

  const propertyNameMap = useMemo(() => {
    const map = new Map<string, string>()
    properties.forEach((p) => map.set(p.id, p.name))
    return map
  }, [properties])

  return (
    <PullToRefresh onRefresh={syncAll}>
      <div className="px-4 pb-6">
        {/* Greeting */}
        <div className="relative mt-4 overflow-hidden rounded-2xl bg-white p-5 shadow-card">
          <div className="absolute left-0 top-0 bottom-0 w-1 aurora-gradient" />
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-gray-900">
                {greeting}, {profile?.full_name?.split(' ')[0] || ''}
              </h1>
              <p className="text-sm capitalize text-muted-foreground">{dateStr}</p>
            </div>
            <button
              onClick={syncAll}
              disabled={isSyncing}
              className="rounded-full p-2 transition-colors hover:bg-gray-100"
            >
              <RefreshCw
                className={cn(
                  'h-5 w-5 text-gray-400',
                  isSyncing && 'animate-spin text-violet-500'
                )}
              />
            </button>
          </div>
        </div>

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="mt-3 space-y-2">
            {alerts.map((alert, i) => (
              <button
                key={i}
                onClick={() => navigate(alert.path)}
                className="flex w-full items-center gap-3 rounded-xl bg-white p-3 shadow-card text-left transition-colors hover:bg-gray-50"
              >
                <div
                  className={cn(
                    'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full',
                    alert.type === 'conflict' && 'bg-red-50',
                    alert.type === 'sync' && 'bg-yellow-50',
                    alert.type === 'limit' && 'bg-orange-50'
                  )}
                >
                  <AlertTriangle
                    className={cn(
                      'h-4 w-4',
                      alert.type === 'conflict' && 'text-red-500',
                      alert.type === 'sync' && 'text-yellow-500',
                      alert.type === 'limit' && 'text-orange-500'
                    )}
                  />
                </div>
                <p className="flex-1 text-sm font-medium text-gray-800">
                  {alert.message}
                </p>
                <ArrowRight className="h-4 w-4 text-gray-300" />
              </button>
            ))}
          </div>
        )}

        {/* Today's Activity */}
        <div className="mt-5">
          <h2 className="mb-2 text-sm font-medium text-muted-foreground">
            {t('dashboard.today')}
          </h2>
          {todayArrivals.length === 0 && todayDepartures.length === 0 ? (
            <p className="rounded-xl bg-white p-4 text-center text-sm text-muted-foreground shadow-card">
              {t('dashboard.noActivity')}
            </p>
          ) : (
            <div className="space-y-2">
              {todayDepartures.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  propertyName={propertyNameMap.get(b.property_id) || ''}
                  type="departure"
                />
              ))}
              {todayArrivals.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  propertyName={propertyNameMap.get(b.property_id) || ''}
                  type="arrival"
                />
              ))}
            </div>
          )}
        </div>

        {/* Quick KPIs */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          <StatCard
            value={formatPct(kpis.occupancyRate)}
            label={`${t('dashboard.occupancy')} ${t('dashboard.thisMonth')}`}
            onClick={() => navigate('/more/analytics')}
          />
          <StatCard
            value={String(kpis.totalBookings)}
            label={t('dashboard.activeBookings')}
            onClick={() => navigate('/calendar')}
          />
          <StatCard
            value={formatNOK(kpis.totalRevenue)}
            label={t('dashboard.revenueThisMonth')}
            onClick={() => navigate('/more/analytics')}
          />
        </div>

        {/* Døgnteller */}
        {dognData.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-medium text-muted-foreground">
                {t('dashboard.dognTeller')}
              </h2>
              <button
                onClick={() => navigate('/more/analytics')}
                className="text-xs font-medium text-violet-500"
              >
                {t('dashboard.seeAll')} →
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1 -mx-4 px-4">
              {dognData.map((d) => (
                <button
                  key={d.property.id}
                  onClick={() => navigate('/more/analytics')}
                  className="flex-shrink-0 rounded-xl bg-white p-3 shadow-card min-w-[140px]"
                >
                  <p className="text-xs font-medium text-gray-800 truncate">
                    {d.property.name}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        d.percentage < 75
                          ? 'aurora-gradient'
                          : d.percentage < 90
                            ? 'bg-amber-400'
                            : 'bg-red-500'
                      )}
                      style={{ width: `${Math.min(d.percentage, 100)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {d.daysUsed} / {d.property.rental_day_limit} {t('common.days')}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </PullToRefresh>
  )
}
