import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { newId } from '../lib/storage.js'
import { fileToResizedDataUrl } from '../lib/image.js'
import { formatCurrency } from '../lib/scaling.js'
import {
  recipeCost,
  editableIngredient,
  cleanIngredient,
  ingredientHasContent,
} from '../lib/pricing.js'
import IngredientRows from './IngredientRows.jsx'

function emptyIngredient() {
  return { id: newId(), name: '', quantity: '', unit: '', package: { size: '', unit: '', price: '' } }
}

export default function RecipeModal({ recipe: existing, onClose }) {
  const { addRecipe, updateRecipe, deleteRecipe } = useApp()
  const isEdit = Boolean(existing)

  const [recipe, setRecipe] = useState(() => {
    if (existing) {
      return { ...existing, ingredients: (existing.ingredients || []).map(editableIngredient) }
    }
    return {
      id: newId(),
      name: '',
      baseServings: 4,
      ingredients: [emptyIngredient()],
      recipe: '',
      image: null,
    }
  })
  const [imgError, setImgError] = useState(null)
  const [imgBusy, setImgBusy] = useState(false)

  const set = (patch) => setRecipe((r) => ({ ...r, ...patch }))

  const setIngredient = (id, patch) =>
    setRecipe((r) => ({
      ...r,
      ingredients: r.ingredients.map((ing) => (ing.id === id ? { ...ing, ...patch } : ing)),
    }))
  const addIngredient = () =>
    setRecipe((r) => ({ ...r, ingredients: [...r.ingredients, emptyIngredient()] }))
  const removeIngredient = (id) =>
    setRecipe((r) => ({ ...r, ingredients: r.ingredients.filter((ing) => ing.id !== id) }))

  const onPickImage = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setImgBusy(true)
    setImgError(null)
    try {
      const dataUrl = await fileToResizedDataUrl(file)
      set({ image: dataUrl })
    } catch (err) {
      setImgError(err.message || 'Could not add that image.')
    } finally {
      setImgBusy(false)
    }
  }

  const save = () => {
    const cleaned = {
      ...recipe,
      name: recipe.name.trim() || 'Untitled recipe',
      baseServings: Number(recipe.baseServings) || 1,
      ingredients: recipe.ingredients.filter(ingredientHasContent).map(cleanIngredient),
      updatedAt: new Date().toISOString(),
    }
    if (isEdit) updateRecipe(cleaned)
    else addRecipe(cleaned)
    onClose()
  }

  const estCost = recipeCost(recipe)

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:p-8"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="card w-full max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEdit ? 'Edit recipe' : 'New recipe'}
          </h2>
          <button className="btn-ghost text-xl" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-4">
          {/* Photo */}
          <div>
            <label className="label">Photo (optional)</label>
            {recipe.image ? (
              <div className="relative overflow-hidden rounded-lg border border-gray-200">
                <img src={recipe.image} alt="" className="max-h-56 w-full object-cover" />
                <button
                  onClick={() => set({ image: null })}
                  className="absolute right-2 top-2 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white hover:bg-black/80"
                >
                  Remove
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 py-8 text-center hover:border-brand-400 hover:bg-brand-50">
                <span className="text-sm font-medium text-gray-600">
                  {imgBusy ? 'Processing…' : '+ Add a photo'}
                </span>
                <span className="mt-0.5 text-xs text-gray-400">JPG or PNG</span>
                <input type="file" accept="image/*" className="hidden" onChange={onPickImage} />
              </label>
            )}
            {imgError && <p className="mt-1 text-sm text-red-600">{imgError}</p>}
          </div>

          {/* Name + servings */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label">Recipe name</label>
              <input
                className="input"
                value={recipe.name}
                onChange={(e) => set({ name: e.target.value })}
                placeholder="e.g. Spaghetti Bolognese"
                autoFocus
              />
            </div>
            <div>
              <label className="label">Makes (servings)</label>
              <input
                type="number"
                min="1"
                className="input"
                value={recipe.baseServings}
                onChange={(e) => set({ baseServings: e.target.value })}
              />
            </div>
          </div>

          {/* Ingredients */}
          <IngredientRows
            ingredients={recipe.ingredients}
            setIngredient={setIngredient}
            addIngredient={addIngredient}
            removeIngredient={removeIngredient}
            hint={`Quantities & prices for ${recipe.baseServings || 1} serving${
              Number(recipe.baseServings) === 1 ? '' : 's'
            }`}
          />

          {/* Instructions */}
          <div>
            <label className="label">Recipe / instructions</label>
            <textarea
              className="input min-h-[120px] resize-y"
              value={recipe.recipe}
              onChange={(e) => set({ recipe: e.target.value })}
              placeholder="Freeform steps…"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-200 px-5 py-3">
          <div className="text-sm">
            <span className="text-gray-500">Est. ingredient cost: </span>
            <span className="font-semibold text-gray-900">{formatCurrency(estCost)}</span>
          </div>
          <div className="flex gap-2">
            {isEdit && (
              <button
                className="btn text-red-600 hover:bg-red-50"
                onClick={() => {
                  deleteRecipe(recipe.id)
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
              {isEdit ? 'Save changes' : 'Save recipe'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
