import {
  monthGridDays,
  toISODate,
  isSameMonth,
  isSameDay,
  WEEKDAY_LABELS,
} from '../lib/dates.js'
import { mealsOnDate } from '../lib/selectors.js'
import { formatCurrency } from '../lib/scaling.js'
import { mealTotalCost } from '../lib/pricing.js'

export default function MonthView({ cursor, meals, onSelectDay }) {
  const days = monthGridDays(cursor)
  const today = new Date()

  return (
    <div className="card overflow-hidden">
      <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d} className="px-2 py-2 text-center text-xs font-semibold text-gray-500">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const iso = toISODate(day)
          const dayMeals = mealsOnDate(meals, iso)
          const inMonth = isSameMonth(day, cursor)
          const isToday = isSameDay(day, today)
          const dayTotal = dayMeals.reduce((s, m) => s + mealTotalCost(m), 0)
          return (
            <button
              key={iso}
              onClick={() => onSelectDay(iso)}
              className={`flex min-h-[92px] flex-col border-b border-r border-gray-100 p-1.5 text-left transition-colors hover:bg-brand-50 ${
                inMonth ? 'bg-white' : 'bg-gray-50/60'
              }`}
            >
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                    isToday
                      ? 'bg-brand-600 font-semibold text-white'
                      : inMonth
                        ? 'text-gray-700'
                        : 'text-gray-400'
                  }`}
                >
                  {day.getDate()}
                </span>
                {dayMeals.length > 0 && (
                  <span className="rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700">
                    {dayMeals.length}
                  </span>
                )}
              </div>

              {/* Compact, readable summary — up to two names, then a "+N more" */}
              <div className="flex-1 space-y-0.5">
                {dayMeals.slice(0, 2).map((meal) => (
                  <div
                    key={meal.id}
                    className="truncate rounded bg-brand-50 px-1.5 py-0.5 text-[11px] font-medium text-brand-800"
                    title={meal.name}
                  >
                    {meal.name || 'Untitled'}
                  </div>
                ))}
                {dayMeals.length > 2 && (
                  <div className="px-1 text-[10px] font-medium text-gray-400">
                    +{dayMeals.length - 2} more
                  </div>
                )}
              </div>

              {dayTotal > 0 && (
                <div className="mt-1 text-right text-[10px] font-medium text-gray-400">
                  {formatCurrency(dayTotal)}
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
