import { type ReactNode, useCallback, useRef, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PullToRefreshProps {
  onRefresh: () => Promise<void>
  children: ReactNode
}

export function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const [pulling, setPulling] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [pullDistance, setPullDistance] = useState(0)
  const startY = useRef(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (containerRef.current && containerRef.current.scrollTop === 0) {
      startY.current = e.touches[0].clientY
      setPulling(true)
    }
  }, [])

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!pulling) return
      const diff = e.touches[0].clientY - startY.current
      if (diff > 0) {
        setPullDistance(Math.min(diff * 0.5, 80))
      }
    },
    [pulling]
  )

  const handleTouchEnd = useCallback(async () => {
    if (pullDistance > 60) {
      setRefreshing(true)
      try {
        await onRefresh()
      } finally {
        setRefreshing(false)
      }
    }
    setPulling(false)
    setPullDistance(0)
  }, [pullDistance, onRefresh])

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative h-full overflow-y-auto"
    >
      <div
        className={cn(
          'flex items-center justify-center transition-all duration-300',
          refreshing ? 'h-10' : 'h-0'
        )}
        style={{ height: pulling ? pullDistance : refreshing ? 40 : 0 }}
      >
        <RefreshCw
          className={cn(
            'h-5 w-5 text-foreground transition-transform',
            refreshing && 'animate-spin'
          )}
          style={{
            transform: pulling ? `rotate(${pullDistance * 3}deg)` : undefined,
          }}
        />
      </div>
      {children}
    </div>
  )
}
