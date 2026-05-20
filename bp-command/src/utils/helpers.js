export function todayStr() {
  return new Date().toISOString().split('T')[0]
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function daysSince(startDate) {
  const now = new Date()
  const start = new Date(startDate)
  const diff = now - start
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

export function fmtDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-IE', { weekday: 'short', month: 'short', day: 'numeric' })
}

export function fmtDateFull(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-IE', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

export function fmtTime(date) {
  return new Date(date).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' })
}

export function getLast7Days() {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }
  return days
}

export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max)
}

export function pct(value, total) {
  if (!total) return 0
  return Math.round((value / total) * 100)
}
