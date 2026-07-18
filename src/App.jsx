import { useState } from 'react'
import CalendarView from './components/CalendarView.jsx'
import GroceryListView from './components/GroceryListView.jsx'
import BudgetView from './components/BudgetView.jsx'
import SettingsView from './components/SettingsView.jsx'
import RecipesView from './components/RecipesView.jsx'
import AppLogo from './components/AppLogo.jsx'
import { CalendarIcon, BookIcon, CartIcon, ChartIcon, GearIcon } from './components/icons.jsx'

const TABS = [
  { id: 'calendar', label: 'Calendar', short: 'Calendar', Icon: CalendarIcon },
  { id: 'recipes', label: 'Recipes', short: 'Recipes', Icon: BookIcon },
  { id: 'grocery', label: 'Grocery List', short: 'Grocery', Icon: CartIcon },
  { id: 'budget', label: 'Budget', short: 'Budget', Icon: ChartIcon },
  { id: 'settings', label: 'Settings', short: 'Settings', Icon: GearIcon },
]

export default function App() {
  const [tab, setTab] = useState('calendar')

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col">
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <AppLogo className="h-8 w-8 rounded-lg" />
            <h1 className="text-lg font-semibold text-gray-900">Easy Meal Planner</h1>
            <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700">
              Phase 0
            </span>
          </div>
        </div>

        {/* Top tab bar — wide screens only (fits without scrolling) */}
        <nav className="hidden gap-1 px-2 pb-1 sm:flex">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-t-md border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                tab === t.id
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <t.Icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Extra bottom padding on mobile so content clears the bottom nav */}
      <main className="flex-1 px-4 py-5 pb-24 sm:pb-5">
        {tab === 'calendar' && <CalendarView />}
        {tab === 'recipes' && <RecipesView />}
        {tab === 'grocery' && <GroceryListView />}
        {tab === 'budget' && <BudgetView />}
        {tab === 'settings' && <SettingsView />}
      </main>

      <footer className="hidden border-t border-gray-200 px-4 py-3 text-center text-xs text-gray-400 sm:block">
        Phase 0 prototype · data stored locally in this browser · manual pricing
      </footer>

      {/* Bottom navigation — mobile only. Five evenly-spread tabs, no sideways scroll. */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-6xl">
          {TABS.map((t) => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                  active ? 'text-brand-700' : 'text-gray-500'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <t.Icon className="h-5 w-5" />
                <span>{t.short}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
