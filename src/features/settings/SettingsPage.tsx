import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  BarChart3,
  Calendar,
  Globe,
  User,
  Info,
  LogOut,
  ChevronRight,
  Download,
  Sparkles,
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useTutorialStore } from '@/stores/tutorialStore'
import { PageHeader } from '@/components/layout/PageHeader'
import { cn } from '@/lib/utils'
import { useState } from 'react'

interface MenuItemProps {
  icon: React.ReactNode
  label: string
  subtitle?: string
  onClick: () => void
  destructive?: boolean
}

function MenuItem({ icon, label, subtitle, onClick, destructive }: MenuItemProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 active:bg-gray-100"
    >
      <div
        className={cn(
          'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl',
          destructive ? 'bg-red-50' : 'bg-gray-100'
        )}
      >
        {icon}
      </div>
      <div className="flex-1">
        <p
          className={cn(
            'text-sm font-medium',
            destructive ? 'text-red-600' : 'text-gray-800'
          )}
        >
          {label}
        </p>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>
      {!destructive && <ChevronRight className="h-4 w-4 text-gray-300" />}
    </button>
  )
}

export function SettingsPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { profile, signOut } = useAuthStore()
  const setForceShowPropertyTutorial = useTutorialStore((s) => s.setForceShowPropertyTutorial)
  const setForceShowCalendarTutorial = useTutorialStore((s) => s.setForceShowCalendarTutorial)
  const setCalendarTutorialDismissed = useTutorialStore((s) => s.setCalendarTutorialDismissed)
  const [showInstallHint, setShowInstallHint] = useState(false)

  const handleLanguageToggle = () => {
    const newLang = i18n.language === 'nb' ? 'en' : 'nb'
    i18n.changeLanguage(newLang)
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const handleInstall = () => {
    const deferredPrompt = (window as Record<string, unknown>).__pwaInstallPrompt as {
      prompt: () => void
    } | undefined
    if (deferredPrompt) {
      deferredPrompt.prompt()
    } else {
      setShowInstallHint(true)
      setTimeout(() => setShowInstallHint(false), 3000)
    }
  }

  return (
    <div>
      <PageHeader title={t('settings.title')} />

      {/* Profile Section */}
      <div className="mx-4 mb-4 rounded-xl bg-white p-4 shadow-card">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
            <span className="text-lg font-semibold text-primary-foreground">
              {profile?.full_name?.charAt(0)?.toUpperCase() || 'P'}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900">
              {profile?.full_name || 'Bruker'}
            </p>
            {profile?.company_name && (
              <p className="text-xs text-muted-foreground">
                {profile.company_name}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="mx-4 rounded-xl bg-white shadow-card overflow-hidden">
        <MenuItem
          icon={<BarChart3 className="h-4 w-4 text-foreground" />}
          label={t('settings.analytics')}
          onClick={() => navigate('/more/analytics')}
        />
        <div className="mx-4 border-t border-gray-100" />
        <MenuItem
          icon={<User className="h-4 w-4 text-gray-600" />}
          label={t('settings.profile')}
          onClick={() => {}}
        />
        <div className="mx-4 border-t border-gray-100" />
        <MenuItem
          icon={<Globe className="h-4 w-4 text-gray-600" />}
          label={t('settings.language')}
          subtitle={i18n.language === 'nb' ? t('settings.norwegian') : t('settings.english')}
          onClick={handleLanguageToggle}
        />
        <div className="mx-4 border-t border-gray-100" />
        <MenuItem
          icon={<Download className="h-4 w-4 text-gray-600" />}
          label={t('settings.installApp')}
          onClick={handleInstall}
        />
        <div className="mx-4 border-t border-gray-100" />
        <MenuItem
          icon={<Info className="h-4 w-4 text-gray-600" />}
          label={t('settings.about')}
          subtitle="v1.0.0"
          onClick={() => {}}
        />
        <div className="mx-4 border-t border-gray-100" />
        <MenuItem
          icon={<Sparkles className="h-4 w-4 text-foreground" />}
          label={t('settings.showTutorialAgain')}
          subtitle={t('tutorial.addPropertyHint')}
          onClick={() => {
            setForceShowPropertyTutorial(true)
            navigate('/')
          }}
        />
        <div className="mx-4 border-t border-gray-100" />
        <MenuItem
          icon={<Calendar className="h-4 w-4 text-foreground" />}
          label={t('settings.showCalendarTutorialAgain')}
          subtitle={t('tutorial.calendarHint')}
          onClick={() => {
            setCalendarTutorialDismissed(false)
            setForceShowCalendarTutorial(true)
            navigate('/')
          }}
        />
      </div>

      <div className="mx-4 mt-4 rounded-xl bg-white shadow-card overflow-hidden">
        <MenuItem
          icon={<LogOut className="h-4 w-4 text-red-500" />}
          label={t('auth.logout')}
          onClick={handleLogout}
          destructive
        />
      </div>

      {showInstallHint && (
        <div className="fixed bottom-20 left-4 right-4 rounded-xl bg-gray-900 p-4 text-center text-sm text-white shadow-lg">
          Trykk Del-knappen i nettleseren og velg "Legg til på hjemskjerm"
        </div>
      )}
    </div>
  )
}
