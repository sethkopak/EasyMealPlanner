import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { formatCurrency } from '../lib/scaling.js'
import { recipeCost } from '../lib/pricing.js'
import RecipeModal from './RecipeModal.jsx'

export default function RecipesView() {
  const { state } = useApp()
  const recipes = state.recipes || []
  // { recipe } to edit an existing one, or {} to create a new one; null = closed.
  const [editing, setEditing] = useState(null)

  const sorted = [...recipes].sort((a, b) =>
    (a.name || '').localeCompare(b.name || ''),
  )

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Recipes</h2>
          <p className="text-sm text-gray-400">
            Save recipes once and reuse them when planning meals.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setEditing({})}>
          + New recipe
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="card px-4 py-16 text-center">
          <div className="text-sm text-gray-500">No recipes yet.</div>
          <button className="btn-primary mt-3" onClick={() => setEditing({})}>
            + Create your first recipe
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((r) => {
            const cost = recipeCost(r)
            const count = (r.ingredients || []).filter((i) => i.name).length
            return (
              <button
                key={r.id}
                onClick={() => setEditing({ recipe: r })}
                className="card flex flex-col overflow-hidden text-left transition-colors hover:border-brand-300"
              >
                {r.image && <img src={r.image} alt="" className="h-36 w-full object-cover" />}
                <div className="flex flex-1 flex-col p-3">
                  <div className="font-medium text-gray-900">{r.name || 'Untitled recipe'}</div>
                  <div className="mt-0.5 text-xs text-gray-500">
                    Makes {r.baseServings || 1} · {count} ingredient{count === 1 ? '' : 's'}
                  </div>
                  {cost > 0 && (
                    <div className="mt-2 text-sm font-medium text-gray-700">
                      {formatCurrency(cost)}
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      )}

      {editing && (
        <RecipeModal recipe={editing.recipe} onClose={() => setEditing(null)} />
      )}
    </div>
  )
}
