import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, ChevronDown, Upload, Loader2 } from 'lucide-react'
import PropertyCard from '../components/PropertyCard'
import SkeletonCard from '../components/SkeletonCard'
import ClientBriefSummary from '../components/ClientBriefSummary'
import EmptyState from '../components/EmptyState'
import { getClients, getClientMatches } from '../services/supabase'
import { runMatchingForClient } from '../services/scoring'
import { transformedProperties } from '../data/mockProperties'

const SORT_OPTIONS = [
  { value: 'score',     label: 'Best Match' },
  { value: 'price_asc', label: 'Price Low–High' },
  { value: 'price_desc',label: 'Price High–Low' },
  { value: 'newest',    label: 'Newest' },
]

const sortMatches = (matches, sort) => {
  const m = [...matches]
  if (sort === 'price_asc')  return m.sort((a, b) => (a.properties?.price ?? 0) - (b.properties?.price ?? 0))
  if (sort === 'price_desc') return m.sort((a, b) => (b.properties?.price ?? 0) - (a.properties?.price ?? 0))
  if (sort === 'newest')     return m.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  return m.sort((a, b) => (b.match_score ?? 0) - (a.match_score ?? 0))
}

export default function PropertyFinder() {
  const [params] = useSearchParams()
  const [clients, setClients] = useState([])
  const [clientId, setClientId] = useState(params.get('client') ?? '')
  const [matches, setMatches] = useState([])
  const [loadingMatches, setLoadingMatches] = useState(false)
  const [searching, setSearching] = useState(false)
  const [progress, setProgress] = useState(null)
  const [sort, setSort] = useState('score')

  useEffect(() => {
    getClients().then(setClients).catch(console.error)
  }, [])

  useEffect(() => {
    if (!clientId) return
    setLoadingMatches(true)
    getClientMatches(clientId).then(setMatches).catch(console.error).finally(() => setLoadingMatches(false))
  }, [clientId])

  const client = clients.find((c) => c.id === clientId) ?? null

  const handleSearch = async () => {
    if (!client) return
    setSearching(true)
    setMatches([])
    try {
      await runMatchingForClient(client, transformedProperties, (p) => setProgress(p))
      const fresh = await getClientMatches(clientId)
      setMatches(fresh)
    } catch (e) { console.error(e) }
    finally { setSearching(false); setProgress(null) }
  }

  const sorted = sortMatches(matches, sort)

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Left Panel */}
      <aside className="w-[360px] flex-shrink-0 border-r border-bdr overflow-y-auto p-5 space-y-4">
        <div className="card p-5">
          <h3 className="text-[14px] font-bold text-ink mb-4">Search Settings</h3>

          {/* Client selector */}
          <div className="mb-4">
            <label className="label">Client</label>
            <div className="relative">
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="input appearance-none pr-8"
              >
                <option value="">Select a client…</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-tertiary pointer-events-none" />
            </div>
          </div>

          {/* Brief summary */}
          {client && (
            <div className="mb-4">
              <label className="label">Buyer Brief</label>
              <ClientBriefSummary client={client} />
            </div>
          )}

          {/* Upload brief */}
          <button className="btn-ghost w-full justify-center mb-3 text-[13px]">
            <Upload size={14} />
            Upload Buyer Brief PDF
          </button>

          {/* Search CTA */}
          <button
            onClick={handleSearch}
            disabled={!clientId || searching}
            className="btn-primary w-full justify-center h-12 text-[14px] disabled:opacity-50"
          >
            {searching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            {searching ? (progress ? `Scoring ${progress.index + 1}/${progress.total}…` : 'Searching…') : 'Search Properties'}
          </button>

          {searching && progress && (
            <div className="mt-3">
              <div className="flex justify-between text-[11px] text-ink-tertiary mb-1">
                <span>Scoring with Claude AI</span>
                <span>{progress.index}/{progress.total}</span>
              </div>
              <div className="h-1 bg-surface rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${(progress.index / progress.total) * 100}%` }} />
              </div>
              {progress.property && (
                <p className="text-[11px] text-ink-tertiary mt-1 truncate">{progress.property.address}</p>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Right Panel */}
      <main className="flex-1 overflow-y-auto px-6 py-5">
        {!clientId ? (
          <EmptyState Icon={Search} title="Select a client to begin"
            subtitle="Choose a client from the left panel to run an AI property search" />
        ) : (
          <>
            {/* Sort bar */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-[13px] text-ink-secondary">
                {loadingMatches ? 'Loading…' : `${matches.length} properties found`}
              </p>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="appearance-none pr-8 pl-3 py-1.5 text-[13px] font-medium border border-bdr-strong rounded-btn
                    bg-white text-ink outline-none focus:border-primary cursor-pointer"
                >
                  {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-tertiary pointer-events-none" />
              </div>
            </div>

            {/* Cards */}
            {loadingMatches || searching ? (
              [1,2,3].map(i => <SkeletonCard key={i} />)
            ) : sorted.length === 0 ? (
              <EmptyState Icon={Search} title="No properties matched yet"
                subtitle="Click Search Properties to run the AI matching engine"
                action={
                  <button onClick={handleSearch} className="btn-primary">
                    <Search size={14} /> Run Search
                  </button>
                } />
            ) : (
              sorted.map((match) => <PropertyCard key={match.id} match={match} />)
            )}
          </>
        )}
      </main>
    </div>
  )
}
