const BASE = import.meta.env.VITE_N8N_BASE_URL

const post = async (path, body) => {
  if (!BASE) return null
  try {
    const r = await fetch(`${BASE}/webhook/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    return r.ok ? r.json().catch(() => null) : null
  } catch { return null }
}

export const triggerBriefCreated      = (clientId)          => post('extract-buyer-brief',    { client_id: clientId })
export const triggerPropertyScore     = (clientId, propId)  => post('property-match-score',   { client_id: clientId, property_id: propId })
export const triggerInspectionComplete= (inspectionId)      => post('generate-property-report',{ inspection_id: inspectionId })
export const triggerReportGeneration  = (matchId, extras={})=> post('generate-property-report',{ match_id: matchId, ...extras })
