import { useEffect, useState } from 'react'
import { FileText, Download, RefreshCw, Loader2 } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import { getReports } from '../services/supabase'
import { triggerReportGeneration } from '../services/n8n'
import { fmt } from '../utils/formatters'

export default function Reports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [regenerating, setRegenerating] = useState(null)

  useEffect(() => {
    getReports().then(setReports).catch(console.error).finally(() => setLoading(false))
  }, [])

  const handleRegenerate = async (report) => {
    setRegenerating(report.id)
    try { await triggerReportGeneration(report.id) } catch {}
    setTimeout(() => setRegenerating(null), 2000)
  }

  return (
    <div className="max-w-[1100px] mx-auto px-8 py-8">
      <div className="mb-6">
        <h1 className="text-[24px] font-bold text-ink">Reports</h1>
        <p className="text-[13px] text-ink-tertiary mt-0.5">{reports.length} report{reports.length !== 1 ? 's' : ''} generated</p>
      </div>

      {loading ? (
        <div className="card divide-y divide-divider">
          {[1,2,3].map(i => (
            <div key={i} className="flex items-center gap-4 px-6 py-4">
              <div className="w-8 h-8 rounded-lg bg-surface animate-shimmer" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 w-52 bg-surface rounded animate-shimmer" />
                <div className="h-3 w-36 bg-surface rounded animate-shimmer" />
              </div>
              <div className="h-8 w-28 bg-surface rounded-btn animate-shimmer" />
            </div>
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState Icon={FileText} title="No reports generated yet"
          subtitle="Click Generate Report on any property card to create a PDF report" />
      ) : (
        <div className="card divide-y divide-divider overflow-hidden">
          {reports.map((r) => (
            <div key={r.id} className="flex items-center gap-4 px-6 py-4 hover:bg-divider transition-colors">
              <div className="w-9 h-9 rounded-lg bg-primary-light flex items-center justify-center flex-shrink-0">
                <FileText size={16} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-ink truncate">{r.properties?.address}</p>
                <p className="text-[13px] text-ink-secondary">{r.clients?.name} · {fmt.date(r.created_at)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRegenerate(r)}
                  disabled={regenerating === r.id}
                  className="flex items-center gap-1.5 text-[12px] text-ink-secondary hover:text-ink transition-colors font-medium disabled:opacity-50">
                  {regenerating === r.id ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                  Regenerate
                </button>
                {r.pdf_url && (
                  <a href={r.pdf_url} target="_blank" rel="noopener noreferrer" className="btn-primary py-1.5 text-[12px]">
                    <Download size={13} /> Download PDF
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
