import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TutorialSpotlightProps {
  show: boolean
  tooltipText: string
  children: ReactNode
  className?: string
  /** 'above' = tooltip over element (default). 'below' = tooltip under element, keeps tooltip inside main view. */
  placement?: 'above' | 'below'
}

/** Wraps content with a one-time nudge animation and tooltip. Use when show is true to guide the user. */
export function TutorialSpotlight({
  show,
  tooltipText,
  children,
  className,
  placement = 'above',
}: TutorialSpotlightProps) {
  if (!show) return <>{children}</>

  const isBelow = placement === 'below'

  return (
    <div className={cn('relative inline-block tutorial-nudge', className)}>
      <div
        className={cn(
          'absolute left-1/2 -translate-x-1/2 min-w-[200px] max-w-[260px] max-h-[50vh] overflow-y-auto px-4 py-3 rounded-xl bg-gray-900 text-white text-sm font-medium text-left leading-relaxed shadow-lg z-50 pointer-events-none',
          isBelow ? 'top-full mt-2' : 'bottom-full mb-2'
        )}
        role="tooltip"
      >
        {tooltipText}
        {/* Arrow: above = arrow down (bottom of tooltip), below = arrow up (top of tooltip) */}
        <div
          className={cn(
            'absolute left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-l-transparent border-r-transparent',
            isBelow
              ? 'bottom-full border-b-8 border-b-gray-900'
              : 'top-full border-t-8 border-t-gray-900'
          )}
          aria-hidden
        />
      </div>
      {children}
    </div>
  )
}
