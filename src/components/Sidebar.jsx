import { NavLink, useLocation } from 'react-router-dom'
import { Home, Search, Users, FileText, Settings } from 'lucide-react'

const nav = [
  { to: '/',        icon: Home,      label: 'Overview' },
  { to: '/finder',  icon: Search,    label: 'Property Finder' },
  { to: '/clients', icon: Users,     label: 'Clients' },
  { to: '/reports', icon: FileText,  label: 'Reports' },
]

export default function Sidebar() {
  const location = useLocation()
  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-white border-r border-bdr flex flex-col z-40">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-bdr">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
          <Home size={15} className="text-white" />
        </div>
        <div>
          <div className="text-[15px] font-bold text-ink leading-tight">AI Property</div>
          <div className="text-[11px] text-ink-tertiary font-medium tracking-wide">FINDER</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map(({ to, icon: Icon, label }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)
          return (
            <NavLink
              key={to}
              to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150 group relative
                ${isActive
                  ? 'bg-primary-light text-primary font-semibold'
                  : 'text-ink-secondary hover:bg-divider hover:text-ink'
                }`}
            >
              {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r" />}
              <Icon size={16} className={isActive ? 'text-primary' : 'text-ink-tertiary group-hover:text-ink-secondary'} />
              {label}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-bdr">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[12px] font-semibold text-ink">ZJ Property AI</div>
            <div className="text-[11px] text-ink-tertiary">Buyer's Agent Platform</div>
          </div>
          <button className="p-1.5 rounded-lg text-ink-tertiary hover:text-ink hover:bg-divider transition-colors">
            <Settings size={15} />
          </button>
        </div>
      </div>
    </aside>
  )
}
