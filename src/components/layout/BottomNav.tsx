import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BarChart3, Calendar, Home, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

const tabs = [
  { key: 'overview', path: '/', icon: BarChart3 },
  { key: 'calendar', path: '/calendar', icon: Calendar },
  { key: 'properties', path: '/properties', icon: Home },
  { key: 'more', path: '/more', icon: MoreHorizontal },
] as const

export function BottomNav() {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-white/80 backdrop-blur-xl safe-bottom">
      <div className="mx-auto flex h-14 max-w-lg items-center justify-around">
        {tabs.map((tab) => {
          const active = isActive(tab.path)
          const Icon = tab.icon
          return (
            <button
              key={tab.key}
              onClick={() => navigate(tab.path)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 transition-colors min-w-[64px]',
                'active:scale-95 transition-transform duration-150'
              )}
            >
              {active ? (
                <div className="aurora-gradient rounded-lg p-1.5">
                  <Icon className="h-5 w-5 text-white" strokeWidth={1.8} />
                </div>
              ) : (
                <div className="p-1.5">
                  <Icon className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
                </div>
              )}
              <span
                className={cn(
                  'text-[10px] leading-tight',
                  active ? 'aurora-text font-medium' : 'text-gray-400'
                )}
              >
                {t(`nav.${tab.key}`)}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
