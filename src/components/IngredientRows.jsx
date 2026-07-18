import { scaleFactor, scaledQuantity, formatCurrency } from '../lib/scaling.js'
import { toFractionString, isInvalidQuantity } from '../lib/fractions.js'
import { ingredientShareCost } from '../lib/pricing.js'
import { suggestPackage } from '../lib/groceries.js'
import { unitLabel } from '../lib/units.js'

// Shared ingredient editor used by both the meal editor and the recipe editor.
// Each ingredient has a recipe amount (quantity + unit) and a purchase package
// (the container you actually buy — size + unit + price). The app suggests a
// standard package size from the ingredient name. Pass `scaledMeal` to price the
// share at a meal's servings; omit it and rows price at base servings.
export default function IngredientRows({
  ingredients,
  setIngredient,
  addIngredient,
  removeIngredient,
  scaledMeal,
  hint,
}) {
  const factor = scaledMeal ? scaleFactor(scaledMeal) : 1
  const scaled = factor !== 1
  const costMeal = scaledMeal || { baseServings: 1, servings: 1 }

  const setPackage = (ing, patch) =>
    setIngredient(ing.id, { package: { ...(ing.package || {}), ...patch } })

  // Update the name and, if the package hasn't been set yet, auto-fill a
  // suggested standard size for known ingredients.
  const onNameChange = (ing, name) => {
    const pkg = ing.package || {}
    const patch = { name }
    if (!pkg.size && !pkg.unit) {
      const s = suggestPackage(name)
      if (s) patch.package = { ...pkg, size: s.size, unit: s.unit }
    }
    setIngredient(ing.id, patch)
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="label mb-0">Ingredients</label>
        {hint && <span className="text-xs text-gray-400">{hint}</span>}
      </div>

      <div className="space-y-2">
        {ingredients.map((ing) => {
          const pkg = ing.package || {}
          const suggestion = suggestPackage(ing.name)
          const share = ingredientShareCost(ing, costMeal)
          return (
            <div key={ing.id} className="rounded-md border border-gray-200 p-2">
              {/* Recipe amount */}
              <div className="grid grid-cols-12 items-center gap-2">
                <input
                  className="input col-span-12 sm:col-span-6"
                  value={ing.name}
                  onChange={(e) => onNameChange(ing, e.target.value)}
                  placeholder="Ingredient"
                />
                <input
                  type="text"
                  className={`input col-span-4 sm:col-span-2 ${
                    isInvalidQuantity(ing.quantity)
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                      : ''
                  }`}
                  value={ing.quantity}
                  onChange={(e) => setIngredient(ing.id, { quantity: e.target.value })}
                  placeholder="Qty (½)"
                  title="Whole numbers, decimals, or fractions like 1/2 or 1 1/2"
                />
                <input
                  className="input col-span-5 sm:col-span-3"
                  value={ing.unit}
                  onChange={(e) => setIngredient(ing.id, { unit: e.target.value })}
                  placeholder="Unit (cup)"
                />
                <button
                  className="col-span-3 text-right text-xs text-gray-400 hover:text-red-600 sm:col-span-1"
                  onClick={() => removeIngredient(ing.id)}
                  title="Remove ingredient"
                >
                  ✕
                </button>
              </div>

              {/* Purchase package — what you actually buy at the store */}
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md bg-gray-50 px-2 py-1.5 text-sm">
                <span className="text-gray-500">You buy</span>
                <input
                  type="text"
                  className="w-14 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  value={pkg.size ?? ''}
                  onChange={(e) => setPackage(ing, { size: e.target.value })}
                  placeholder="1"
                  title="Package size, e.g. 1 gallon"
                />
                <input
                  type="text"
                  className="w-20 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  value={pkg.unit ?? ''}
                  onChange={(e) => setPackage(ing, { unit: e.target.value })}
                  placeholder="gallon"
                />
                <span className="text-gray-500">for $</span>
                <input
                  type="number"
                  step="any"
                  min="0"
                  className="w-20 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  value={pkg.price ?? ''}
                  onChange={(e) => setPackage(ing, { price: e.target.value })}
                  placeholder="Price"
                />
              </div>

              {/* Suggestion + costs */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs">
                {suggestion && (
                  <button
                    type="button"
                    className="text-brand-600 hover:text-brand-700"
                    onClick={() => setPackage(ing, { size: suggestion.size, unit: suggestion.unit })}
                    title="Use the standard grocery size"
                  >
                    📦 Standard: {suggestion.size} {unitLabel(suggestion.unit) || 'each'}
                  </button>
                )}
                {share > 0 && (
                  <span className="text-gray-500">
                    ≈ {formatCurrency(share)} {scaled ? 'this meal' : 'per recipe'}
                  </span>
                )}
                {scaled && ing.quantity !== '' && (
                  <span className="text-gray-500">
                    scaled: <b>{toFractionString(scaledQuantity(ing, scaledMeal))} {ing.unit}</b>
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <button className="btn-secondary mt-2" onClick={addIngredient}>
        + Add ingredient
      </button>
    </div>
  )
}
