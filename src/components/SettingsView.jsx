import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { exportState, importState, DEFAULT_STATE } from '../lib/storage.js'

export default function SettingsView() {
  const { state, importState: applyState } = useApp()
  const [importError, setImportError] = useState(null)

  const doExport = () => {
    const blob = new Blob([exportState(state)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `meal-planner-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const doImport = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        applyState(importState(reader.result))
        setImportError(null)
      } catch (err) {
        setImportError('Could not import — invalid backup file.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const reset = () => {
    if (confirm('Erase all meals, budgets, and settings on this device? This cannot be undone.')) {
      applyState(structuredClone(DEFAULT_STATE))
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Data management */}
      <div className="card p-4">
        <h3 className="font-semibold text-gray-800">Your data</h3>
        <p className="mt-1 text-sm text-gray-500">
          Everything is stored locally in this browser. Back it up or move it to another device with
          export/import.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-secondary" onClick={doExport}>
            Export backup
          </button>
          <label className="btn-secondary cursor-pointer">
            Import backup
            <input type="file" accept="application/json" className="hidden" onChange={doImport} />
          </label>
          <button className="btn text-red-600 hover:bg-red-50" onClick={reset}>
            Erase all data
          </button>
        </div>
        {importError && <p className="mt-2 text-sm text-red-600">{importError}</p>}
        <div className="mt-3 text-xs text-gray-400">
          {state.meals.length} meal{state.meals.length === 1 ? '' : 's'} ·{' '}
          {(state.recipes || []).length} recipe{(state.recipes || []).length === 1 ? '' : 's'} ·{' '}
          {state.budgets.length} budget entr{state.budgets.length === 1 ? 'y' : 'ies'}
        </div>
      </div>

      {/* Pricing note */}
      <div className="card p-4">
        <h3 className="font-semibold text-gray-800">Pricing</h3>
        <p className="mt-1 text-sm text-gray-500">
          Ingredient prices are entered manually in the meal editor. Type the price you expect to pay
          for each ingredient and the app rolls it up into grocery totals and budget tracking.
          Automatic store pricing is planned for a later phase.
        </p>
      </div>

      {/* Phase 0 note */}
      <div className="rounded-md border border-gray-200 bg-gray-50 p-3 text-xs text-gray-500">
        <b>Phase 0 prototype.</b> No accounts, no server — everything runs in this browser and is
        stored locally. Prices are entered by hand for now.
      </div>
    </div>
  )
}
