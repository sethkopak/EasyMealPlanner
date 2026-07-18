// Derived data: budget resolution, grocery-list rollup, weekly spend.
// Pure functions over app state so they're easy to reason about and test.

import { weekKey, fromISODate, toISODate } from './dates.js'
import { round } from './scaling.js'
import { groceryList } from './pricing.js'

// Re-export so existing imports of `groceryList` from selectors keep working.
export { groceryList }

// --- Budget -----------------------------------------------------------------
// budgets: [{ id, weeklyAmount, effectiveDate }] — the applicable budget for a
// given date is the one with the latest effectiveDate on or before that date.
export function budgetForDate(budgets, isoDate) {
  const applicable = (budgets || [])
    .filter((b) => b.effectiveDate <= isoDate)
    .sort((a, b) => (a.effectiveDate < b.effectiveDate ? 1 : -1))
  return applicable.length ? Number(applicable[0].weeklyAmount) : null
}

export function currentBudget(budgets) {
  return budgetForDate(budgets, toISODate(new Date()))
}

// --- Meals by day/week ------------------------------------------------------
export function mealsOnDate(meals, isoDate) {
  return (meals || []).filter((m) => m.date === isoDate)
}

export function mealsInRange(meals, startISO, endISO) {
  return (meals || []).filter((m) => m.date >= startISO && m.date <= endISO)
}

// --- Weekly spend series ----------------------------------------------------
// Buckets spend by week for the spending-over-time chart. Weekly spend is the
// whole-package grocery total for that week's meals (what you actually buy), not
// the sum of per-meal shares — so the chart reflects real outlay.
export function weeklySpendSeries(meals, budgets) {
  const buckets = new Map()
  for (const meal of meals || []) {
    if (!meal.date) continue
    const key = weekKey(fromISODate(meal.date))
    if (!buckets.has(key)) buckets.set(key, [])
    buckets.get(key).push(meal)
  }
  return Array.from(buckets.entries())
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([key, weekMeals]) => {
      const spend = round(groceryList(weekMeals).total, 2)
      const budget = budgetForDate(budgets, key)
      return { weekKey: key, spend, budget, over: budget != null && spend > budget }
    })
}
