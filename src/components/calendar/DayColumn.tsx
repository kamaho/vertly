import { format } from 'date-fns'
import { nb } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface DayColumnProps {
  date: Date
  isToday: boolean
}

const DAY_ABBR: Record<number, string> = {
  0: 'sø',
  1: 'ma',
  2: 'ti',
  3: 'on',
  4: 'to',
  5: 'fr',
  6: 'lø',
}

export function DayColumn({ date, isToday }: DayColumnProps) {
  const dayOfWeek = date.getDay()
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
  const dayNumber = format(date, 'd', { locale: nb })

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-0.5 py-2',
        isWeekend && 'bg-gray-50/60 dark:bg-white/[0.02]'
      )}
    >
      <span
        className={cn(
          'text-[10px] font-medium uppercase tracking-wide',
          isToday
            ? 'text-cyan-600 dark:text-cyan-400'
            : 'text-gray-400 dark:text-gray-500'
        )}
      >
        {DAY_ABBR[dayOfWeek]}
      </span>
      <span
        className={cn(
          'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold',
          isToday
            ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-sm shadow-fuchsia-500/30'
            : 'text-gray-700 dark:text-gray-300'
        )}
      >
        {dayNumber}
      </span>
    </div>
  )
}
