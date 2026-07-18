import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { loadState, saveState, newId } from '../lib/storage.js'
import { syncMealsWithRecipe } from '../lib/recipe-sync.js'

const AppContext = createContext(null)

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_MEAL': {
      return { ...state, meals: [...state.meals, action.meal] }
    }
    case 'UPDATE_MEAL': {
      return {
        ...state,
        meals: state.meals.map((m) => (m.id === action.meal.id ? action.meal : m)),
      }
    }
    case 'DELETE_MEAL': {
      return { ...state, meals: state.meals.filter((m) => m.id !== action.id) }
    }
    case 'ADD_RECIPE': {
      return { ...state, recipes: [...state.recipes, action.recipe] }
    }
    case 'UPDATE_RECIPE': {
      // Also push the edit onto any meals created from this recipe so the
      // calendar, budget, and grocery list reflect the new ingredients/prices.
      return {
        ...state,
        recipes: state.recipes.map((r) => (r.id === action.recipe.id ? action.recipe : r)),
        meals: syncMealsWithRecipe(state.meals, action.recipe, newId),
      }
    }
    case 'DELETE_RECIPE': {
      return { ...state, recipes: state.recipes.filter((r) => r.id !== action.id) }
    }
    case 'SET_BUDGET': {
      // Replace any budget with the same effectiveDate, else append. Keeps history.
      const others = state.budgets.filter((b) => b.effectiveDate !== action.budget.effectiveDate)
      return { ...state, budgets: [...others, action.budget] }
    }
    case 'DELETE_BUDGET': {
      return { ...state, budgets: state.budgets.filter((b) => b.id !== action.id) }
    }
    case 'UPDATE_SETTINGS': {
      return { ...state, settings: { ...state.settings, ...action.settings } }
    }
    case 'IMPORT_STATE': {
      return action.state
    }
    case 'RESET': {
      return action.state
    }
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)

  // Persist on every change.
  useEffect(() => {
    saveState(state)
  }, [state])

  const actions = useMemo(
    () => ({
      addMeal: (meal) => dispatch({ type: 'ADD_MEAL', meal: { ...meal, id: meal.id || newId() } }),
      updateMeal: (meal) => dispatch({ type: 'UPDATE_MEAL', meal }),
      deleteMeal: (id) => dispatch({ type: 'DELETE_MEAL', id }),
      addRecipe: (recipe) =>
        dispatch({ type: 'ADD_RECIPE', recipe: { ...recipe, id: recipe.id || newId() } }),
      updateRecipe: (recipe) => dispatch({ type: 'UPDATE_RECIPE', recipe }),
      deleteRecipe: (id) => dispatch({ type: 'DELETE_RECIPE', id }),
      setBudget: (budget) =>
        dispatch({ type: 'SET_BUDGET', budget: { ...budget, id: budget.id || newId() } }),
      deleteBudget: (id) => dispatch({ type: 'DELETE_BUDGET', id }),
      updateSettings: (settings) => dispatch({ type: 'UPDATE_SETTINGS', settings }),
      importState: (s) => dispatch({ type: 'IMPORT_STATE', state: s }),
    }),
    [],
  )

  const value = useMemo(() => ({ state, ...actions }), [state, actions])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
