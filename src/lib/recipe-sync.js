// When a saved recipe is edited, propagate its contents to every meal that was
// created from it. Meals created via "Start from a saved recipe" carry a
// `fromRecipeId`; those meals get the recipe's new ingredients, instructions,
// and base servings, while their own date/slot/servings/name are preserved.
// Ingredients are re-copied with fresh ids so each meal stays independent.
export function syncMealsWithRecipe(meals, recipe, makeId) {
  return (meals || []).map((m) => {
    if (m.fromRecipeId !== recipe.id) return m
    return {
      ...m,
      recipe: recipe.recipe ?? '',
      baseServings: recipe.baseServings,
      ingredients: (recipe.ingredients || []).map((ing) => ({ ...ing, id: makeId() })),
    }
  })
}
