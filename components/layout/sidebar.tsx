'use client'

import {
  Activity,
  AudioWaveform,
  Bell,
  Droplets,
  Info,
  LayoutDashboard,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SENSOR_CONNECTED } from '@/lib/sensor'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/live-monitoring', label: 'Live Monitoring', icon: Activity },
  { href: '/signal-analysis', label: 'Signal Analysis', icon: AudioWaveform },
  { href: '/leak-detection', label: 'Leak Detection', icon: Droplets },
  { href: '/alerts', label: 'Alerts', icon: Bell },
  { href: '/about', label: 'About Project', icon: Info },
]

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <div className="flex h-full flex-col text-sidebar-foreground">
      <div className="border-b border-sidebar-border px-5 py-5">
        <p className="text-lg font-semibold tracking-wide text-sidebar-accent-foreground">PIPEGUARD</p>
        <p className="text-xs leading-relaxed text-sidebar-muted">Acoustic leak detection prototype</p>
      </div>

      <nav aria-label="Main" className="flex-1 px-3 py-4">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                    active
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                      : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-sidebar-border px-5 py-4 text-xs leading-relaxed text-sidebar-muted">
        <p>
          Data source:{' '}
          <span className="font-medium text-sidebar-accent-foreground">
            {SENSOR_CONNECTED ? 'ESP32-S3 sensor' : 'Simulation'}
          </span>
        </p>
        <p>BE ECE Final Year Project</p>
      </div>
    </div>
  )
}
