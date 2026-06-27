export const fmt = {
  currency: (n) =>
    n == null ? '—' : new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }).format(n),
  number: (n) => (n == null ? '—' : new Intl.NumberFormat('en-AU').format(n)),
  date: (d) => (d ? new Date(d).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'),
  timeAgo: (d) => {
    if (!d) return ''
    const secs = Math.floor((Date.now() - new Date(d)) / 1000)
    if (secs < 60) return 'just now'
    if (secs < 3600) return `${Math.floor(secs / 60)}m ago`
    if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`
    return `${Math.floor(secs / 86400)}d ago`
  },
  initials: (name = '') =>
    name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join(''),
  budgetRange: (min, max) => {
    if (!min && !max) return 'No budget set'
    if (!min) return `Up to ${fmt.currency(max)}`
    if (!max) return `From ${fmt.currency(min)}`
    return `${fmt.currency(min)} – ${fmt.currency(max)}`
  },
}

export const avatarColor = (name = '') => {
  const colors = [
    'bg-blue-100 text-blue-700', 'bg-purple-100 text-purple-700',
    'bg-green-100 text-green-700', 'bg-orange-100 text-orange-700',
    'bg-pink-100 text-pink-700',  'bg-indigo-100 text-indigo-700',
    'bg-teal-100 text-teal-700',  'bg-red-100 text-red-700',
  ]
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return colors[hash % colors.length]
}
