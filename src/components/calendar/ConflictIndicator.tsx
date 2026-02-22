import { cn } from '@/lib/utils'

interface ConflictIndicatorProps {
  count: number
}

export function ConflictIndicator({ count }: ConflictIndicatorProps) {
  if (count <= 0) return null

  return (
    <span className="relative inline-flex items-center justify-center">
      <span
        className={cn(
          'absolute inline-flex h-3 w-3 rounded-full bg-red-500 opacity-75',
          'animate-ping'
        )}
      />
      <span className="relative inline-flex h-3 w-3 items-center justify-center rounded-full bg-red-500">
        {count > 1 && (
          <span className="text-[8px] font-bold leading-none text-white">
            {count}
          </span>
        )}
      </span>
    </span>
  )
}
