import { BarChart3, Calendar, Home, MoreHorizontal } from 'lucide-react'

export const navItems = [
  { key: 'overview', path: '/', icon: BarChart3 },
  { key: 'calendar', path: '/calendar', icon: Calendar },
  { key: 'properties', path: '/properties', icon: Home },
  { key: 'more', path: '/more', icon: MoreHorizontal },
] as const

export type NavKey = (typeof navItems)[number]['key']
