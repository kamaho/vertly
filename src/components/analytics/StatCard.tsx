import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

interface StatCardProps {
  value: string
  label: string
  change?: number
  onClick?: () => void
}

export function StatCard({ value, label, change, onClick }: StatCardProps) {
  const { t } = useTranslation()

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        'flex flex-col gap-1 rounded-xl bg-white p-4 text-left shadow-card',
        'transition-colors',
        onClick && 'press-scale cursor-pointer hover:bg-gray-50/80',
        !onClick && 'cursor-default',
      )}
    >
      <span className="text-kpi">{value}</span>
      <div className="flex items-center gap-2">
        <span className="text-label">{label}</span>
        {change != null && change !== 0 && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-xs font-medium',
              change > 0 ? 'text-green-600' : 'text-red-500',
            )}
          >
            {change > 0 ? '▲' : '▼'}
            {Math.abs(change).toFixed(1).replace('.', ',')}%
            <span className="text-muted-foreground ml-0.5 font-normal">
              {t('analytics.vsPrevious')}
            </span>
          </span>
        )}
      </div>
    </button>
  )
}
