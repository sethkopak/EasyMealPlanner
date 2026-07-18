import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import {
  startOfWeek,
  endOfWeek,
  addDays,
  toISODate,
  formatWeekLabel,
} from '../lib/dates.js'
import { mealsInRange, groceryList, budgetForDate } from '../lib/selectors.js'
import { formatCurrency } from '../lib/scaling.js'
import { toFractionString } from '../lib/fractions.js'
import { unitLabel } from '../lib/units.js'

// "Buy 1 gallon", "Buy 2 × 8 oz", "Buy 3" (for count items).
function buyText(item) {
  const unit = unitLabel(item.packageUnit)
  if (!unit) return `Buy ${item.packages}`
  if (item.packageSize === 1) return `Buy ${item.packages} ${unit}`
  return `Buy ${item.packages} × ${item.packageSize} ${unit}`
}

// "needs 2 cup", "needs 1/2 gallon" — what the plan actually consumes.
function needsText(item) {
  if (!(item.needAmount > 0)) return ''
  return `needs ${toFractionString(item.needAmount)}${item.needUnit ? ` ${item.needUnit}` : ''}`
}

export default function GroceryListView() {
  const { state } = useApp()
  const [cursor, setCursor] = useState(new Date())
  const [range, setRange] = useState('week') // 'week' | 'day'
  const [checked, setChecked] = useState({})

  const { startISO, endISO, label } = useMemo(() => {
    if (range === 'day') {
      const iso = toISODate(cursor)
      return {
        startISO: iso,
        endISO: iso,
        label: cursor.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }),
      }
    }
    return {
      startISO: toISODate(startOfWeek(cursor)),
      endISO: toISODate(endOfWeek(cursor)),
      label: formatWeekLabel(cursor),
    }
  }, [cursor, range])

  const meals = mealsInRange(state.meals, startISO, endISO)
  const { items, total, anyUnpriced } = useMemo(() => groceryList(meals), [meals])
  const budget = range === 'week' ? budgetForDate(state.budgets, startISO) : null

  const go = (dir) => setCursor((c) => addDays(c, dir * (range === 'day' ? 1 : 7)))
  const toggle = (key) => setChecked((c) => ({ ...c, [key]: !c[key] }))

  const copyList = () => {
    const text = items
      .map((i) => `- ${i.name}${i.priced ? ` — ${buyText(i)}` : ''}`)
      .join('\n')
    navigator.clipboard?.writeText(text)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button className="btn-secondary" onClick={() => go(-1)}>
            ‹
          </button>
          <button className="btn-ghost" onClick={() => setCursor(new Date())}>
            Today
          </button>
          <button className="btn-secondary" onClick={() => go(1)}>
            ›
          </button>
          <h2 className="ml-2 text-lg font-semibold text-gray-900">{label}</h2>
        </div>
        <div className="inline-flex overflow-hidden rounded-md border border-gray-300">
          {['week', 'day'].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 text-sm font-medium capitalize ${
                range === r ? 'bg-brand-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <h3 className="font-semibold text-gray-800">
            Shopping list · {items.length} item{items.length === 1 ? '' : 's'}
          </h3>
          {items.length > 0 && (
            <button className="btn-ghost text-sm" onClick={copyList}>
              Copy
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-gray-400">
            No meals planned for this {range}. Add meals in the Calendar to build a list.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li key={item.key} className="flex items-center gap-3 px-4 py-2.5">
                <input
                  type="checkbox"
                  checked={!!checked[item.key]}
                  onChange={() => toggle(item.key)}
                  className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                />
                <div className={`min-w-0 flex-1 ${checked[item.key] ? 'text-gray-400 line-through' : ''}`}>
                  <div className="text-sm font-medium text-gray-800">
                    {item.name}
                    {item.priced && <span className="text-gray-500"> — {buyText(item)}</span>}
                  </div>
                  <div className="text-xs text-gray-500">
                    {needsText(item) && <span>{needsText(item)}</span>}
                    {item.sources.length > 0 && (
                      <span className="text-gray-400"> · {item.sources.join(', ')}</span>
                    )}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  {item.priced ? (
                    <span className="text-sm font-medium text-gray-900">{formatCurrency(item.cost)}</span>
                  ) : (
                    <span className="text-xs text-amber-600">set price</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {items.length > 0 && (
          <div className="space-y-1 border-t border-gray-200 px-4 py-3">
            <div className="flex items-center justify-between text-base font-semibold">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
            {anyUnpriced && (
              <p className="text-xs text-amber-600">
                Some items have no price yet — total is an underestimate. Add prices in the meal editor.
              </p>
            )}
            {budget != null && (
              <div className={`text-sm ${total > budget ? 'text-red-600' : 'text-gray-500'}`}>
                Weekly budget: {formatCurrency(budget)} ·{' '}
                {total > budget
                  ? `${formatCurrency(total - budget)} over`
                  : `${formatCurrency(budget - total)} remaining`}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
