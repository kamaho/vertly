import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { navItems } from '@/config/nav'

export function Sidebar() {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <aside
      className="fixed left-0 top-0 z-40 hidden h-dvh w-56 flex-col border-r border-border bg-white/95 backdrop-blur-sm md:flex"
      aria-label="Hovednavigasjon"
    >
      <div className="flex h-14 flex-shrink-0 items-center gap-2 border-b border-border px-4 safe-top">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary font-semibold text-primary-foreground">
          V
        </div>
        <span className="font-semibold text-gray-900">Vertly</span>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 p-3">
        {navItems.map((tab) => {
          const active = isActive(tab.path)
          const Icon = tab.icon
          return (
            <button
              key={tab.key}
              onClick={() => navigate(tab.path)}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <Icon
                className="h-5 w-5 flex-shrink-0"
                strokeWidth={active ? 1.8 : 1.5}
              />
              <span>{t(`nav.${tab.key}`)}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
