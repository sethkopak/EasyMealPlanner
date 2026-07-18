// Unit normalization + conversion so a recipe amount ("2 cups") can be measured
// against the package you actually buy ("1 gallon"). Three dimensions: volume,
// weight, and count. Unknown units (e.g. "clove", "can") only convert to
// themselves — the built-in package table is written to keep units compatible.

// Canonical unit -> factor relative to the dimension's base unit.
const VOLUME = {
  tsp: 4.928922,
  tbsp: 14.786765,
  floz: 29.57353,
  cup: 236.5882,
  pint: 473.1765,
  quart: 946.353,
  gallon: 3785.412,
  ml: 1,
  l: 1000,
}
const WEIGHT = {
  g: 1,
  kg: 1000,
  oz: 28.34952,
  lb: 453.5924,
  stick: 113.398, // stick of butter = 1/4 lb
}
const COUNT = {
  each: 1,
  dozen: 12,
}

// Alias -> canonical unit.
const ALIASES = {
  teaspoon: 'tsp', teaspoons: 'tsp', tsp: 'tsp',
  tablespoon: 'tbsp', tablespoons: 'tbsp', tbsp: 'tbsp', tbs: 'tbsp',
  'fl oz': 'floz', floz: 'floz', 'fluid ounce': 'floz', 'fluid ounces': 'floz',
  cup: 'cup', cups: 'cup', c: 'cup',
  pint: 'pint', pints: 'pint', pt: 'pint',
  quart: 'quart', quarts: 'quart', qt: 'quart',
  gallon: 'gallon', gallons: 'gallon', gal: 'gallon',
  ml: 'ml', milliliter: 'ml', millilitre: 'ml', milliliters: 'ml', millilitres: 'ml',
  l: 'l', liter: 'l', litre: 'l', liters: 'l', litres: 'l',
  ounce: 'oz', ounces: 'oz', oz: 'oz',
  pound: 'lb', pounds: 'lb', lb: 'lb', lbs: 'lb',
  gram: 'g', grams: 'g', g: 'g',
  kilogram: 'kg', kilograms: 'kg', kg: 'kg',
  stick: 'stick', sticks: 'stick',
  each: 'each', ea: 'each', ct: 'each', count: 'each', piece: 'each', pieces: 'each', whole: 'each', '': 'each',
  dozen: 'dozen', doz: 'dozen', dz: 'dozen',
}

// Nice display label for a canonical unit.
const LABELS = { floz: 'fl oz', l: 'L', each: '' }

export function normalizeUnit(u) {
  const cleaned = String(u ?? '').trim().toLowerCase().replace(/\.$/, '')
  if (cleaned in ALIASES) return ALIASES[cleaned]
  return cleaned // unknown unit — compares only to itself
}

export function unitLabel(u) {
  const c = normalizeUnit(u)
  return c in LABELS ? LABELS[c] : c
}

function dimensionOf(canonical) {
  if (canonical in VOLUME) return 'volume'
  if (canonical in WEIGHT) return 'weight'
  if (canonical in COUNT) return 'count'
  return 'other'
}

function factorOf(canonical, dim) {
  if (dim === 'volume') return VOLUME[canonical]
  if (dim === 'weight') return WEIGHT[canonical]
  if (dim === 'count') return COUNT[canonical]
  return null
}

// Convert `amount` from one unit to another. Returns a Number, or null if the
// units aren't compatible (different dimensions, or two different unknown units).
export function convert(amount, fromUnit, toUnit) {
  const f = normalizeUnit(fromUnit)
  const t = normalizeUnit(toUnit)
  if (f === t) return amount
  const df = dimensionOf(f)
  const dt = dimensionOf(t)
  if (df === 'other' || dt === 'other' || df !== dt) return null
  return (amount * factorOf(f, df)) / factorOf(t, dt)
}

export function areCompatible(fromUnit, toUnit) {
  return convert(1, fromUnit, toUnit) !== null
}
