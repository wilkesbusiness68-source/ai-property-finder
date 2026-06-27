import { Bed, Bath, Car, MapPin, DollarSign } from 'lucide-react'
import { fmt } from '../utils/formatters'

export default function ClientBriefSummary({ client }) {
  if (!client) return null
  return (
    <div className="bg-divider rounded-inner p-3 space-y-2.5 text-[12px]">
      {(client.budget_min || client.budget_max) && (
        <div className="flex items-center gap-2 text-ink-secondary">
          <DollarSign size={13} className="text-ink-tertiary flex-shrink-0" />
          <span className="font-medium">{fmt.budgetRange(client.budget_min, client.budget_max)}</span>
        </div>
      )}
      {client.preferred_locations?.length > 0 && (
        <div className="flex items-start gap-2 text-ink-secondary">
          <MapPin size={13} className="text-ink-tertiary flex-shrink-0 mt-0.5" />
          <span>{client.preferred_locations.join(', ')}</span>
        </div>
      )}
      <div className="flex items-center gap-3 text-ink-secondary">
        {client.bedrooms_min != null && <span className="flex items-center gap-1"><Bed size={12} />{client.bedrooms_min}+ bed</span>}
        {client.bathrooms_min != null && <span className="flex items-center gap-1"><Bath size={12} />{client.bathrooms_min}+ bath</span>}
        {client.car_spaces != null && <span className="flex items-center gap-1"><Car size={12} />{client.car_spaces}+ car</span>}
      </div>
      {client.property_type && (
        <span className="inline-block px-2 py-0.5 bg-primary-light text-primary text-[11px] font-semibold rounded-pill">
          {client.property_type}
        </span>
      )}
    </div>
  )
}
