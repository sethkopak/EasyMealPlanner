import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts'
import { fromISODate, formatWeekLabel } from '../lib/dates.js'
import { formatCurrency } from '../lib/scaling.js'

const UNDER = '#16a34a' // brand green — spend within budget
const OVER = '#dc2626' // red (status: over budget), paired with label + budget line
const BUDGET_LINE = '#475569' // slate, recessive dashed reference

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-md border border-gray-200 bg-white px-3 py-2 text-xs shadow-md">
      <div className="font-semibold text-gray-800">{d.label}</div>
      <div className="mt-1 text-gray-600">
        Spent: <b className="text-gray-900">{formatCurrency(d.spend)}</b>
      </div>
      {d.budget != null && (
        <div className="text-gray-600">
          Budget: <b className="text-gray-900">{formatCurrency(d.budget)}</b>
        </div>
      )}
      {d.budget != null && (
        <div className={d.over ? 'font-medium text-red-600' : 'text-gray-500'}>
          {d.over
            ? `${formatCurrency(d.spend - d.budget)} over`
            : `${formatCurrency(d.budget - d.spend)} under`}
        </div>
      )}
    </div>
  )
}

export default function SpendingChart({ series }) {
  const data = series.map((s) => ({
    ...s,
    label: formatWeekLabel(fromISODate(s.weekKey)),
  }))

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-400">
        No spending yet. Plan some meals with prices to see the trend.
      </div>
    )
  }

  return (
    <div>
      {/* Legend — two colors carry meaning (over/under), so name them explicitly */}
      <div className="mb-2 flex flex-wrap items-center gap-4 text-xs text-gray-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: UNDER }} /> Within budget
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: OVER }} /> Over budget
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0 w-5 border-t-2 border-dashed" style={{ borderColor: BUDGET_LINE }} />{' '}
          Weekly budget
        </span>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 4 }}>
          <CartesianGrid stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={{ stroke: '#e2e8f0' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `$${v}`}
            width={48}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
          <Bar dataKey="spend" radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.over ? OVER : UNDER} />
            ))}
          </Bar>
          {/* Budget overlaid as a stepped dashed line so per-week budget changes show */}
          <Line
            dataKey="budget"
            stroke={BUDGET_LINE}
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            connectNulls
            type="stepAfter"
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
