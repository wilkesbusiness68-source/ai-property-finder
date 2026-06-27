import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Plus, ChevronRight, Search } from 'lucide-react'
import Modal from '../components/Modal'
import TagInput from '../components/TagInput'
import EmptyState from '../components/EmptyState'
import { getClients, createClient_ } from '../services/supabase'
import { triggerBriefCreated } from '../services/n8n'
import { fmt, avatarColor } from '../utils/formatters'

const PROPERTY_TYPES = ['House', 'Apartment', 'Townhouse', 'Land', 'Villa', 'Unit']
const INVESTMENT_TYPES = ['Owner Occupier', 'Investor', 'Both']
const STATUS_OPTIONS = ['Active', 'On Hold', 'Settled']

const statusStyle = {
  Active:   'bg-success-light text-success border-success/20',
  'On Hold':'bg-warning-light text-warning border-warning/20',
  Settled:  'bg-surface text-ink-secondary border-bdr-strong',
}

const EMPTY_FORM = {
  name: '', email: '', phone: '',
  budget_min: '', budget_max: '',
  preferred_locations: [], property_type: '', bedrooms_min: '', bathrooms_min: '', car_spaces: '',
  land_size_min: '', investment_type: '', must_haves: [], nice_to_haves: [], excluded_features: [],
  notes: '', status: 'Active',
}

export default function Clients() {
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  const [filtered, setFiltered] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getClients().then((c) => { setClients(c); setFiltered(c) }).catch(console.error).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const q = query.toLowerCase()
    setFiltered(q ? clients.filter(c => c.name.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q)) : clients)
  }, [query, clients])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        budget_min: form.budget_min ? Number(form.budget_min) : null,
        budget_max: form.budget_max ? Number(form.budget_max) : null,
        bedrooms_min: form.bedrooms_min ? Number(form.bedrooms_min) : null,
        bathrooms_min: form.bathrooms_min ? Number(form.bathrooms_min) : null,
        car_spaces: form.car_spaces ? Number(form.car_spaces) : null,
        land_size_min: form.land_size_min ? Number(form.land_size_min) : null,
      }
      const created = await createClient_(payload)
      setClients(prev => [created, ...prev])
      await triggerBriefCreated(created.id)
      setShowAdd(false)
      setForm(EMPTY_FORM)
    } catch (err) { alert('Error saving client: ' + err.message) }
    finally { setSaving(false) }
  }

  return (
    <div className="max-w-[1100px] mx-auto px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[24px] font-bold text-ink">Clients</h1>
          <p className="text-[13px] text-ink-tertiary mt-0.5">{clients.length} client{clients.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus size={15} /> Add Client
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-tertiary" />
        <input value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search clients by name or email…"
          className="input pl-9 max-w-sm" />
      </div>

      {/* List */}
      {loading ? (
        <div className="card divide-y divide-divider">
          {[1,2,3].map(i => (
            <div key={i} className="flex items-center gap-4 px-5 py-4">
              <div className="w-10 h-10 rounded-full bg-surface animate-shimmer" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 w-36 bg-surface rounded animate-shimmer" />
                <div className="h-3 w-48 bg-surface rounded animate-shimmer" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState Icon={Users} title="No clients found"
          subtitle="Add your first client to start searching for properties"
          action={<button onClick={() => setShowAdd(true)} className="btn-primary"><Plus size={14} /> Add Client</button>} />
      ) : (
        <div className="card divide-y divide-divider overflow-hidden">
          {filtered.map((c) => (
            <div key={c.id}
              onClick={() => navigate(`/clients/${c.id}`)}
              className="flex items-center gap-4 px-5 py-4 hover:bg-divider cursor-pointer transition-colors group">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-[13px] font-bold ${avatarColor(c.name)}`}>
                {fmt.initials(c.name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-semibold text-ink truncate">{c.name}</p>
                <p className="text-[13px] text-ink-secondary truncate">{c.email}</p>
              </div>
              <div className="hidden md:flex items-center gap-3">
                {(c.budget_min || c.budget_max) && (
                  <span className="text-[12px] text-ink-secondary bg-divider px-2.5 py-1 rounded-pill">
                    {fmt.budgetRange(c.budget_min, c.budget_max)}
                  </span>
                )}
                {c.preferred_locations?.slice(0, 3).map((loc) => (
                  <span key={loc} className="text-[12px] px-2.5 py-1 bg-primary-light text-primary rounded-pill font-medium">
                    {loc}
                  </span>
                ))}
                {(c.preferred_locations?.length ?? 0) > 3 && (
                  <span className="text-[12px] text-ink-tertiary">+{c.preferred_locations.length - 3} more</span>
                )}
              </div>
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-pill border ${statusStyle[c.status] ?? statusStyle.Active}`}>
                {c.status ?? 'Active'}
              </span>
              <ChevronRight size={16} className="text-ink-tertiary group-hover:text-primary transition-colors flex-shrink-0" />
            </div>
          ))}
        </div>
      )}

      {/* Add Client Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add New Client" maxWidth="max-w-2xl">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Full Name *</label>
              <input required value={form.name} onChange={e => set('name', e.target.value)} className="input" placeholder="Jane Smith" />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input" placeholder="jane@example.com" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input" placeholder="04XX XXX XXX" />
            </div>
            <div>
              <label className="label">Budget Min</label>
              <input type="number" value={form.budget_min} onChange={e => set('budget_min', e.target.value)} className="input" placeholder="500000" />
            </div>
            <div>
              <label className="label">Budget Max</label>
              <input type="number" value={form.budget_max} onChange={e => set('budget_max', e.target.value)} className="input" placeholder="800000" />
            </div>
            <div>
              <label className="label">Property Type</label>
              <select value={form.property_type} onChange={e => set('property_type', e.target.value)} className="input">
                <option value="">Any</option>
                {PROPERTY_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Investment Type</label>
              <select value={form.investment_type} onChange={e => set('investment_type', e.target.value)} className="input">
                <option value="">Select…</option>
                {INVESTMENT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Min Bedrooms</label>
              <input type="number" value={form.bedrooms_min} onChange={e => set('bedrooms_min', e.target.value)} className="input" placeholder="3" />
            </div>
            <div>
              <label className="label">Min Bathrooms</label>
              <input type="number" value={form.bathrooms_min} onChange={e => set('bathrooms_min', e.target.value)} className="input" placeholder="2" />
            </div>
            <div>
              <label className="label">Car Spaces</label>
              <input type="number" value={form.car_spaces} onChange={e => set('car_spaces', e.target.value)} className="input" placeholder="2" />
            </div>
            <div>
              <label className="label">Min Land Size (m²)</label>
              <input type="number" value={form.land_size_min} onChange={e => set('land_size_min', e.target.value)} className="input" placeholder="400" />
            </div>
            <div>
              <label className="label">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} className="input">
                {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <TagInput label="Preferred Locations" value={form.preferred_locations} onChange={v => set('preferred_locations', v)} placeholder="Clifton Beach, Palm Cove…" />
          <TagInput label="Must Haves" value={form.must_haves} onChange={v => set('must_haves', v)} placeholder="Pool, Double garage…" />
          <TagInput label="Nice to Haves" value={form.nice_to_haves} onChange={v => set('nice_to_haves', v)} placeholder="Solar panels, Shed…" />
          <TagInput label="Excluded Features" value={form.excluded_features} onChange={v => set('excluded_features', v)} placeholder="Body corporate, Strata…" />
          <div>
            <label className="label">Notes</label>
            <textarea rows={3} value={form.notes} onChange={e => set('notes', e.target.value)} className="input resize-none" placeholder="Any additional context…" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center h-10 disabled:opacity-60">
              {saving ? 'Saving…' : 'Add Client'}
            </button>
            <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost px-6">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
