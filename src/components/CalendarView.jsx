import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import MonthView from './MonthView.jsx'
import WeekView from './WeekView.jsx'
import DayModal from './DayModal.jsx'
import MealModal from './MealModal.jsx'
import {
  addMonths,
  addDays,
  startOfWeek,
  endOfWeek,
  toISODate,
  formatWeekLabel,
} from '../lib/dates.js'
import { mealsInRange } from '../lib/selectors.js'
import { formatCurrency } from '../lib/scaling.js'
import { mealTotalCost } from '../lib/pricing.js'

export default function CalendarView() {
  const { state } = useApp()
  const [mode, setMode] = useState('month') // 'month' | 'week'
  const [cursor, setCursor] = useState(new Date())
  // Tapping a day opens the day's meal list.
  const [selectedDate, setSelectedDate] = useState(null)
  // Adding/editing a meal opens the meal editor on top of the day list.
  // { date, meal? } — meal present means edit.
  const [editing, setEditing] = useState(null)

  const go = (dir) => {
    setCursor((c) => (mode === 'month' ? addMonths(c, dir) : addDays(c, dir * 7)))
  }

  const title =
    mode === 'month'
      ? cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
      : formatWeekLabel(cursor)

  // Range spend summary for the visible period.
  const rangeStart =
    mode === 'week'
      ? toISODate(startOfWeek(cursor))
      : toISODate(new Date(cursor.getFullYear(), cursor.getMonth(), 1))
  const rangeEnd =
    mode === 'week'
      ? toISODate(endOfWeek(cursor))
      : toISODate(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0))
  const rangeMeals = mealsInRange(state.meals, rangeStart, rangeEnd)
  const rangeTotal = rangeMeals.reduce((s, m) => s + mealTotalCost(m), 0)

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button className="btn-secondary" onClick={() => go(-1)} aria-label="Previous">
            ‹
          </button>
          <button className="btn-ghost" onClick={() => setCursor(new Date())}>
            Today
          </button>
          <button className="btn-secondary" onClick={() => go(1)} aria-label="Next">
            ›
          </button>
          <h2 className="ml-2 text-lg font-semibold text-gray-900">{title}</h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">
            {mode === 'month' ? 'Month' : 'Week'} spend:{' '}
            <span className="font-semibold text-gray-900">{formatCurrency(rangeTotal)}</span>
          </span>
          <div className="inline-flex overflow-hidden rounded-md border border-gray-300">
            {['month', 'week'].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 text-sm font-medium capitalize ${
                  mode === m ? 'bg-brand-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mb-3 text-sm text-gray-400">Tap a day to view or add meals.</p>

      {mode === 'month' ? (
        <MonthView cursor={cursor} meals={state.meals} onSelectDay={setSelectedDate} />
      ) : (
        <WeekView cursor={cursor} meals={state.meals} onSelectDay={setSelectedDate} />
      )}

      {selectedDate && (
        <DayModal
          date={selectedDate}
          onClose={() => setSelectedDate(null)}
          onAddMeal={(date) => setEditing({ date })}
          onEditMeal={(meal) => setEditing({ date: meal.date, meal })}
        />
      )}

      {editing && (
        <MealModal date={editing.date} meal={editing.meal} onClose={() => setEditing(null)} />
      )}
    </div>
  )
}
