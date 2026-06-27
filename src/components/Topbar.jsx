import { useLocation } from 'react-router-dom'
import { Bell } from 'lucide-react'

const titles = {
  '/':        'Overview',
  '/finder':  'Property Finder',
  '/clients': 'Clients',
  '/reports': 'Reports',
}

export default function Topbar() {
  const { pathname } = useLocation()
  const base = '/' + pathname.split('/')[1]
  const title = titles[base] ?? 'AI Property Finder'
  return (
    <header className="fixed top-0 left-60 right-0 h-16 bg-white border-b border-bdr flex items-center justify-between px-8 z-30">
      <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg text-ink-tertiary hover:text-ink hover:bg-divider transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-primary rounded-full" />
        </button>
        <div className="w-8 h-8 rounded-full bg-primary-light border-2 border-primary/20 flex items-center justify-center">
          <span className="text-[11px] font-bold text-primary">ZJ</span>
        </div>
      </div>
    </header>
  )
}
