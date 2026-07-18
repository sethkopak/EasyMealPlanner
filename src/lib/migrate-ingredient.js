// One-time upgrade of ingredients to the package pricing model. Older data (and
// data whose package merely defaulted to the recipe's unit, e.g. "buy 1 cup" of
// milk) is bumped to the standard grocery package (e.g. 1 gallon). The stored
// price is converted so the implied unit price stays the same. Idempotent: once
// an ingredient's package unit differs from its recipe unit, it's left alone.

import { suggestPackage } from './groceries.js'
import { convert, normalizeUnit } from './units.js'
import { parseQuantity } from './fractions.js'
import { round } from './scaling.js'

export function migrateIngredient(ing) {
  if (!ing || typeof ing !== 'object') return ing

  // Resolve the current package, promoting any legacy top-level `price`.
  let pkg = ing.package
  if (!pkg) {
    if (ing.price !== '' && ing.price != null && Number.isFinite(Number(ing.price))) {
      pkg = { size: ing.quantity ?? '', unit: ing.unit || '', price: Number(ing.price) }
    } else {
      pkg = { size: '', unit: '', price: '' }
    }
  }

  const suggestion = suggestPackage(ing.name)
  const pkgUnit = normalizeUnit(pkg.unit)
  const recUnit = normalizeUnit(ing.unit)
  // "Defaulted" = no package unit yet, or it just mirrors the recipe unit.
  const defaulted = !pkg.unit || pkgUnit === recUnit
  const shouldUpgrade = suggestion && defaulted && normalizeUnit(suggestion.unit) !== pkgUnit

  let nextPkg
  if (shouldUpgrade) {
    let price = ''
    const curSize = parseQuantity(pkg.size)
    if (pkg.price !== '' && pkg.price != null && Number.isFinite(Number(pkg.price)) && curSize > 0) {
      // Current package size expressed in the new (suggested) unit.
      const sizeInNew = convert(curSize, pkg.unit, suggestion.unit)
      if (sizeInNew != null && sizeInNew > 0) {
        price = round((Number(pkg.price) / sizeInNew) * suggestion.size, 2)
      }
    }
    nextPkg = { size: suggestion.size, unit: suggestion.unit, price }
  } else {
    nextPkg = { size: pkg.size ?? '', unit: pkg.unit ?? '', price: pkg.price ?? '' }
  }

  const out = { ...ing, package: nextPkg }
  delete out.price // drop the legacy field
  return out
}
