export default function SkeletonCard() {
  return (
    <div className="card flex overflow-hidden mb-4">
      <div className="w-[280px] flex-shrink-0 bg-surface animate-shimmer" style={{ minHeight: 200 }} />
      <div className="flex-1 p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <div className="h-4 w-56 bg-surface rounded animate-shimmer" />
            <div className="h-3 w-40 bg-surface rounded animate-shimmer" />
          </div>
          <div className="w-[72px] h-[72px] rounded-full bg-surface animate-shimmer" />
        </div>
        <div className="flex gap-2">
          {[1,2,3,4].map(i => <div key={i} className="h-6 w-16 bg-surface rounded-pill animate-shimmer" />)}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            {[1,2,3].map(i => <div key={i} className="h-3 bg-surface rounded animate-shimmer" />)}
          </div>
          <div className="h-20 bg-surface rounded animate-shimmer" />
        </div>
        <div className="flex gap-2 pt-2 border-t border-bdr">
          <div className="h-8 w-32 bg-surface rounded-btn animate-shimmer" />
          <div className="h-8 w-32 bg-surface rounded-btn animate-shimmer" />
          <div className="h-8 w-8 bg-surface rounded-btn animate-shimmer" />
          <div className="h-8 w-8 bg-surface rounded-btn animate-shimmer" />
        </div>
      </div>
    </div>
  )
}
