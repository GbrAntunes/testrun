import { NavLink } from 'react-router-dom'
import {
  ChartBar,
  ClipboardText,
  Gear,
} from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', Icon: ChartBar, exact: true },
  { to: '/suites', label: 'Suítes de Teste', Icon: ClipboardText, exact: false },
  { to: '/configuracoes', label: 'Configurações', Icon: Gear, exact: false },
]

export function Sidebar() {
  return (
    <aside className="w-60 min-h-screen bg-sidebar flex flex-col border-r border-sidebar-border flex-shrink-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <img src="/app-logo.svg" alt="Testrun" className="h-7 w-7" />
          <span className="font-display text-lg font-bold text-white tracking-tight">
            test<span className="text-primary">run</span>
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
        <p className="text-[10px] font-semibold tracking-widest text-zinc-600 uppercase px-3 mb-2">
          Menu
        </p>
        {NAV_ITEMS.map(({ to, label, Icon, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              cn('sidebar-item', isActive && 'active')
            }
          >
            <Icon className="h-4.5 w-4.5 flex-shrink-0" weight="duotone" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-sidebar-border">
        <p className="text-[11px] text-zinc-600">v0.1.0 — local</p>
      </div>
    </aside>
  )
}
