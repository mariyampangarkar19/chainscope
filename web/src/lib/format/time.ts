export function formatDateTime(unixSeconds: number | null): string {
  if (unixSeconds == null) return 'Time not recorded'
  return new Date(unixSeconds * 1000).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'medium',
  })
}

export function timeAgo(unixSeconds: number | null, now = Date.now()): string {
  if (unixSeconds == null) return ''
  const seconds = Math.round(now / 1000 - unixSeconds)
  if (seconds < 60) return 'just now'
  const units: [number, string][] = [
    [60 * 60 * 24 * 365, 'year'],
    [60 * 60 * 24 * 30, 'month'],
    [60 * 60 * 24, 'day'],
    [60 * 60, 'hour'],
    [60, 'minute'],
  ]
  for (const [size, name] of units) {
    if (seconds >= size) {
      const n = Math.floor(seconds / size)
      return `${n} ${name}${n === 1 ? '' : 's'} ago`
    }
  }
  return 'just now'
}
