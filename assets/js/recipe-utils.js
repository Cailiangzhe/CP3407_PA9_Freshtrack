(function createRecipeUtils(root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FreshTrackRecipes = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function recipeUtilsFactory() {
  // Normalizes food names for case-insensitive ingredient matching.
  function normalizeName(value) {
    return String(value || "").trim().toLowerCase();
  }

  // Suggests local recipes with at least one ingredient in the current user's pantry.
  function getRecipeSuggestions(foods, userId, recipes) {
    if (!Array.isArray(foods) || !Array.isArray(recipes) || !userId) return [];

    const pantryNames = new Set(
      foods
        .filter((food) => food.userId === userId)
        .map((food) => normalizeName(food.name))
        .filter(Boolean)
    );

    return recipes
      .map((recipe) => {
        const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
        const matchedIngredients = ingredients.filter((ingredient) => pantryNames.has(normalizeName(ingredient)));
        const missingIngredients = ingredients.filter((ingredient) => !pantryNames.has(normalizeName(ingredient)));

        return {
          ...recipe,
          matchedIngredients,
          missingIngredients,
          matchedCount: matchedIngredients.length
        };
      })
      .filter((recipe) => recipe.matchedCount > 0)
      .sort((firstRecipe, secondRecipe) => {
        return secondRecipe.matchedCount - firstRecipe.matchedCount
          || firstRecipe.missingIngredients.length - secondRecipe.missingIngredients.length
          || firstRecipe.name.localeCompare(secondRecipe.name);
      });
  }

  return {
    getRecipeSuggestions
  };
});
