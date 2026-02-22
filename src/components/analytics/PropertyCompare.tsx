import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatNOK, formatPct } from '@/lib/analytics-engine'

interface PropertyRow {
  propertyName: string
  occupancy: number
  revenue: number
  avgRate: number
}

interface PropertyCompareProps {
  data: PropertyRow[]
  sortBy: string
  onSort: (col: string) => void
}

type SortColumn = 'propertyName' | 'occupancy' | 'revenue' | 'avgRate'

const columns: { key: SortColumn; labelKey: string }[] = [
  { key: 'propertyName', labelKey: 'analytics.property' },
  { key: 'occupancy', labelKey: 'analytics.occupancy' },
  { key: 'revenue', labelKey: 'analytics.revenue' },
  { key: 'avgRate', labelKey: 'analytics.avgRate' },
]

export function PropertyCompare({ data, sortBy, onSort }: PropertyCompareProps) {
  const { t } = useTranslation()

  const topRevenue = data.length
    ? data.reduce((best, row) => (row.revenue > best.revenue ? row : best), data[0]).propertyName
    : null

  return (
    <Card className="shadow-card border-0 bg-white">
      <CardHeader className="px-4 pb-0 pt-4">
        <CardTitle className="text-sm font-semibold text-gray-900">
          {t('analytics.propertyComparison')}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-2 pt-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[360px] text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      'px-4 py-2 text-left text-xs font-medium text-muted-foreground',
                      'cursor-pointer select-none transition-colors hover:text-gray-700',
                      col.key !== 'propertyName' && 'text-right',
                    )}
                    onClick={() => onSort(col.key)}
                  >
                    <span className="inline-flex items-center gap-1">
                      {t(col.labelKey)}
                      {sortBy === col.key && (
                        <span className="text-[10px]">▼</span>
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => {
                const isTop = row.propertyName === topRevenue
                return (
                  <tr
                    key={row.propertyName}
                    className={cn(
                      'border-b border-gray-50 transition-colors hover:bg-gray-50/50',
                      isTop && 'border-l-2 border-l-[#8B5CF6]',
                    )}
                  >
                    <td className="px-4 py-2.5 text-sm font-medium text-gray-900">
                      {row.propertyName}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-sm text-gray-700">
                      {formatPct(row.occupancy)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-sm text-gray-700">
                      {formatNOK(row.revenue)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-sm text-gray-700">
                      {formatNOK(row.avgRate)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
