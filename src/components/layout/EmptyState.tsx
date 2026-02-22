import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { TutorialSpotlight } from './TutorialSpotlight'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  subtitle: string
  actionLabel?: string
  onAction?: () => void
  /** When set, wraps the action button in a tutorial spotlight (nudge + tooltip). */
  tutorialHint?: string
  showTutorial?: boolean
}

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  tutorialHint,
  showTutorial,
}: EmptyStateProps) {
  const button = actionLabel && onAction ? (
    <Button
      onClick={onAction}
      className="mt-6 app-btn-primary press-scale"
    >
      {actionLabel}
    </Button>
  ) : null

  return (
    <div className="flex flex-col items-center justify-center px-8 py-16 text-center">
      <div className="mb-4 text-gray-300">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-[260px]">
        {subtitle}
      </p>
      {button &&
        (tutorialHint && showTutorial ? (
          <TutorialSpotlight show tooltipText={tutorialHint} className="mt-6">
            {button}
          </TutorialSpotlight>
        ) : (
          button
        ))}
    </div>
  )
}
