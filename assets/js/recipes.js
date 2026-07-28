const recipeUser = FreshTrackStore.getCurrentUser(FreshTrackStore.loadState());
const RECIPE_FALLBACK_IMAGE = "assets/images/fresh-pantry.jpg";
const MAX_LOCAL_SUGGESTIONS = 4;
const MAX_API_INGREDIENTS = 8;
const MAX_API_SUGGESTIONS = 4;
const recipeImageRequests = new Map();
const ingredientRecipeRequests = new Map();
const externalRecipeDetailRequests = new Map();
let recipeRenderVersion = 0;

// US10 keeps fifteen local recipes available even when the external API is offline.
const LOCAL_RECIPES = [
  {
    id: "recipe_oatmeal",
    name: "Creamy Oatmeal",
    imageQuery: "Oatmeal",
    ingredients: ["Milk", "Oats", "Banana"],
    instructions: "Warm the milk, stir in oats, and finish with sliced banana."
  },
  {
    id: "recipe_yogurt_bowl",
    name: "Apple Yogurt Bowl",
    imageQuery: "Yogurt",
    ingredients: ["Apple", "Yogurt"],
    instructions: "Chop the apple and serve it over yogurt."
  },
  {
    id: "recipe_tomato_toast",
    name: "Tomato Toast",
    imageQuery: "Toast",
    ingredients: ["Tomato", "Bread"],
    instructions: "Toast the bread and top it with sliced tomato."
  },
  {
    id: "recipe_vegetable_rice",
    name: "Vegetable Rice",
    imageQuery: "Vegetable Rice",
    ingredients: ["Rice", "Carrot", "Peas"],
    instructions: "Cook the vegetables and combine them with warm rice."
  },
  {
    id: "recipe_omelette",
    name: "Simple Omelette",
    imageQuery: "Omelette",
    ingredients: ["Eggs", "Milk", "Spinach"],
    instructions: "Whisk the eggs and milk, then cook with spinach."
  },
  {
    id: "recipe_watermelon_salad",
    name: "Watermelon Feta Salad",
    imageQuery: "Watermelon Salad",
    ingredients: ["Watermelon", "Feta", "Mint"],
    instructions: "Cube the watermelon and feta, then finish with fresh mint."
  },
  {
    id: "recipe_garlic_steak",
    name: "Garlic Butter Steak",
    imageQuery: "Beef",
    ingredients: ["Steak", "Garlic", "Butter"],
    instructions: "Sear the steak and baste it with garlic butter before resting."
  },
  {
    id: "recipe_chicken_stir_fry",
    name: "Chicken Stir Fry",
    imageQuery: "Chicken",
    ingredients: ["Chicken", "Bell Pepper", "Onion", "Soy Sauce"],
    instructions: "Stir-fry the chicken and vegetables, then season with soy sauce."
  },
  {
    id: "recipe_tuna_pasta",
    name: "Tuna Tomato Pasta",
    imageQuery: "Tuna Pasta",
    ingredients: ["Tuna", "Pasta", "Tomato"],
    instructions: "Toss warm pasta with tuna and a quick tomato sauce."
  },
  {
    id: "recipe_potato_soup",
    name: "Creamy Potato Soup",
    imageQuery: "Potato Soup",
    ingredients: ["Potato", "Milk", "Onion"],
    instructions: "Simmer the potato and onion until soft, then blend with milk."
  },
  {
    id: "recipe_avocado_toast",
    name: "Avocado Egg Toast",
    imageQuery: "Avocado Toast",
    ingredients: ["Avocado", "Bread", "Eggs"],
    instructions: "Spread avocado over toast and top it with a cooked egg."
  },
  {
    id: "recipe_banana_smoothie",
    name: "Banana Yogurt Smoothie",
    imageQuery: "Banana",
    ingredients: ["Banana", "Milk", "Yogurt"],
    instructions: "Blend banana, milk, and yogurt until smooth."
  },
  {
    id: "recipe_mushroom_pasta",
    name: "Garlic Mushroom Pasta",
    imageQuery: "Mushroom Pasta",
    ingredients: ["Mushroom", "Pasta", "Garlic"],
    instructions: "Cook the mushrooms with garlic and fold them through warm pasta."
  },
  {
    id: "recipe_lentil_soup",
    name: "Lentil Carrot Soup",
    imageQuery: "Lentil Soup",
    ingredients: ["Lentils", "Carrot", "Onion"],
    instructions: "Simmer lentils, carrot, and onion until tender and well seasoned."
  },
  {
    id: "recipe_cucumber_salad",
    name: "Cucumber Tomato Salad",
    imageQuery: "Cucumber Salad",
    ingredients: ["Cucumber", "Tomato", "Onion"],
    instructions: "Slice the vegetables and toss them with a light dressing."
  }
];

// Shares local and currently matched API recipes with US13 shopping suggestions.
let publishedExternalRecipeSignature = "";
window.FreshTrackRecipeData = LOCAL_RECIPES;

function publishSharedRecipeData(externalRecipes = []) {
  const recipesById = new Map(
    [...LOCAL_RECIPES, ...externalRecipes].map((recipe) => [recipe.id, recipe])
  );
  const signature = externalRecipes
    .map((recipe) => recipe.id)
    .sort()
    .join(",");

  window.FreshTrackRecipeData = [...recipesById.values()];
  if (signature !== publishedExternalRecipeSignature) {
    publishedExternalRecipeSignature = signature;
    window.dispatchEvent(new Event("freshtrack:recipes-changed"));
  }
}

// Returns the browser fetch function without exposing any private API key.
function getFetchImplementation() {
  return typeof window.fetch === "function" ? window.fetch.bind(window) : null;
}

// Reuses each image request so pantry updates do not repeatedly call the external API.
function getRecipeImageRequest(recipe) {
  if (recipe.imageUrl) return Promise.resolve(recipe.imageUrl);

  const imageQuery = String(recipe.imageQuery || recipe.name || "").trim();
  if (!recipeImageRequests.has(imageQuery)) {
    const request = FreshTrackRecipes.fetchRecipeImage(
      imageQuery,
      getFetchImplementation()
    ).catch(() => null);
    recipeImageRequests.set(imageQuery, request);
  }

  return recipeImageRequests.get(imageQuery);
}

// Replaces the local placeholder only when TheMealDB returns a usable image.
function loadRecipeCardImage(image, recipe) {
  image.addEventListener("error", () => {
    if (!image.src.endsWith(RECIPE_FALLBACK_IMAGE)) image.src = RECIPE_FALLBACK_IMAGE;
  }, { once: true });

  getRecipeImageRequest(recipe).then((imageUrl) => {
    if (image.isConnected && imageUrl) image.src = imageUrl;
  });
}

// Connects rendered recipe cards with their matching image requests.
function loadRecipeCardImages(suggestions) {
  document.querySelectorAll("#recipeList .recipe-card-image").forEach((image, index) => {
    const recipe = suggestions[index];
    if (recipe) loadRecipeCardImage(image, recipe);
  });
}

// Keeps ingredient searches cached for the current page session.
function getIngredientRecipeRequest(ingredient) {
  if (!ingredientRecipeRequests.has(ingredient)) {
    const request = FreshTrackRecipes.fetchIngredientRecipeCandidates(
      ingredient,
      getFetchImplementation()
    ).catch(() => []);
    ingredientRecipeRequests.set(ingredient, request);
  }

  return ingredientRecipeRequests.get(ingredient);
}

// Keeps full external recipe lookups cached by their TheMealDB ID.
function getExternalRecipeDetailRequest(externalId) {
  if (!externalRecipeDetailRequests.has(externalId)) {
    const request = FreshTrackRecipes.fetchExternalRecipeDetails(
      externalId,
      getFetchImplementation()
    ).catch(() => null);
    externalRecipeDetailRequests.set(externalId, request);
  }

  return externalRecipeDetailRequests.get(externalId);
}

// Selects a bounded set of unique current-user pantry ingredients for API calls.
function getPantryIngredientQueries(foods) {
  const queries = [];
  const seen = new Set();

  foods
    .filter((food) => food.userId === recipeUser.id)
    .forEach((food) => {
      const query = FreshTrackRecipes.normalizeName(food.name);
      if (query && !seen.has(query) && queries.length < MAX_API_INGREDIENTS) {
        seen.add(query);
        queries.push(query);
      }
    });

  return queries;
}

// Loads one distinct external recipe for each selected pantry ingredient.
async function getExternalRecipeSuggestions(foods, localSuggestions) {
  const ingredientQueries = getPantryIngredientQueries(foods);
  if (ingredientQueries.length === 0) return [];

  const candidateGroups = await Promise.all(
    ingredientQueries.map((ingredient) => getIngredientRecipeRequest(ingredient))
  );
  const localNames = new Set(
    localSuggestions.map((recipe) => FreshTrackRecipes.normalizeName(recipe.name))
  );
  const selectedCandidates = [];
  const selectedIds = new Set();

  for (const candidates of candidateGroups) {
    const candidate = candidates.find((item) => {
      return !selectedIds.has(item.externalId)
        && !localNames.has(FreshTrackRecipes.normalizeName(item.name));
    });

    if (candidate) {
      selectedIds.add(candidate.externalId);
      selectedCandidates.push(candidate);
    }

    if (selectedCandidates.length >= MAX_API_SUGGESTIONS) break;
  }

  const detailedRecipes = await Promise.all(
    selectedCandidates.map(async (candidate) => {
      const recipe = await getExternalRecipeDetailRequest(candidate.externalId);
      return recipe
        ? { ...recipe, imageUrl: recipe.imageUrl || candidate.imageUrl }
        : null;
    })
  );

  return FreshTrackRecipes.getRecipeSuggestions(
    foods,
    recipeUser.id,
    detailedRecipes.filter(Boolean)
  ).slice(0, MAX_API_SUGGESTIONS);
}

// Keeps long external ingredient lists readable inside a compact card.
function formatMissingIngredients(ingredients) {
  const visibleIngredients = ingredients.slice(0, 4)
    .map(FreshTrackStore.escapeHtml);
  const additionalCount = ingredients.length - visibleIngredients.length;
  const suffix = additionalCount > 0 ? ` +${additionalCount} more` : "";
  return visibleIngredients.join(", ") + suffix || "None";
}

// Renders local and external recipes using one consistent card design.
function renderRecipeCards(suggestions, emptyMessage) {
  const emptyState = document.querySelector("#recipeEmptyState");
  emptyState.textContent = emptyMessage;
  emptyState.hidden = suggestions.length > 0;

  document.querySelector("#recipeList").innerHTML = suggestions.map((recipe) => {
    const available = recipe.matchedIngredients
      .map(FreshTrackStore.escapeHtml)
      .join(", ");
    const missing = formatMissingIngredients(recipe.missingIngredients);
    const imageSource = FreshTrackStore.escapeHtml(
      recipe.imageUrl || RECIPE_FALLBACK_IMAGE
    );
    const sourceBadge = recipe.external
      ? '<span class="recipe-source-badge">TheMealDB</span>'
      : "";
    const sourceLink = recipe.sourceUrl
      ? `<a class="recipe-source-link" href="${FreshTrackStore.escapeHtml(recipe.sourceUrl)}" target="_blank" rel="noopener noreferrer">View full recipe</a>`
      : "";

    return `
      <article class="recipe-card">
        <img
          class="recipe-card-image"
          src="${imageSource}"
          alt="${FreshTrackStore.escapeHtml(recipe.name)} recipe"
          loading="lazy"
        >
        <div class="recipe-card-title-row">
          <h3>${FreshTrackStore.escapeHtml(recipe.name)}</h3>
          ${sourceBadge}
        </div>
        <p><strong>Available:</strong> ${available}</p>
        <p><strong>Still needed:</strong> ${missing}</p>
        <p>${FreshTrackStore.escapeHtml(recipe.instructions)}</p>
        ${sourceLink}
      </article>
    `;
  }).join("");

  loadRecipeCardImages(suggestions);
}

// Shows local results immediately, then appends current API results asynchronously.
function renderRecipeSuggestions() {
  const renderVersion = ++recipeRenderVersion;
  const foods = window.FreshTrackPantryData?.getFoods() || [];
  const localSuggestions = FreshTrackRecipes.getRecipeSuggestions(
    foods,
    recipeUser.id,
    LOCAL_RECIPES
  ).slice(0, MAX_LOCAL_SUGGESTIONS);
  const hasCurrentUserFoods = foods.some((food) => food.userId === recipeUser.id);

  publishSharedRecipeData([]);
  renderRecipeCards(
    localSuggestions,
    hasCurrentUserFoods
      ? "Looking for additional recipe suggestions..."
      : "Add matching pantry food to see recipe suggestions."
  );

  if (!hasCurrentUserFoods) return;

  getExternalRecipeSuggestions(foods, localSuggestions).then((externalSuggestions) => {
    if (renderVersion !== recipeRenderVersion) return;

    const localNames = new Set(
      localSuggestions.map((recipe) => FreshTrackRecipes.normalizeName(recipe.name))
    );
    const distinctExternalSuggestions = externalSuggestions.filter((recipe) => {
      return !localNames.has(FreshTrackRecipes.normalizeName(recipe.name));
    });
    const combinedSuggestions = [
      ...localSuggestions,
      ...distinctExternalSuggestions
    ];

    publishSharedRecipeData(distinctExternalSuggestions);
    renderRecipeCards(
      combinedSuggestions,
      "No recipe suggestions were found for these pantry foods."
    );
  }).catch(() => {
    if (renderVersion === recipeRenderVersion) {
      renderRecipeCards(
        localSuggestions,
        "No recipe suggestions were found for these pantry foods."
      );
    }
  });
}

// Connects recipe suggestions to shared pantry-data changes.
function bindRecipeEvents() {
  if (!recipeUser) return;
  renderRecipeSuggestions();
  window.addEventListener("freshtrack:data-changed", renderRecipeSuggestions);
}

bindRecipeEvents();
