import { useState } from 'react'
import { Bed, Bath, Car, Maximize2, Waves, DollarSign, FileText, ClipboardList, Bookmark, ThumbsUp, Home, CheckCircle, AlertTriangle, XCircle, Loader2 } from 'lucide-react'
import MatchScoreRing from './MatchScoreRing'
import { fmt } from '../utils/formatters'
import { updateMatchStatus } from '../services/supabase'
import { triggerReportGeneration } from '../services/n8n'

function AnalysisBullets({ items = [], type }) {
  if (!items.length) return null
  const cfg = {
    strength:    { Icon: CheckCircle,   color: 'text-success',  bg: 'bg-success-light',  border: 'border-success/20'  },
    consideration:{ Icon: AlertTriangle, color: 'text-warning',  bg: 'bg-warning-light',  border: 'border-warning/20'  },
    red_flag:    { Icon: XCircle,       color: 'text-critical', bg: 'bg-critical-light', border: 'border-critical/20' },
  }[type]
  return (
    <div className={`${cfg.bg} border ${cfg.border} rounded-inner p-2 mb-1.5`}>
      {items.slice(0, 2).map((item, i) => (
        <div key={i} className="flex items-start gap-1.5 mb-0.5 last:mb-0">
          <cfg.Icon size={12} className={`${cfg.color} flex-shrink-0 mt-0.5`} />
          <span className="text-[12px] text-[#374151] leading-[1.5]">{item}</span>
        </div>
      ))}
    </div>
  )
}

export default function PropertyCard({ match, onStatusChange }) {
  const p = match.properties ?? {}
  const [status, setStatus] = useState(match.status ?? 'New')
  const [reporting, setReporting] = useState(false)
  const saved = status === 'Saved'
  const recommended = status === 'Recommended'

  const handleStatus = async (newStatus) => {
    const next = status === newStatus ? 'New' : newStatus
    setStatus(next)
    try { await updateMatchStatus(match.id, next) } catch {}
    onStatusChange?.(match.id, next)
  }

  const handleReport = async () => {
    setReporting(true)
    try {
      await triggerReportGeneration(match.id, {
        property_address: p.address,
        client_id: match.client_id,
      })
    } catch {}
    setTimeout(() => setReporting(false), 2000)
  }

  const inspectionUrl = import.meta.env.VITE_INSPECTION_FORM_URL
  const isRealestate = p.listing_url?.includes('realestate')
  const hasPool = p.features?.some(f => f.toLowerCase().includes('pool'))

  return (
    <div className="card flex overflow-hidden mb-4 group transition-all duration-200 hover:shadow-hover hover:-translate-y-px">
      {/* Image */}
      <div className="w-[280px] flex-shrink-0 relative overflow-hidden bg-surface">
        {p.images?.[0] ? (
          <img src={p.images[0]} alt={p.address} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Home size={32} className="text-bdr-strong" />
          </div>
        )}
        {p.property_type && (
          <span className="absolute top-3 left-3 px-2.5 py-1 text-[11px] font-semibold text-ink bg-white/90
            backdrop-blur-sm rounded-pill shadow-sm">
            {p.property_type}
          </span>
        )}
        {p.days_on_market != null && (
          <span className="absolute top-3 right-3 px-2.5 py-1 text-[11px] font-semibold text-ink bg-white/90
            backdrop-blur-sm rounded-pill shadow-sm">
            {p.days_on_market}d listed
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-5 min-w-0">
        {/* Row 1: Address + Score */}
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="min-w-0">
            <h3 className="text-[16px] font-bold text-ink leading-tight mb-0.5 truncate">{p.address}</h3>
            <p className="text-[13px] text-ink-secondary mb-1">{p.suburb}, {p.state} {p.postcode}</p>
            {p.listing_url && (
              <a href={p.listing_url} target="_blank" rel="noopener noreferrer"
                className="text-[12px] text-primary hover:underline font-medium">
                View on {isRealestate ? 'realestate.com.au' : 'Domain'} ↗
              </a>
            )}
          </div>
          <div className="flex-shrink-0">
            <MatchScoreRing score={match.match_score ?? 0} size={72} />
          </div>
        </div>

        {/* Row 2: Stats */}
        <div className="flex flex-wrap gap-2 mb-3">
          {p.bedrooms != null && <span className="stat-pill"><Bed size={13} className="text-ink-tertiary" />{p.bedrooms} bed</span>}
          {p.bathrooms != null && <span className="stat-pill"><Bath size={13} className="text-ink-tertiary" />{p.bathrooms} bath</span>}
          {p.car_spaces != null && <span className="stat-pill"><Car size={13} className="text-ink-tertiary" />{p.car_spaces} car</span>}
          {p.land_size > 0 && <span className="stat-pill"><Maximize2 size={13} className="text-ink-tertiary" />{fmt.number(p.land_size)}m²</span>}
          {hasPool && <span className="stat-pill"><Waves size={13} className="text-ink-tertiary" />Pool</span>}
          {p.price > 0 && <span className="stat-pill"><DollarSign size={13} className="text-ink-tertiary" />{fmt.currency(p.price)}</span>}
        </div>

        {/* Row 3: Analysis */}
        <div className="grid grid-cols-[1fr_200px] gap-4 mb-0">
          <div>
            <p className="text-[10px] font-semibold text-ink-tertiary uppercase tracking-widest mb-2">Match Analysis</p>
            <AnalysisBullets items={match.strengths}      type="strength" />
            <AnalysisBullets items={match.considerations} type="consideration" />
            {match.red_flags?.length > 0 && <AnalysisBullets items={match.red_flags} type="red_flag" />}
          </div>
          <div>
            <p className="text-[10px] font-semibold text-ink-tertiary uppercase tracking-widest mb-2">AI Commentary</p>
            <div className="bg-divider border-l-[3px] border-bdr-strong rounded-inner p-3">
              <p className="text-[12px] text-[#374151] leading-relaxed italic">{match.ai_commentary}</p>
            </div>
          </div>
        </div>

        {/* Row 4: Actions */}
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-bdr">
          <button onClick={handleReport} disabled={reporting}
            className="btn-primary text-[13px] disabled:opacity-70">
            {reporting ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
            {reporting ? 'Generating…' : 'Generate Report'}
          </button>
          <button
            onClick={() => inspectionUrl ? window.open(inspectionUrl, '_blank') : null}
            className="btn-pink text-[13px]">
            <ClipboardList size={14} />
            Book Inspection
          </button>
          <button onClick={() => handleStatus('Saved')}
            className={`p-2 rounded-btn border transition-all duration-200 ${saved ? 'bg-primary-light border-primary/30 text-primary' : 'bg-white border-bdr-strong text-ink-secondary hover:bg-surface'}`}
            title="Save">
            <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
          </button>
          <button onClick={() => handleStatus('Recommended')}
            className={`p-2 rounded-btn border transition-all duration-200 ${recommended ? 'bg-primary-light border-primary/30 text-primary' : 'bg-white border-bdr-strong text-ink-secondary hover:bg-surface'}`}
            title="Recommend">
            <ThumbsUp size={15} fill={recommended ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </div>
  )
}
