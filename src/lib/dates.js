// Date helpers. Dates are stored as ISO "YYYY-MM-DD" strings (local, no timezone
// surprises) so they can be used directly as object keys and compared as strings.

export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function todayISO() {
  return toISODate(new Date())
}

export function addDays(date, n) {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

export function addMonths(date, n) {
  const d = new Date(date)
  d.setMonth(d.getMonth() + n)
  return d
}

export function isSameDay(a, b) {
  return toISODate(a) === toISODate(b)
}

export function isSameMonth(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

// Week starts on Sunday.
export function startOfWeek(date) {
  const d = new Date(date)
  d.setDate(d.getDate() - d.getDay())
  d.setHours(0, 0, 0, 0)
  return d
}

export function endOfWeek(date) {
  return addDays(startOfWeek(date), 6)
}

export function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

// Returns the 6-week (42 day) grid covering a month, starting on the Sunday
// on or before the 1st, so the calendar always renders a full rectangle.
export function monthGridDays(date) {
  const first = startOfMonth(date)
  const gridStart = startOfWeek(first)
  return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
}

export function weekDays(date) {
  const start = startOfWeek(date)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

// A stable string key identifying the week (its Sunday), used for budget/spend
// bucketing and chart x-axis.
export function weekKey(date) {
  return toISODate(startOfWeek(date))
}

export function formatWeekLabel(date) {
  const start = startOfWeek(date)
  const end = endOfWeek(date)
  const sameMonth = start.getMonth() === end.getMonth()
  const startStr = start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  const endStr = end.toLocaleDateString(undefined, {
    month: sameMonth ? undefined : 'short',
    day: 'numeric',
  })
  return `${startStr} – ${endStr}`
}

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Other']
