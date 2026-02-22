import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  subtitle: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-8 py-16 text-center">
      <div className="mb-4 text-gray-300">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-[260px]">
        {subtitle}
      </p>
      {actionLabel && onAction && (
        <Button
          onClick={onAction}
          className="mt-6 aurora-gradient text-white shadow-aurora press-scale"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
