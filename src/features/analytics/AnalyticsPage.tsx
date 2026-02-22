import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/analytics/StatCard'
import { OccupancyChart } from '@/components/analytics/OccupancyChart'
import { RevenueChart } from '@/components/analytics/RevenueChart'
import { DognTeller } from '@/components/analytics/DognTeller'
import { PropertyCompare } from '@/components/analytics/PropertyCompare'
import { BookingSources } from '@/components/analytics/BookingSources'
import { useAnalytics } from '@/hooks/useAnalytics'
import { formatNOK, formatPct } from '@/lib/analytics-engine'
import { cn } from '@/lib/utils'

export function AnalyticsPage() {
  const { t } = useTranslation()
  const {
    kpis,
    occupancyByProperty,
    monthlyRevenue,
    bookingSources,
    dognTellerData,
    preset,
    setPreset,
    selectedPropertyId,
    setSelectedPropertyId,
    properties,
  } = useAnalytics()

  const [sortBy, setSortBy] = useState('revenue')

  const presets = [
    { key: 'thisMonth', label: t('analytics.thisMonth') },
    { key: 'lastMonth', label: t('analytics.lastMonth') },
    { key: 'last3Months', label: t('analytics.last3Months') },
    { key: 'last12Months', label: t('analytics.last12Months') },
    { key: 'thisYear', label: t('analytics.thisYear') },
  ]

  const compareData = useMemo(
    () =>
      occupancyByProperty.map((o) => {
        const rev = monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0)
        return {
          propertyName: o.propertyName,
          occupancy: o.occupancy,
          revenue: rev / Math.max(occupancyByProperty.length, 1),
          avgRate: kpis.avgNightlyRate,
        }
      }),
    [occupancyByProperty, monthlyRevenue, kpis.avgNightlyRate]
  )

  return (
    <div className="pb-6">
      <PageHeader title={t('analytics.title')} />

      {/* Filters */}
      <div className="px-4 pb-3">
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
          {presets.map((p) => (
            <button
              key={p.key}
              onClick={() => setPreset(p.key)}
              className={cn(
                'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all',
                preset === p.key
                  ? 'aurora-gradient text-white shadow-aurora'
                  : 'bg-gray-100 text-gray-600'
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        {properties.length > 1 && (
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
            <button
              onClick={() => setSelectedPropertyId(undefined)}
              className={cn(
                'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all',
                !selectedPropertyId
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600'
              )}
            >
              {t('analytics.allProperties')}
            </button>
            {properties
              .filter((p) => p.is_active)
              .map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPropertyId(p.id)}
                  className={cn(
                    'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all',
                    selectedPropertyId === p.id
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-600'
                  )}
                >
                  {p.name}
                </button>
              ))}
          </div>
        )}
      </div>

      <div className="space-y-5 px-4">
        {/* KPI Grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            value={formatPct(kpis.occupancyRate)}
            label={t('analytics.occupancy')}
            change={kpis.occupancyChange}
          />
          <StatCard
            value={formatNOK(kpis.totalRevenue)}
            label={t('analytics.totalRevenue')}
            change={kpis.revenueChange}
          />
          <StatCard
            value={formatNOK(kpis.avgNightlyRate)}
            label={t('analytics.avgNightlyRate')}
          />
          <StatCard
            value={String(kpis.totalBookings)}
            label={t('analytics.totalBookings')}
          />
        </div>

        {/* Occupancy Chart */}
        {occupancyByProperty.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              {t('analytics.occupancyByProperty')}
            </h3>
            <OccupancyChart
              data={occupancyByProperty.map((o) => ({
                propertyName: o.propertyName,
                occupancy: o.occupancy,
              }))}
            />
          </div>
        )}

        {/* Revenue Chart */}
        {monthlyRevenue.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              {t('analytics.revenueTrend')}
            </h3>
            <RevenueChart data={monthlyRevenue} />
          </div>
        )}

        {/* Døgnteller */}
        {dognTellerData.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              {t('analytics.dognTeller')}
            </h3>
            <DognTeller data={dognTellerData} />
          </div>
        )}

        {/* Property Comparison */}
        {compareData.length > 1 && (
          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              {t('analytics.propertyComparison')}
            </h3>
            <PropertyCompare
              data={compareData}
              sortBy={sortBy}
              onSort={setSortBy}
            />
          </div>
        )}

        {/* Booking Sources */}
        {bookingSources.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              {t('analytics.bookingSources')}
            </h3>
            <BookingSources data={bookingSources} />
          </div>
        )}
      </div>
    </div>
  )
}
