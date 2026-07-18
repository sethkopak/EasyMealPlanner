import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { fromISODate, weekKey, startOfWeek, toISODate } from '../lib/dates.js'
import { weeklySpendSeries, currentBudget } from '../lib/selectors.js'
import { formatCurrency } from '../lib/scaling.js'
import SpendingChart from './SpendingChart.jsx'

export default function BudgetView() {
  const { state, setBudget, deleteBudget } = useApp()
  const [amount, setAmount] = useState('')
  const [effectiveDate, setEffectiveDate] = useState(toISODate(startOfWeek(new Date())))

  const series = useMemo(
    () => weeklySpendSeries(state.meals, state.budgets),
    [state.meals, state.budgets],
  )

  const current = currentBudget(state.budgets)
  const thisWeekKey = weekKey(new Date())
  const thisWeek = series.find((s) => s.weekKey === thisWeekKey)
  const thisWeekSpend = thisWeek ? thisWeek.spend : 0
  const overWeeks = series.filter((s) => s.over).length

  const submit = (e) => {
    e.preventDefault()
    if (amount === '' || Number(amount) < 0) return
    setBudget({ weeklyAmount: Number(amount), effectiveDate })
    setAmount('')
  }

  const sortedBudgets = [...state.budgets].sort((a, b) => (a.effectiveDate < b.effectiveDate ? 1 : -1))

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Summary tiles */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatTile
          label="Current weekly budget"
          value={current != null ? formatCurrency(current) : 'Not set'}
          hint={current != null ? undefined : 'Set one below'}
        />
        <StatTile
          label="This week's spend"
          value={formatCurrency(thisWeekSpend)}
          hint={
            current != null
              ? thisWeekSpend > current
                ? `${formatCurrency(thisWeekSpend - current)} over budget`
                : `${formatCurrency(current - thisWeekSpend)} remaining`
              : undefined
          }
          tone={current != null && thisWeekSpend > current ? 'bad' : 'good'}
        />
        <StatTile
          label="Weeks over budget"
          value={String(overWeeks)}
          hint={`across ${series.length} tracked week${series.length === 1 ? '' : 's'}`}
          tone={overWeeks > 0 ? 'bad' : 'good'}
        />
      </div>

      {/* Chart */}
      <div className="card p-4">
        <h3 className="mb-3 font-semibold text-gray-800">Spending over time</h3>
        <SpendingChart series={series} />
      </div>

      {/* Set budget */}
      <div className="card p-4">
        <h3 className="mb-3 font-semibold text-gray-800">Set weekly budget</h3>
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
          <div>
            <label className="label">Weekly amount</label>
            <div className="flex items-center rounded-md border border-gray-300 focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500">
              <span className="pl-2.5 text-gray-400">$</span>
              <input
                type="number"
                step="any"
                min="0"
                className="w-32 rounded-md px-2 py-2 text-sm focus:outline-none"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="150"
              />
            </div>
          </div>
          <div>
            <label className="label">Effective from</label>
            <input
              type="date"
              className="input"
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary">
            Save budget
          </button>
        </form>
        <p className="mt-2 text-xs text-gray-400">
          Budgets keep history — set a new amount with a later effective date and older weeks keep
          their old budget.
        </p>

        {sortedBudgets.length > 0 && (
          <div className="mt-4">
            <h4 className="mb-2 text-xs font-semibold uppercase text-gray-400">Budget history</h4>
            <ul className="divide-y divide-gray-100 rounded-md border border-gray-200">
              {sortedBudgets.map((b) => (
                <li key={b.id} className="flex items-center justify-between px-3 py-2 text-sm">
                  <span>
                    <b className="text-gray-900">{formatCurrency(b.weeklyAmount)}</b>
                    <span className="text-gray-500">
                      {' '}
                      / week · from{' '}
                      {fromISODate(b.effectiveDate).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </span>
                  <button
                    className="text-xs text-gray-400 hover:text-red-600"
                    onClick={() => deleteBudget(b.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

function StatTile({ label, value, hint, tone }) {
  const hintColor = tone === 'bad' ? 'text-red-600' : tone === 'good' ? 'text-brand-700' : 'text-gray-400'
  return (
    <div className="card p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-gray-900">{value}</div>
      {hint && <div className={`mt-0.5 text-xs ${hintColor}`}>{hint}</div>}
    </div>
  )
}
