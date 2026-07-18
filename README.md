# Easy Meal Planner — Phase 0 Prototype

A single-user, browser-only meal planning app. No backend, no accounts, no
paywall — everything runs in the browser and persists to `localStorage`.
Ingredient prices are entered **manually**.

> **Phase 0 scope.** This is the prototype: a pure frontend app with all data in
> the browser. Automatic grocery pricing (e.g. a Kroger API integration) and the
> backend/accounts/billing work are deferred to a later phase.

## Features

- **Calendar** — month & week views; click any day to add/edit meals.
- **Meals** — name, meal slot, freeform recipe, ingredient list (name / qty /
  unit / price), and a servings count.
- **Servings scaling** — enter ingredients for a base serving size; quantities
  and prices scale proportionally to the number of people you're feeding.
- **Manual pricing** — type the price you expect to pay per ingredient; it rolls
  up into grocery totals and budget tracking.
- **Grocery list** — rolls up all ingredients across a day or week into one
  shopping list with a running total.
- **Weekly budget** — set a weekly budget (with history); track spend against it.
- **Spending chart** — weekly spend over time with the budget line overlaid;
  weeks over budget are highlighted.

## Setup

```bash
npm install
npm run dev      # http://localhost:5173
```

That's it — no environment variables or API keys needed.

## Data & privacy

All data lives in this browser's `localStorage` under the key `meal-planner:v1`.
Use **Settings → Your data** to export a JSON backup, import one, or erase
everything. Clearing browser data wipes it, so back up before you do.

## Tech

React + Vite + Tailwind CSS + Recharts. No server.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
