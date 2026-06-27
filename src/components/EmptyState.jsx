export default function EmptyState({ Icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center mb-4 border border-bdr">
        <Icon size={28} className="text-ink-tertiary/50" />
      </div>
      <p className="text-[15px] font-semibold text-ink-secondary mb-1">{title}</p>
      {subtitle && <p className="text-[13px] text-ink-tertiary max-w-xs">{subtitle}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
