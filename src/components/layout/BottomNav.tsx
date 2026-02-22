import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { usePropertyStore } from '@/stores/propertyStore'
import { useTutorialStore } from '@/stores/tutorialStore'
import { navItems } from '@/config/nav'

export function BottomNav() {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const isOnboarded = useAuthStore((s) => s.isOnboarded)
  const properties = usePropertyStore((s) => s.properties)
  const {
    forceShowPropertyTutorial,
    calendarTutorialDismissed,
    setCalendarTutorialDismissed,
    forceShowCalendarTutorial,
  } = useTutorialStore()
  const showPropertyTutorial =
    (isOnboarded && properties.length === 0) || forceShowPropertyTutorial
  const showCalendarTutorial =
    (properties.length >= 1 && !calendarTutorialDismissed) || forceShowCalendarTutorial

  const prevShowPropertyRef = useRef(showPropertyTutorial)
  const prevShowCalendarRef = useRef(showCalendarTutorial)
  const [nudgeKey, setNudgeKey] = useState(0)
  const [calendarNudgeKey, setCalendarNudgeKey] = useState(0)
  useEffect(() => {
    if (showPropertyTutorial && !prevShowPropertyRef.current) {
      setNudgeKey((k) => k + 1)
    }
    prevShowPropertyRef.current = showPropertyTutorial
  }, [showPropertyTutorial])
  useEffect(() => {
    if (showCalendarTutorial && !prevShowCalendarRef.current) {
      setCalendarNudgeKey((k) => k + 1)
    }
    prevShowCalendarRef.current = showCalendarTutorial
  }, [showCalendarTutorial])

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const isOnPropertiesPage = location.pathname.startsWith('/properties')
  const isOnCalendarPage = location.pathname.startsWith('/calendar')
  const showNavPropertyTutorial =
    showPropertyTutorial && !isOnPropertiesPage
  const showNavCalendarTutorial =
    showCalendarTutorial && !isOnCalendarPage && !showPropertyTutorial

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 overflow-visible border-t border-border bg-white/80 backdrop-blur-xl safe-bottom md:hidden">
      <div className="mx-auto flex h-14 max-w-lg items-center justify-around">
        {navItems.map((tab) => {
          const active = isActive(tab.path)
          const isPropertiesTab = tab.key === 'properties'
          const isCalendarTab = tab.key === 'calendar'
          const showPropertyStep = isPropertiesTab && showNavPropertyTutorial
          const showCalendarStep = isCalendarTab && showNavCalendarTutorial
          const showTutorial = showPropertyStep || showCalendarStep
          const Icon = tab.icon
          return (
            <div
              key={
                tab.key === 'properties' && showPropertyStep
                  ? `properties-${nudgeKey}`
                  : tab.key === 'calendar' && showCalendarStep
                    ? `calendar-${calendarNudgeKey}`
                    : tab.key
              }
              className={cn(
                'relative flex flex-col items-center min-w-[64px]',
                showTutorial && 'tutorial-nudge'
              )}
            >
              {showPropertyStep && (
                <div
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 min-w-[220px] max-w-[280px] px-4 py-3 rounded-xl bg-gray-900 text-primary-foreground text-sm font-medium text-center leading-relaxed shadow-lg z-50 pointer-events-none"
                  role="tooltip"
                >
                  {t('tutorial.addPropertyHint')}
                  <div
                    className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-gray-900"
                    aria-hidden
                  />
                </div>
              )}
              {showCalendarStep && (
                <div
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 min-w-[220px] max-w-[280px] px-4 py-3 rounded-xl bg-gray-900 text-primary-foreground text-sm font-medium text-center leading-relaxed shadow-lg z-50 pointer-events-none"
                  role="tooltip"
                >
                  {t('tutorial.calendarHint')}
                  <div
                    className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-gray-900"
                    aria-hidden
                  />
                </div>
              )}
              <button
                onClick={() => {
                  if (showCalendarStep) setCalendarTutorialDismissed(true)
                  navigate(tab.path)
                }}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 transition-colors w-full',
                  'active:scale-95 transition-transform duration-150'
                )}
              >
                {active ? (
                  <div className="bg-primary rounded-lg p-1.5">
                    <Icon className="h-5 w-5 text-primary-foreground" strokeWidth={1.8} />
                  </div>
                ) : showTutorial ? (
                  <div className="bg-primary rounded-lg p-1.5 shadow-card">
                    <Icon className="h-5 w-5 text-primary-foreground" strokeWidth={1.8} />
                  </div>
                ) : (
                  <div className="p-1.5">
                    <Icon className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
                  </div>
                )}
                <span
                  className={cn(
                    'text-[10px] leading-tight',
                    active && 'font-medium text-foreground',
                    showTutorial && !active && 'font-medium text-foreground',
                    !active && !showTutorial && 'text-gray-400'
                  )}
                >
                  {t(`nav.${tab.key}`)}
                </span>
              </button>
            </div>
          )
        })}
      </div>
    </nav>
  )
}
