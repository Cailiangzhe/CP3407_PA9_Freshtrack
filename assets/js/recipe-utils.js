(function createRecipeUtils(root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FreshTrackRecipes = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function recipeUtilsFactory() {
  const THEMEALDB_SEARCH_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
  const THEMEALDB_FILTER_URL = "https://www.themealdb.com/api/json/v1/1/filter.php?i=";
  const THEMEALDB_LOOKUP_URL = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";
  const FOOD_NAME_ALIASES = Object.freeze({
    "watermalon": "watermelon",
    "water melon": "watermelon",
    "steak": "beef",
    "steaks": "beef",
    "beef steak": "beef",
    "eggs": "egg",
    "tomatoes": "tomato",
    "potatoes": "potato",
    "mushrooms": "mushroom",
    "lentils": "lentil",
    "oats": "oat",
    "peas": "pea",
    "bananas": "banana",
    "apples": "apple",
    "carrots": "carrot",
    "cucumbers": "cucumber",
    "onions": "onion",
    "bell peppers": "bell pepper"
  });

  // Normalizes pantry and recipe names for case-insensitive matching.
  function normalizeName(value) {
    const normalized = String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, " ");

    return FOOD_NAME_ALIASES[normalized] || normalized;
  }

  // Restricts external links and images to safe HTTPS addresses.
  function getSafeHttpsUrl(value) {
    try {
      const url = new URL(String(value || "").trim());
      return url.protocol === "https:" ? url.toString() : null;
    } catch {
      return null;
    }
  }

  // Converts a TheMealDB image URL to its medium-sized variant.
  function getMediumMealImageUrl(value) {
    const safeUrl = getSafeHttpsUrl(value);
    if (!safeUrl) return null;

    const url = new URL(safeUrl);
    if (url.hostname !== "www.themealdb.com") return null;

    const normalizedUrl = safeUrl.replace(/\/$/, "");
    return /\/(small|medium|large)$/.test(normalizedUrl)
      ? normalizedUrl.replace(/\/(small|medium|large)$/, "/medium")
      : `${normalizedUrl}/medium`;
  }

  // Builds a safe TheMealDB search URL from a local recipe image query.
  function buildRecipeImageSearchUrl(query) {
    const normalizedQuery = String(query || "").trim();
    return normalizedQuery ? `${THEMEALDB_SEARCH_URL}${encodeURIComponent(normalizedQuery)}` : "";
  }

  // Builds the free single-ingredient search URL used for extra recipes.
  function buildIngredientRecipeSearchUrl(ingredient) {
    const normalizedIngredient = normalizeName(ingredient);
    return normalizedIngredient
      ? `${THEMEALDB_FILTER_URL}${encodeURIComponent(normalizedIngredient)}`
      : "";
  }

  // Builds the full recipe-detail lookup URL from a TheMealDB meal ID.
  function buildRecipeLookupUrl(mealId) {
    const normalizedId = String(mealId || "").trim();
    return normalizedId ? `${THEMEALDB_LOOKUP_URL}${encodeURIComponent(normalizedId)}` : "";
  }

  // Reads the first usable medium-sized meal image from a TheMealDB response.
  function getRecipeImageFromPayload(payload) {
    const meals = Array.isArray(payload?.meals) ? payload.meals : [];
    const mealWithImage = meals.find((meal) => getMediumMealImageUrl(meal?.strMealThumb));
    return mealWithImage ? getMediumMealImageUrl(mealWithImage.strMealThumb) : null;
  }

  // Converts a filter response into lightweight candidates for detail lookup.
  function getIngredientRecipeCandidates(payload) {
    const meals = Array.isArray(payload?.meals) ? payload.meals : [];

    return meals
      .map((meal) => ({
        externalId: String(meal?.idMeal || "").trim(),
        name: String(meal?.strMeal || "").trim(),
        imageUrl: getMediumMealImageUrl(meal?.strMealThumb)
      }))
      .filter((meal) => meal.externalId && meal.name);
  }

  // Reads up to twenty ingredient fields from a TheMealDB detail record.
  function getMealIngredients(meal) {
    const ingredients = [];

    for (let index = 1; index <= 20; index += 1) {
      const ingredient = String(meal?.[`strIngredient${index}`] || "").trim();
      if (ingredient) ingredients.push(ingredient);
    }

    return ingredients;
  }

  // Keeps external cooking instructions concise enough for a recipe card.
  function summarizeInstructions(value, maximumLength = 220) {
    const instructions = String(value || "").replace(/\s+/g, " ").trim();
    if (!instructions) return "Preparation details are available from TheMealDB.";
    if (instructions.length <= maximumLength) return instructions;

    const shortened = instructions.slice(0, maximumLength - 3).replace(/\s+\S*$/, "");
    return `${shortened}...`;
  }

  // Converts a recipe-detail response into the same shape as local recipes.
  function getExternalRecipeFromPayload(payload) {
    const meals = Array.isArray(payload?.meals) ? payload.meals : [];
    const meal = meals[0];
    const externalId = String(meal?.idMeal || "").trim();
    const name = String(meal?.strMeal || "").trim();
    const ingredients = getMealIngredients(meal);

    if (!externalId || !name || ingredients.length === 0) return null;

    return {
      id: `api_recipe_${externalId}`,
      externalId,
      name,
      imageUrl: getMediumMealImageUrl(meal.strMealThumb),
      ingredients,
      instructions: summarizeInstructions(meal.strInstructions),
      sourceUrl: getSafeHttpsUrl(meal.strSource),
      external: true
    };
  }

  // Sends a JSON request through an injectable fetch implementation.
  async function requestJson(requestUrl, fetchImplementation) {
    const request = typeof fetchImplementation === "function"
      ? fetchImplementation
      : (typeof fetch === "function" ? fetch : null);

    if (!requestUrl || !request) return null;

    const response = await request(requestUrl, {
      headers: { Accept: "application/json" }
    });
    return response?.ok ? response.json() : null;
  }

  // Fetches optional recipe artwork without changing the local recipe catalogue.
  async function fetchRecipeImage(query, fetchImplementation) {
    const payload = await requestJson(
      buildRecipeImageSearchUrl(query),
      fetchImplementation
    );
    return payload ? getRecipeImageFromPayload(payload) : null;
  }

  // Finds TheMealDB candidates that use one pantry ingredient.
  async function fetchIngredientRecipeCandidates(ingredient, fetchImplementation) {
    const payload = await requestJson(
      buildIngredientRecipeSearchUrl(ingredient),
      fetchImplementation
    );
    return payload ? getIngredientRecipeCandidates(payload) : [];
  }

  // Loads ingredients and instructions for one selected API recipe.
  async function fetchExternalRecipeDetails(mealId, fetchImplementation) {
    const payload = await requestJson(
      buildRecipeLookupUrl(mealId),
      fetchImplementation
    );
    return payload ? getExternalRecipeFromPayload(payload) : null;
  }

  // Suggests recipes with at least one ingredient in the current user's pantry.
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
    buildIngredientRecipeSearchUrl,
    buildRecipeImageSearchUrl,
    buildRecipeLookupUrl,
    fetchExternalRecipeDetails,
    fetchIngredientRecipeCandidates,
    fetchRecipeImage,
    getExternalRecipeFromPayload,
    getIngredientRecipeCandidates,
    getRecipeImageFromPayload,
    getRecipeSuggestions,
    normalizeName,
    summarizeInstructions
  };
});