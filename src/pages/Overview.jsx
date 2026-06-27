import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Search, TrendingUp, FileText, ChevronRight } from 'lucide-react'
import StatCard from '../components/StatCard'
import { getStats, getClients, getAllMatches } from '../services/supabase'
import { fmt } from '../utils/formatters'
import { getScoreTier } from '../utils/scoreHelpers'

export default function Overview() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({ clients: 0, searched: 0, highMatches: 0, reports: 0 })
  const [clients, setClients] = useState([])
  const [matches, setMatches] = useState([])
  const [selectedClient, setSelectedClient] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getClients(), getAllMatches(8)])
      .then(([s, c, m]) => { setStats(s); setClients(c); setMatches(m) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = () => {
    if (selectedClient) navigate(`/finder?client=${selectedClient}`)
    else navigate('/finder')
  }

  return (
    <div className="max-w-[1200px] mx-auto px-10 py-8">
      {/* Stats Row */}
      <div className="flex gap-4 mb-8">
        <StatCard label="Total Clients"       value={stats.clients}     trend="+3 this week"  Icon={Users}      iconBg="bg-primary" />
        <StatCard label="Properties Searched" value={stats.searched}    trend={stats.searched > 0 ? '+12 today' : '—'} Icon={Search} iconBg="bg-success" />
        <StatCard label="High Matches (80%+)" value={stats.highMatches} trend={stats.highMatches > 0 ? `${stats.highMatches} total` : '—'} Icon={TrendingUp} iconBg="bg-warning" />
        <StatCard label="Reports Generated"   value={stats.reports}     trend={stats.reports > 0 ? 'This month' : '—'} Icon={FileText} iconBg="bg-pink" />
      </div>

      {/* Quick Search Panel */}
      <div className="card p-6 mb-8">
        <h2 className="text-[20px] font-bold text-ink mb-1">Start a Property Search</h2>
        <p className="text-[13px] text-ink-tertiary mb-5">Select a client to search listings against their buyer brief</p>
        <div className="flex gap-3">
          <div className="flex-1 max-w-xs">
            <select
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="input"
            >
              <option value="">Select a client…</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <button onClick={handleSearch} className="btn-primary h-10 px-6 text-[14px]">
            <Search size={15} />
            Run AI Property Search
          </button>
        </div>
      </div>

      {/* Recent Matches */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-bdr">
          <h2 className="text-[16px] font-semibold text-ink">Recent Matches</h2>
          <button onClick={() => navigate('/finder')} className="text-[13px] text-primary hover:underline font-medium">
            View all
          </button>
        </div>
        {loading ? (
          <div className="px-6 py-8 text-center text-ink-tertiary text-sm">Loading…</div>
        ) : matches.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Search size={24} className="text-bdr-strong mx-auto mb-3" />
            <p className="text-[13px] text-ink-tertiary">No matches yet — run a property search to get started</p>
          </div>
        ) : (
          <div>
            {matches.map((m, i) => {
              const tier = getScoreTier(m.match_score ?? 0)
              return (
                <div key={m.id}
                  onClick={() => navigate(`/clients/${m.client_id}`)}
                  className={`flex items-center gap-4 px-6 py-3.5 hover:bg-divider cursor-pointer transition-colors ${i < matches.length - 1 ? 'border-b border-divider' : ''}`}>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-ink truncate">{m.properties?.address}</p>
                    <p className="text-[13px] text-ink-secondary">{m.clients?.name}</p>
                  </div>
                  <span className="text-[12px] font-bold px-2.5 py-1 rounded-pill" style={{ background: tier.bg, color: tier.color }}>
                    {m.match_score}%
                  </span>
                  <span className="text-[12px] text-ink-tertiary w-16 text-right">{fmt.timeAgo(m.created_at)}</span>
                  <ChevronRight size={14} className="text-ink-tertiary" />
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
