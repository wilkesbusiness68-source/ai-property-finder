import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL ?? ''
const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''
const valid = url.startsWith('https://')

export const isConfigured = valid && key.length > 20
export const supabase = createClient(
  valid ? url : 'https://placeholder.supabase.co',
  key.length > 20 ? key : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder'
)

// Table names — prefixed to avoid conflicts with existing ZJ CRM tables
const T = {
  clients:    'buyer_clients',
  properties: 'buyer_properties',
  matches:    'buyer_matches',
  inspections:'buyer_inspections',
}

// ── Clients ──────────────────────────────────────────────
export const getClients = async () => {
  if (!isConfigured) return []
  const { data, error } = await supabase.from(T.clients).select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export const getClient = async (id) => {
  const { data, error } = await supabase.from(T.clients).select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export const createClient_ = async (values) => {
  const { data, error } = await supabase.from(T.clients).insert(values).select().single()
  if (error) throw error
  return data
}

export const updateClient = async (id, values) => {
  const { data, error } = await supabase.from(T.clients).update(values).eq('id', id).select().single()
  if (error) throw error
  return data
}

// ── Properties ───────────────────────────────────────────
export const upsertProperty = async (property) => {
  const { data, error } = await supabase
    .from(T.properties)
    .upsert(property, { onConflict: 'domain_listing_id' })
    .select()
    .single()
  if (error) throw error
  if (!data) throw new Error('Property upsert returned no data')
  return data
}

// ── Matches ──────────────────────────────────────────────
export const getClientMatches = async (clientId) => {
  const { data, error } = await supabase
    .from(T.matches)
    .select(`*, ${T.properties}(*)`)
    .eq('client_id', clientId)
    .order('match_score', { ascending: false })
  if (error) throw error
  // Normalise nested key to 'properties' regardless of table name
  return (data ?? []).map(m => ({ ...m, properties: m[T.properties] ?? m.properties }))
}

export const getAllMatches = async (limit = 20) => {
  const { data, error } = await supabase
    .from(T.matches)
    .select(`*, ${T.properties}(*), ${T.clients}(name)`)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data ?? []).map(m => ({
    ...m,
    properties: m[T.properties] ?? m.properties,
    clients: m[T.clients] ?? m.clients,
  }))
}

export const upsertMatch = async (match) => {
  const { data, error } = await supabase
    .from(T.matches)
    .upsert(match, { onConflict: 'client_id,property_id' })
    .select()
    .single()
  if (error) throw error
  if (!data) throw new Error('Match upsert returned no data')
  return data
}

export const updateMatchStatus = async (id, status) => {
  const { error } = await supabase.from(T.matches).update({ status }).eq('id', id)
  if (error) throw error
}

export const updateMatchPdfUrl = async (id, pdf_url) => {
  const { error } = await supabase.from(T.matches).update({ pdf_url }).eq('id', id)
  if (error) throw error
}

// ── Reports ──────────────────────────────────────────────
export const getReports = async () => {
  const { data, error } = await supabase
    .from(T.matches)
    .select(`*, ${T.properties}(*), ${T.clients}(name)`)
    .not('pdf_url', 'is', null)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map(m => ({
    ...m,
    properties: m[T.properties] ?? m.properties,
    clients: m[T.clients] ?? m.clients,
  }))
}

// ── Stats ─────────────────────────────────────────────────
export const getStats = async () => {
  if (!isConfigured) return { clients: 0, searched: 0, highMatches: 0, reports: 0 }
  const [c, s, h, r] = await Promise.all([
    supabase.from(T.clients).select('id', { count: 'exact', head: true }),
    supabase.from(T.properties).select('id', { count: 'exact', head: true }),
    supabase.from(T.matches).select('id', { count: 'exact', head: true }).gte('match_score', 80),
    supabase.from(T.matches).select('id', { count: 'exact', head: true }).not('pdf_url', 'is', null),
  ])
  return { clients: c.count ?? 0, searched: s.count ?? 0, highMatches: h.count ?? 0, reports: r.count ?? 0 }
}
