import { useTranslation } from 'react-i18next'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatNOK } from '@/lib/analytics-engine'

interface RevenueChartProps {
  data: { month: string; revenue: number }[]
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: { value: number }[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg bg-white px-3 py-2 shadow-card-md ring-1 ring-black/5">
      <p className="text-label">{label}</p>
      <p className="font-mono text-sm font-semibold text-gray-900">
        {formatNOK(payload[0].value)}
      </p>
    </div>
  )
}

export function RevenueChart({ data }: RevenueChartProps) {
  const { t } = useTranslation()

  return (
    <Card className="shadow-card border-0 bg-white">
      <CardHeader className="px-4 pb-0 pt-4">
        <CardTitle className="text-sm font-semibold text-gray-900">
          {t('analytics.revenueTrend')}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-2">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <defs>
              <linearGradient id="revenueAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A0A0A" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#0A0A0A" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#E4E4E7" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: '#71717A' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#71717A' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) =>
                `${new Intl.NumberFormat('nb-NO', { notation: 'compact' }).format(v)} kr`
              }
              width={64}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#0A0A0A"
              strokeWidth={2}
              fill="url(#revenueAreaFill)"
              dot={false}
              activeDot={{ r: 4, fill: '#0A0A0A', strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
