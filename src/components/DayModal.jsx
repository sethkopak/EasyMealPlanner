import { useApp } from '../context/AppContext.jsx'
import { fromISODate } from '../lib/dates.js'
import { mealsOnDate } from '../lib/selectors.js'
import { formatCurrency } from '../lib/scaling.js'
import { mealTotalCost } from '../lib/pricing.js'

// A day's meal list. Tapping a meal edits it; the button adds a new one.
// Both actions are handled by the parent (which opens the MealModal on top).
export default function DayModal({ date, onClose, onAddMeal, onEditMeal }) {
  const { state } = useApp()
  const dayMeals = mealsOnDate(state.meals, date)
  const dayTotal = dayMeals.reduce((s, m) => s + mealTotalCost(m), 0)
  const d = fromISODate(date)

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 sm:items-start sm:p-8"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="card w-full max-w-lg rounded-b-none sm:rounded-b-lg">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {d.toLocaleDateString(undefined, { weekday: 'long' })}
            </h2>
            <p className="text-sm text-gray-500">
              {d.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <button className="btn-ghost text-xl" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {/* Meal list */}
        <div className="max-h-[60vh] overflow-y-auto p-3">
          {dayMeals.length === 0 ? (
            <div className="px-2 py-10 text-center text-sm text-gray-400">
              No meals planned for this day yet.
            </div>
          ) : (
            <ul className="space-y-2">
              {dayMeals.map((meal) => (
                <li key={meal.id}>
                  <button
                    onClick={() => onEditMeal(meal)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-gray-200 px-3 py-3 text-left hover:border-brand-300 hover:bg-brand-50"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-gray-900">
                        {meal.name || 'Untitled meal'}
                      </div>
                      <div className="mt-0.5 text-xs text-gray-500">
                        {meal.slot ? `${meal.slot} · ` : ''}
                        {meal.servings || 1} {Number(meal.servings) === 1 ? 'serving' : 'servings'}
                        {meal.ingredients?.length
                          ? ` · ${meal.ingredients.length} ingredient${meal.ingredients.length === 1 ? '' : 's'}`
                          : ''}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-sm font-semibold text-gray-900">
                        {formatCurrency(mealTotalCost(meal))}
                      </div>
                      <div className="text-xs text-gray-300" aria-hidden>
                        Edit ›
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-gray-200 px-5 py-3">
          <div className="text-sm">
            {dayTotal > 0 && (
              <>
                <span className="text-gray-500">Day total: </span>
                <span className="font-semibold text-gray-900">{formatCurrency(dayTotal)}</span>
              </>
            )}
          </div>
          <button className="btn-primary" onClick={() => onAddMeal(date)}>
            + Add meal
          </button>
        </div>
      </div>
    </div>
  )
}
