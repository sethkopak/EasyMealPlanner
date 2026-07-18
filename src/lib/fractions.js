// Fraction-friendly quantities. Users can type "1/2", "1 1/2", "3/4", or a plain
// decimal for ingredient amounts; internally everything is a Number. Quantities
// are stored as the raw string the user typed (so "1/2" round-trips), and parsed
// through parseQuantity() wherever the math needs a number.

// Parse a quantity that may be a fraction, mixed number, decimal, or number.
// Returns a Number, or NaN if empty/unparseable.
export function parseQuantity(input) {
  if (input == null) return NaN
  if (typeof input === 'number') return input
  const s = String(input).trim()
  if (s === '') return NaN

  // Mixed number, e.g. "1 1/2"
  const mixed = s.match(/^(-?\d+)\s+(\d+)\/(\d+)$/)
  if (mixed) {
    const whole = parseInt(mixed[1], 10)
    const num = parseInt(mixed[2], 10)
    const den = parseInt(mixed[3], 10)
    if (den === 0) return NaN
    const sign = whole < 0 ? -1 : 1
    return whole + sign * (num / den)
  }

  // Simple fraction, e.g. "3/4"
  const frac = s.match(/^(-?\d+)\/(\d+)$/)
  if (frac) {
    const den = parseInt(frac[2], 10)
    if (den === 0) return NaN
    return parseInt(frac[1], 10) / den
  }

  // Decimal or integer
  const n = Number(s)
  return Number.isFinite(n) ? n : NaN
}

// True if a non-empty quantity string can't be understood.
export function isInvalidQuantity(input) {
  if (input === '' || input == null) return false
  return !Number.isFinite(parseQuantity(input))
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b)
}

// Format a number back into a friendly cooking fraction, e.g. 1.5 -> "1 1/2",
// 0.75 -> "3/4", 2 -> "2". Snaps to common denominators so scaled values like
// 0.4999 read as "1/2"; anything without a clean fraction falls back to a
// trimmed decimal.
export function toFractionString(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return ''
  const sign = n < 0 ? '-' : ''
  const abs = Math.abs(n)
  const whole = Math.floor(abs)
  const frac = abs - whole
  const TOL = 0.012

  if (frac <= TOL) return `${sign}${whole}`
  if (1 - frac <= TOL) return `${sign}${whole + 1}`

  let best = null
  for (const den of [2, 3, 4, 6, 8, 16]) {
    const num = Math.round(frac * den)
    if (num <= 0 || num >= den) continue
    const err = Math.abs(frac - num / den)
    if (best === null || err < best.err) best = { num, den, err }
  }

  if (best === null || best.err > TOL) {
    return `${sign}${Number(abs.toFixed(2))}`
  }

  const g = gcd(best.num, best.den)
  const num = best.num / g
  const den = best.den / g
  const fracStr = `${num}/${den}`
  return whole > 0 ? `${sign}${whole} ${fracStr}` : `${sign}${fracStr}`
}
