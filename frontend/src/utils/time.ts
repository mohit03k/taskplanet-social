export function timeAgo(createdAt: number) {
  const minutes = Math.max(0, Math.floor((Date.now() - createdAt) / 60000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`
  return new Date(createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
