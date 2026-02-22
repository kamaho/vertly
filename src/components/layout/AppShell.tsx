import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { Sidebar } from './Sidebar'

export function AppShell() {
  return (
    <div className="flex min-h-dvh flex-col bg-background md:flex-row">
      <Sidebar />
      <main className="flex-1 pb-20 safe-top md:ml-56 md:pb-6">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
