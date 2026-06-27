export default function StatCard({ label, value, trend, Icon, iconBg }) {
  return (
    <div className="card p-6 flex-1">
      <div className="flex items-start justify-between mb-4">
        <p className="text-[11px] font-semibold text-ink-tertiary uppercase tracking-widest">{label}</p>
        <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${iconBg}`}>
          <Icon size={16} className="text-white" />
        </div>
      </div>
      <p className="text-[32px] font-bold text-ink leading-none mb-2">{value}</p>
      {trend && (
        <p className={`text-[12px] font-medium ${trend.startsWith('+') ? 'text-success' : 'text-ink-tertiary'}`}>
          {trend}
        </p>
      )}
    </div>
  )
}
