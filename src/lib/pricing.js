// Package-based pricing. An ingredient carries a recipe amount (quantity + unit)
// and a purchase package — the container the store actually sells, e.g.
// { size: 1, unit: 'gallon', price: 3.50 }. Two views of cost:
//
//   • share cost   — the fraction of a package a meal uses (2 cups of a $3.50
//                     gallon ≈ $0.44). Shown on meal/day cards.
//   • whole cost   — what you actually spend: total needed across the plan,
//                     rounded UP to whole packages. Drives the grocery list and
//                     the weekly budget.

import { scaledQuantity, round } from './scaling.js'
import { convert, normalizeUnit } from './units.js'
import { parseQuantity } from './fractions.js'

// Resolve an ingredient's purchase package, or null if it isn't priced yet.
// Falls back to the legacy per-recipe-quantity `price` field for older data.
export function getPackage(ing) {
  const p = ing.package
  if (p) {
    const size = Number(p.size)
    const price = Number(p.price)
    if (Number.isFinite(size) && size > 0 && p.price !== '' && p.price != null && Number.isFinite(price)) {
      return { size, unit: p.unit || 'each', price }
    }
    return null
  }
  if (ing.price !== '' && ing.price != null && Number.isFinite(Number(ing.price))) {
    const q = parseQuantity(ing.quantity)
    return { size: Number.isFinite(q) && q > 0 ? q : 1, unit: ing.unit || 'each', price: Number(ing.price) }
  }
  return null
}

// How many packages (fractional) an amount in `recipeUnit` represents. Uses unit
// conversion; if the units aren't convertible, falls back to comparing the raw
// numbers so there's still a best-effort estimate.
export function packagesExact(amountRecipeUnit, recipeUnit, pkg) {
  const inPkg = convert(amountRecipeUnit, recipeUnit, pkg.unit)
  const amt = inPkg == null ? amountRecipeUnit : inPkg
  return pkg.size > 0 ? amt / pkg.size : 0
}

// The share of the package a single meal's ingredient consumes.
export function ingredientShareCost(ing, meal) {
  const pkg = getPackage(ing)
  if (!pkg) return 0
  const amt = scaledQuantity(ing, meal)
  if (!(amt > 0)) return 0
  return round(packagesExact(amt, ing.unit, pkg) * pkg.price, 2)
}

// Sum of ingredient share costs for a meal.
export function mealTotalCost(meal) {
  if (!meal || !Array.isArray(meal.ingredients)) return 0
  return round(
    meal.ingredients.reduce((sum, ing) => sum + ingredientShareCost(ing, meal), 0),
    2,
  )
}

// Cost to make a recipe once (at its base servings).
export function recipeCost(recipe) {
  return mealTotalCost({
    baseServings: recipe.baseServings,
    servings: recipe.baseServings,
    ingredients: recipe.ingredients || [],
  })
}

// Normalize an ingredient for editing: ensure a `package` object exists, seeding
// it from legacy data when present so nothing is lost on the first edit.
export function editableIngredient(ing) {
  if (ing.package) {
    return {
      ...ing,
      package: {
        size: ing.package.size ?? '',
        unit: ing.package.unit ?? '',
        price: ing.package.price ?? '',
      },
    }
  }
  if (ing.price !== '' && ing.price != null) {
    return { ...ing, package: { size: ing.quantity ?? '', unit: ing.unit ?? '', price: ing.price } }
  }
  return { ...ing, package: { size: '', unit: '', price: '' } }
}

// Normalize an edited ingredient for saving: trim, keep the quantity as a raw
// string (fractions round-trip), and coerce package size/price to numbers.
export function cleanIngredient(ing) {
  const pkg = ing.package || {}
  return {
    id: ing.id,
    name: ing.name.trim(),
    quantity: ing.quantity === '' ? '' : String(ing.quantity).trim(),
    unit: ing.unit || '',
    package: {
      size: pkg.size === '' || pkg.size == null ? '' : Number(pkg.size),
      unit: pkg.unit || '',
      price: pkg.price === '' || pkg.price == null ? '' : Number(pkg.price),
    },
  }
}

// True if an edited ingredient row has any content worth keeping.
export function ingredientHasContent(ing) {
  const pkg = ing.package || {}
  return Boolean(ing.name.trim() || ing.quantity || pkg.size || pkg.price)
}

// Aggregate ingredients across meals into a shopping list, rounding each priced
// ingredient UP to whole packages. Same-name ingredients with the same package
// are combined.
export function groceryList(meals) {
  const groups = new Map()

  for (const meal of meals) {
    for (const ing of meal.ingredients || []) {
      if (!ing.name) continue
      const name = ing.name.trim()
      const scaled = scaledQuantity(ing, meal) // amount in the recipe's unit
      const pkg = getPackage(ing)

      if (pkg) {
        const key = `p|${name.toLowerCase()}|${normalizeUnit(pkg.unit)}|${pkg.size}|${pkg.price}`
        let g = groups.get(key)
        if (!g) {
          g = { key, name, priced: true, pkg, pkgAmount: 0, needAmount: 0, needUnit: ing.unit || '', sources: new Set() }
          groups.set(key, g)
        }
        const inPkg = convert(scaled, ing.unit, pkg.unit)
        g.pkgAmount += inPkg == null ? scaled : inPkg
        const inNeed = convert(scaled, ing.unit, g.needUnit)
        g.needAmount += inNeed == null ? scaled : inNeed
        g.sources.add(meal.name || 'Meal')
      } else {
        const key = `u|${name.toLowerCase()}|${normalizeUnit(ing.unit)}`
        let g = groups.get(key)
        if (!g) {
          g = { key, name, priced: false, needAmount: 0, needUnit: ing.unit || '', sources: new Set() }
          groups.set(key, g)
        }
        g.needAmount += scaled
        g.sources.add(meal.name || 'Meal')
      }
    }
  }

  const items = Array.from(groups.values()).map((g) => {
    if (g.priced) {
      // Round up to whole packages; nudge off float error so 2.0000001 → 2.
      const packages =
        g.pkgAmount > 0 ? Math.max(1, Math.ceil(round(g.pkgAmount / g.pkg.size, 4) - 1e-9)) : 0
      return {
        key: g.key,
        name: g.name,
        priced: true,
        packages,
        packageSize: g.pkg.size,
        packageUnit: g.pkg.unit,
        packagePrice: g.pkg.price,
        cost: round(packages * g.pkg.price, 2),
        needAmount: round(g.needAmount, 3),
        needUnit: g.needUnit,
        sources: Array.from(g.sources),
      }
    }
    return {
      key: g.key,
      name: g.name,
      priced: false,
      cost: 0,
      needAmount: round(g.needAmount, 3),
      needUnit: g.needUnit,
      sources: Array.from(g.sources),
    }
  })

  items.sort((a, b) => a.name.localeCompare(b.name))
  const total = round(items.reduce((sum, i) => sum + i.cost, 0), 2)
  const anyUnpriced = items.some((i) => !i.priced)
  return { items, total, anyUnpriced }
}
