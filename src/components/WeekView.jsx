import { weekDays, toISODate, isSameDay, WEEKDAY_LABELS } from '../lib/dates.js'
import { mealsOnDate } from '../lib/selectors.js'
import { formatCurrency } from '../lib/scaling.js'
import { mealTotalCost } from '../lib/pricing.js'

export default function WeekView({ cursor, meals, onSelectDay }) {
  const days = weekDays(cursor)
  const today = new Date()

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
      {days.map((day) => {
        const iso = toISODate(day)
        const dayMeals = mealsOnDate(meals, iso)
        const isToday = isSameDay(day, today)
        const dayTotal = dayMeals.reduce((s, m) => s + mealTotalCost(m), 0)
        return (
          <button
            key={iso}
            onClick={() => onSelectDay(iso)}
            className={`card flex flex-col text-left transition-colors hover:border-brand-300 ${
              isToday ? 'ring-2 ring-brand-500' : ''
            }`}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2">
              <div>
                <div className="text-xs font-semibold uppercase text-gray-400">
                  {WEEKDAY_LABELS[day.getDay()]}
                </div>
                <div className={`text-sm font-medium ${isToday ? 'text-brand-700' : 'text-gray-800'}`}>
                  {day.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </div>
              </div>
              {dayMeals.length > 0 && (
                <span className="rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700">
                  {dayMeals.length}
                </span>
              )}
            </div>

            <div className="flex-1 space-y-1.5 p-2">
              {dayMeals.length === 0 ? (
                <div className="rounded border border-dashed border-gray-200 py-3 text-center text-xs text-gray-400">
                  Tap to add
                </div>
              ) : (
                dayMeals.map((meal) => (
                  <div key={meal.id} className="rounded-md bg-brand-50 px-2 py-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-brand-900">
                        {meal.name || 'Untitled'}
                      </span>
                      <span className="shrink-0 text-xs text-brand-700">
                        {formatCurrency(mealTotalCost(meal))}
                      </span>
                    </div>
                    <div className="text-[11px] text-brand-600">
                      {meal.slot ? `${meal.slot} · ` : ''}
                      {meal.servings || 1} {Number(meal.servings) === 1 ? 'serving' : 'servings'}
                    </div>
                  </div>
                ))
              )}
            </div>

            {dayTotal > 0 && (
              <div className="border-t border-gray-100 px-3 py-1.5 text-right text-xs font-medium text-gray-500">
                {formatCurrency(dayTotal)}
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
