(function createSmartShoppingUtils(root, factory) {
  const recipeUtils = typeof module === "object" && module.exports
    ? require("./recipe-utils.js")
    : root?.FreshTrackRecipes;
  const api = factory(recipeUtils);

  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FreshTrackSmartShopping = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function smartShoppingUtilsFactory(recipeUtils) {
  const DEFAULT_LOW_STOCK_THRESHOLD = 1;

  // Reuses the recipe normalizer so pantry typos and aliases behave consistently.
  function normalizeName(value) {
    if (typeof recipeUtils?.normalizeName === "function") {
      return recipeUtils.normalizeName(value);
    }

    return String(value || "").trim().toLowerCase();
  }

  // Produces a concise quantity label for the low-stock explanation.
  function formatQuantity(value) {
    return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
  }

  // Aggregates duplicate current-user pantry records by their normalized food name.
  function getPantryTotals(foods, userId) {
    const totals = new Map();

    for (const food of Array.isArray(foods) ? foods : []) {
      if (food.userId !== userId) continue;
      const normalizedName = normalizeName(food.name);
      if (!normalizedName) continue;

      const parsedQuantity = Number(food.quantity);
      const quantity = Number.isFinite(parsedQuantity) ? Math.max(0, parsedQuantity) : 0;
      const current = totals.get(normalizedName) || {
        name: String(food.name).trim(),
        quantity: 0
      };
      current.quantity += quantity;
      totals.set(normalizedName, current);
    }

    return totals;
  }

  // Returns names already present on the current user's incomplete shopping list.
  function getActiveShoppingNames(items, userId) {
    return new Set(
      (Array.isArray(items) ? items : [])
        .filter((item) => item.userId === userId && !item.completed)
        .map((item) => normalizeName(item.name))
        .filter(Boolean)
    );
  }

  // Builds low-stock and matched-recipe suggestions without repeating active list items.
  function getSmartShoppingSuggestions(
    foods,
    shoppingItems,
    recipes,
    userId,
    lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD
  ) {
    if (!userId) return [];

    const pantryTotals = getPantryTotals(foods, userId);
    const activeShoppingNames = getActiveShoppingNames(shoppingItems, userId);
    const lowStockSuggestions = [];

    for (const [normalizedName, pantryItem] of pantryTotals) {
      if (
        pantryItem.quantity <= lowStockThreshold
        && !activeShoppingNames.has(normalizedName)
      ) {
        lowStockSuggestions.push({
          key: `low-stock:${normalizedName}`,
          name: pantryItem.name,
          type: "low-stock",
          label: "Low stock",
          reason: `Only ${formatQuantity(pantryItem.quantity)} left in pantry.`,
          recipeNames: []
        });
      }
    }

    const recipeSuggestions = new Map();
    for (const recipe of Array.isArray(recipes) ? recipes : []) {
      const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
      const hasPantryMatch = ingredients.some((ingredient) => {
        return pantryTotals.has(normalizeName(ingredient));
      });
      if (!hasPantryMatch) continue;

      const missingIngredients = ingredients.filter((ingredient) => {
        return !pantryTotals.has(normalizeName(ingredient));
      });
      const suggestionIngredients = recipe.external
        ? missingIngredients.slice(0, 4)
        : missingIngredients;

      for (const ingredient of suggestionIngredients) {
        const normalizedName = normalizeName(ingredient);
        if (!normalizedName || activeShoppingNames.has(normalizedName)) continue;

        const suggestion = recipeSuggestions.get(normalizedName) || {
          key: `recipe:${normalizedName}`,
          name: String(ingredient).trim(),
          type: "recipe",
          label: recipe.external ? "API recipe ingredient" : "Recipe ingredient",
          recipeNames: new Set(),
          includesApiRecipe: false
        };
        suggestion.includesApiRecipe = suggestion.includesApiRecipe || Boolean(recipe.external);
        if (suggestion.includesApiRecipe) suggestion.label = "API recipe ingredient";
        suggestion.recipeNames.add(String(recipe.name || "Recipe").trim());
        recipeSuggestions.set(normalizedName, suggestion);
      }
    }

    const completedRecipeSuggestions = [...recipeSuggestions.values()].map((suggestion) => {
      const recipeNames = [...suggestion.recipeNames].sort((firstName, secondName) => {
        return firstName.localeCompare(secondName);
      });
      return {
        ...suggestion,
        recipeNames,
        reason: `Needed for ${recipeNames.join(", ")}.`
      };
    });

    lowStockSuggestions.sort((firstSuggestion, secondSuggestion) => {
      return firstSuggestion.name.localeCompare(secondSuggestion.name);
    });
    completedRecipeSuggestions.sort((firstSuggestion, secondSuggestion) => {
      return secondSuggestion.recipeNames.length - firstSuggestion.recipeNames.length
        || firstSuggestion.name.localeCompare(secondSuggestion.name);
    });

    return [...lowStockSuggestions, ...completedRecipeSuggestions];
  }

  return {
    DEFAULT_LOW_STOCK_THRESHOLD,
    getSmartShoppingSuggestions
  };
});
