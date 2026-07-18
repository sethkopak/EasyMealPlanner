import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { newId } from '../lib/storage.js'
import { fromISODate, MEAL_SLOTS } from '../lib/dates.js'
import { scaleFactor, formatCurrency, formatQuantity } from '../lib/scaling.js'
import {
  mealTotalCost,
  editableIngredient,
  cleanIngredient,
  ingredientHasContent,
} from '../lib/pricing.js'
import IngredientRows from './IngredientRows.jsx'

function emptyIngredient() {
  return { id: newId(), name: '', quantity: '', unit: '', package: { size: '', unit: '', price: '' } }
}

// Copy a saved recipe's contents into a fresh set of meal fields, giving each
// ingredient a new id so it's independent of the source recipe.
function ingredientsFromRecipe(recipe) {
  return (recipe.ingredients || []).map((ing) => ({ ...editableIngredient(ing), id: newId() }))
}

export default function MealModal({ date, meal: existing, onClose }) {
  const { state, addMeal, updateMeal, deleteMeal } = useApp()
  const isEdit = Boolean(existing)
  const recipes = state.recipes || []

  const [meal, setMeal] = useState(() => {
    if (existing) {
      return { ...existing, ingredients: (existing.ingredients || []).map(editableIngredient) }
    }
    return {
      id: newId(),
      date,
      name: '',
      slot: 'Dinner',
      baseServings: 4,
      servings: 4,
      recipe: '',
      ingredients: [emptyIngredient()],
    }
  })

  const set = (patch) => setMeal((m) => ({ ...m, ...patch }))

  const setIngredient = (id, patch) =>
    setMeal((m) => ({
      ...m,
      ingredients: m.ingredients.map((ing) => (ing.id === id ? { ...ing, ...patch } : ing)),
    }))

  const addIngredient = () =>
    setMeal((m) => ({ ...m, ingredients: [...m.ingredients, emptyIngredient()] }))

  const removeIngredient = (id) =>
    setMeal((m) => ({ ...m, ingredients: m.ingredients.filter((ing) => ing.id !== id) }))

  const loadRecipe = (recipeId) => {
    const recipe = recipes.find((r) => r.id === recipeId)
    if (!recipe) return
    const base = Number(recipe.baseServings) || 1
    setMeal((m) => ({
      ...m,
      name: recipe.name || m.name,
      recipe: recipe.recipe || '',
      baseServings: base,
      servings: base,
      ingredients: ingredientsFromRecipe(recipe),
      fromRecipeId: recipe.id,
    }))
  }

  const save = () => {
    const cleaned = {
      ...meal,
      name: meal.name.trim() || 'Untitled meal',
      baseServings: Number(meal.baseServings) || 1,
      servings: Number(meal.servings) || 1,
      ingredients: meal.ingredients.filter(ingredientHasContent).map(cleanIngredient),
    }
    if (isEdit) updateMeal(cleaned)
    else addMeal(cleaned)
    onClose()
  }

  const factor = scaleFactor(meal)
  const scaled = factor !== 1
  const total = mealTotalCost(meal)

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:p-8"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="card w-full max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{isEdit ? 'Edit meal' : 'Add meal'}</h2>
            <p className="text-sm text-gray-500">
              {fromISODate(meal.date).toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
          <button className="btn-ghost text-xl" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-4">
          {/* Start from a saved recipe (reuse) */}
          {recipes.length > 0 && (
            <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
              <label className="label">Start from a saved recipe</label>
              <select
                className="input"
                value=""
                onChange={(e) => {
                  if (e.target.value) loadRecipe(e.target.value)
                  e.target.value = ''
                }}
              >
                <option value="">Choose a recipe to fill this meal…</option>
                {recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name || 'Untitled recipe'}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-gray-400">
                Fills the name, ingredients, and instructions below — you can still tweak them for
                this day.
              </p>
            </div>
          )}

          {/* Name + slot */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label">Meal name</label>
              <input
                className="input"
                value={meal.name}
                onChange={(e) => set({ name: e.target.value })}
                placeholder="e.g. Spaghetti Bolognese"
                autoFocus
              />
            </div>
            <div>
              <label className="label">Slot</label>
              <select className="input" value={meal.slot} onChange={(e) => set({ slot: e.target.value })}>
                {MEAL_SLOTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Servings */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Recipe makes (base servings)</label>
              <input
                type="number"
                min="1"
                className="input"
                value={meal.baseServings}
                onChange={(e) => set({ baseServings: e.target.value })}
              />
            </div>
            <div>
              <label className="label">People to feed</label>
              <input
                type="number"
                min="1"
                className="input"
                value={meal.servings}
                onChange={(e) => set({ servings: e.target.value })}
              />
            </div>
          </div>
          {scaled && (
            <p className="rounded-md bg-brand-50 px-3 py-2 text-xs text-brand-700">
              Scaling ingredients ×{formatQuantity(factor)} (feeding {meal.servings || 1} from a{' '}
              {meal.baseServings || 1}-serving recipe). Quantities &amp; prices below show the scaled amounts.
            </p>
          )}

          {/* Ingredients */}
          <IngredientRows
            ingredients={meal.ingredients}
            setIngredient={setIngredient}
            addIngredient={addIngredient}
            removeIngredient={removeIngredient}
            scaledMeal={meal}
            hint={`Enter quantities for the base ${meal.baseServings || 1}-serving recipe`}
          />

          {/* Recipe */}
          <div>
            <label className="label">Recipe / instructions</label>
            <textarea
              className="input min-h-[100px] resize-y"
              value={meal.recipe}
              onChange={(e) => set({ recipe: e.target.value })}
              placeholder="Freeform steps…"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-200 px-5 py-3">
          <div className="text-sm">
            <span className="text-gray-500">Estimated total: </span>
            <span className="font-semibold text-gray-900">{formatCurrency(total)}</span>
          </div>
          <div className="flex gap-2">
            {isEdit && (
              <button
                className="btn text-red-600 hover:bg-red-50"
                onClick={() => {
                  deleteMeal(meal.id)
                  onClose()
                }}
              >
                Delete
              </button>
            )}
            <button className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button className="btn-primary" onClick={save}>
              {isEdit ? 'Save changes' : 'Add meal'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
