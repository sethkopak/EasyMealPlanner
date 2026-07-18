// Servings scaling + pricing math.
//
// A meal has a `baseServings` (the serving count the recipe's ingredient
// quantities were written for) and a current `servings` (people to feed).
// Ingredient quantities scale linearly by the ratio. Spices/edge cases are
// intentionally ignored per Phase 0 assumptions.

import { parseQuantity } from './fractions.js'

export function scaleFactor(meal) {
  const base = Number(meal.baseServings) || Number(meal.servings) || 1
  const current = Number(meal.servings) || base
  if (base <= 0) return 1
  return current / base
}

// Quantity for an ingredient at the meal's current servings. The stored quantity
// may be a fraction string ("1/2"), so parse it first.
export function scaledQuantity(ingredient, meal) {
  const parsed = parseQuantity(ingredient.quantity)
  const qty = Number.isFinite(parsed) ? parsed : 0
  return round(qty * scaleFactor(meal), 3)
}

// Cost math (share cost, package rollup) lives in pricing.js, which builds on
// scaledQuantity/scaleFactor here.

export function round(n, places = 2) {
  const f = Math.pow(10, places)
  return Math.round((n + Number.EPSILON) * f) / f
}

export function formatCurrency(n) {
  const v = Number(n) || 0
  return v.toLocaleString(undefined, { style: 'currency', currency: 'USD' })
}

export function formatQuantity(n) {
  const v = Number(n) || 0
  // Trim trailing zeros but keep it readable.
  return Number(v.toFixed(3)).toString()
}
