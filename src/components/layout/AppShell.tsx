import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'

export function AppShell() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <main className="flex-1 pb-20 safe-top">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
