import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, Search, Upload, CheckCircle, Diamond, XCircle } from 'lucide-react'
import PropertyCard from '../components/PropertyCard'
import SkeletonCard from '../components/SkeletonCard'
import EmptyState from '../components/EmptyState'
import { getClient, getClientMatches } from '../services/supabase'
import { runMatchingForClient } from '../services/scoring'
import { transformedProperties } from '../data/mockProperties'
import { fmt, avatarColor } from '../utils/formatters'

const TABS = ['All Properties', 'High Matches', 'Saved', 'Recommended']

const statusStyle = {
  Active:   'bg-success-light text-success border border-success/20',
  'On Hold':'bg-warning-light text-warning border border-warning/20',
  Settled:  'bg-surface text-ink-secondary border border-bdr-strong',
}

export default function ClientDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [client, setClient] = useState(null)
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [tab, setTab] = useState('All Properties')

  useEffect(() => {
    Promise.all([getClient(id), getClientMatches(id)])
      .then(([c, m]) => { setClient(c); setMatches(m) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  const handleSearch = async () => {
    setSearching(true)
    try {
      await runMatchingForClient(client, transformedProperties)
      const fresh = await getClientMatches(id)
      setMatches(fresh)
    } catch (e) { console.error(e) }
    finally { setSearching(false) }
  }

  const filtered = matches.filter(m => {
    if (tab === 'High Matches')  return (m.match_score ?? 0) >= 80
    if (tab === 'Saved')         return m.status === 'Saved'
    if (tab === 'Recommended')   return m.status === 'Recommended'
    return true
  }).sort((a, b) => (b.match_score ?? 0) - (a.match_score ?? 0))

  if (loading) return <div className="p-8 text-ink-tertiary text-sm">Loading…</div>
  if (!client) return <div className="p-8 text-ink-tertiary text-sm">Client not found.</div>

  return (
    <div className="max-w-[1300px] mx-auto px-8 py-6">
      {/* Back */}
      <button onClick={() => navigate('/clients')}
        className="flex items-center gap-1.5 text-[13px] text-ink-secondary hover:text-ink mb-5 transition-colors font-medium">
        <ChevronLeft size={16} /> Back to Clients
      </button>

      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-[15px] font-bold ${avatarColor(client.name)}`}>
          {fmt.initials(client.name)}
        </div>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[24px] font-bold text-ink">{client.name}</h1>
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-pill ${statusStyle[client.status] ?? statusStyle.Active}`}>
              {client.status ?? 'Active'}
            </span>
          </div>
          <p className="text-[13px] text-ink-secondary">{client.email} {client.phone ? `· ${client.phone}` : ''}</p>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Left: Buyer Brief */}
        <aside className="w-[360px] flex-shrink-0 space-y-4">
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-bdr">
              <h3 className="text-[14px] font-bold text-ink">Buyer Brief</h3>
            </div>
            <div className="p-5 space-y-4">
              {/* Must Haves */}
              <div className="border-l-[3px] border-success pl-3">
                <p className="text-[11px] font-bold text-success uppercase tracking-wider mb-2">Must Have</p>
                <ul className="space-y-1.5 text-[13px] text-ink">
                  {client.budget_min || client.budget_max ? (
                    <li className="flex items-start gap-2"><CheckCircle size={12} className="text-success mt-0.5 flex-shrink-0" /><span>Budget: {fmt.budgetRange(client.budget_min, client.budget_max)}</span></li>
                  ) : null}
                  {client.bedrooms_min ? <li className="flex items-start gap-2"><CheckCircle size={12} className="text-success mt-0.5 flex-shrink-0" /><span>{client.bedrooms_min}+ bedrooms</span></li> : null}
                  {client.bathrooms_min ? <li className="flex items-start gap-2"><CheckCircle size={12} className="text-success mt-0.5 flex-shrink-0" /><span>{client.bathrooms_min}+ bathrooms</span></li> : null}
                  {client.property_type ? <li className="flex items-start gap-2"><CheckCircle size={12} className="text-success mt-0.5 flex-shrink-0" /><span>{client.property_type}</span></li> : null}
                  {client.must_haves?.map(f => <li key={f} className="flex items-start gap-2"><CheckCircle size={12} className="text-success mt-0.5 flex-shrink-0" /><span>{f}</span></li>)}
                </ul>
              </div>
              {/* Nice to Haves */}
              {client.nice_to_haves?.length > 0 && (
                <div className="border-l-[3px] border-warning pl-3">
                  <p className="text-[11px] font-bold text-warning uppercase tracking-wider mb-2">Preferred</p>
                  <ul className="space-y-1.5 text-[13px] text-ink">
                    {client.nice_to_haves.map(f => <li key={f} className="flex items-start gap-2"><Diamond size={11} className="text-warning mt-0.5 flex-shrink-0" /><span>{f}</span></li>)}
                  </ul>
                </div>
              )}
              {/* Excluded */}
              {client.excluded_features?.length > 0 && (
                <div className="border-l-[3px] border-critical pl-3">
                  <p className="text-[11px] font-bold text-critical uppercase tracking-wider mb-2">Excluded</p>
                  <ul className="space-y-1.5 text-[13px] text-ink">
                    {client.excluded_features.map(f => <li key={f} className="flex items-start gap-2"><XCircle size={11} className="text-critical mt-0.5 flex-shrink-0" /><span>{f}</span></li>)}
                  </ul>
                </div>
              )}
              {/* Locations */}
              {client.preferred_locations?.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-ink-tertiary uppercase tracking-wider mb-2">Preferred Locations</p>
                  <div className="flex flex-wrap gap-1.5">
                    {client.preferred_locations.map(l => <span key={l} className="px-2.5 py-1 bg-primary-light text-primary text-[12px] font-medium rounded-pill">{l}</span>)}
                  </div>
                </div>
              )}
              {client.notes && (
                <div>
                  <p className="text-[11px] font-semibold text-ink-tertiary uppercase tracking-wider mb-1.5">Notes</p>
                  <p className="text-[13px] text-ink-secondary leading-relaxed">{client.notes}</p>
                </div>
              )}
            </div>
          </div>

          <button onClick={handleSearch} disabled={searching}
            className="btn-primary w-full justify-center h-11 disabled:opacity-60">
            <Search size={15} />
            {searching ? 'Searching…' : 'Run New Search'}
          </button>
          <button className="btn-ghost w-full justify-center">
            <Upload size={14} /> Upload New Brief PDF
          </button>
        </aside>

        {/* Right: Properties */}
        <div className="flex-1 min-w-0">
          {/* Tabs */}
          <div className="flex gap-0 border-b border-bdr mb-5">
            {TABS.map((t) => {
              const count = t === 'All Properties' ? matches.length
                : t === 'High Matches' ? matches.filter(m => (m.match_score ?? 0) >= 80).length
                : t === 'Saved' ? matches.filter(m => m.status === 'Saved').length
                : matches.filter(m => m.status === 'Recommended').length
              return (
                <button key={t} onClick={() => setTab(t)}
                  className={`px-4 py-2.5 text-[13px] font-medium transition-all border-b-2 -mb-px ${
                    tab === t ? 'text-primary border-primary' : 'text-ink-secondary border-transparent hover:text-ink'
                  }`}>
                  {t}
                  <span className={`ml-1.5 text-[11px] px-1.5 py-0.5 rounded-full ${tab === t ? 'bg-primary-light text-primary' : 'bg-surface text-ink-tertiary'}`}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Cards */}
          {searching ? [1,2,3].map(i => <SkeletonCard key={i} />) :
            filtered.length === 0 ? (
              <EmptyState Icon={Search} title="No properties in this tab"
                subtitle={tab === 'All Properties' ? 'Run a search to find matching properties' : `No properties marked as ${tab.toLowerCase()} yet`}
                action={tab === 'All Properties' ? <button onClick={handleSearch} className="btn-primary"><Search size={14} /> Run Search</button> : null} />
            ) : (
              filtered.map(m => <PropertyCard key={m.id} match={m} />)
            )}
        </div>
      </div>
    </div>
  )
}
