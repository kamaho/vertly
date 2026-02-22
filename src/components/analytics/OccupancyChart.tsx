import { useTranslation } from 'react-i18next'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPct } from '@/lib/analytics-engine'

interface OccupancyChartProps {
  data: { propertyName: string; occupancy: number }[]
}

export function OccupancyChart({ data }: OccupancyChartProps) {
  const { t } = useTranslation()

  const sorted = [...data].sort((a, b) => b.occupancy - a.occupancy)
  const barHeight = 40
  const chartHeight = Math.max(sorted.length * barHeight + 40, 120)

  return (
    <Card className="shadow-card border-0 bg-white">
      <CardHeader className="px-4 pb-0 pt-4">
        <CardTitle className="text-sm font-semibold text-gray-900">
          {t('analytics.occupancyByProperty')}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-2">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart
            data={sorted}
            layout="vertical"
            margin={{ top: 4, right: 48, bottom: 4, left: 4 }}
          >
            <defs>
              <linearGradient id="occupancyBarFill" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0A0A0A" />
                <stop offset="100%" stopColor="#404040" />
              </linearGradient>
            </defs>
            <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="#E4E4E7" />
            <XAxis
              type="number"
              domain={[0, 100]}
              tick={{ fontSize: 12, fill: '#71717A' }}
              axisLine={false}
              tickLine={false}
              hide
            />
            <YAxis
              type="category"
              dataKey="propertyName"
              width={100}
              tick={{ fontSize: 13, fill: '#18181B' }}
              axisLine={false}
              tickLine={false}
            />
            <Bar
              dataKey="occupancy"
              fill="url(#occupancyBarFill)"
              radius={[0, 6, 6, 0]}
              barSize={20}
            >
              {sorted.map((_, i) => (
                <Cell key={i} />
              ))}
              <LabelList
                dataKey="occupancy"
                position="right"
                formatter={(v: number) => formatPct(v)}
                className="fill-gray-700 text-xs font-mono"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
