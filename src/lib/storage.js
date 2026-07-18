// Client-side persistence. Everything lives in a single JSON blob in
// localStorage — no server, no SQL (Phase 0). The shape matches the Phase 0
// data model in the spec.

import { migrateIngredient } from './migrate-ingredient.js'

const STORAGE_KEY = 'meal-planner:v1'

function migrateIngredients(items) {
  return (Array.isArray(items) ? items : []).map((item) => ({
    ...item,
    ingredients: (item.ingredients || []).map(migrateIngredient),
  }))
}

export const DEFAULT_STATE = {
  version: 1,
  meals: [],
  // reusable recipes: { id, name, baseServings, ingredients, recipe, image }
  recipes: [],
  // budget history — newest effectiveDate wins for a given week
  budgets: [],
  settings: {},
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(DEFAULT_STATE)
    const parsed = JSON.parse(raw)
    return migrate(parsed)
  } catch (err) {
    console.error('Failed to load state, starting fresh:', err)
    return structuredClone(DEFAULT_STATE)
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (err) {
    console.error('Failed to save state:', err)
  }
}

// Merge persisted state onto defaults so newly-added fields never come back
// undefined for existing users.
function migrate(parsed) {
  return {
    ...structuredClone(DEFAULT_STATE),
    ...parsed,
    settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
    meals: migrateIngredients(parsed.meals),
    recipes: migrateIngredients(parsed.recipes),
    budgets: Array.isArray(parsed.budgets) ? parsed.budgets : [],
  }
}

export function exportState(state) {
  return JSON.stringify(state, null, 2)
}

export function importState(json) {
  const parsed = JSON.parse(json)
  return migrate(parsed)
}

// Simple id generator (crypto.randomUUID is available in modern browsers).
export function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}
