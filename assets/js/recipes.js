const recipeUser = FreshTrackStore.getCurrentUser(FreshTrackStore.loadState());

// US10 uses a small local recipe collection to keep the prototype achievable.
const LOCAL_RECIPES = [
  {
    id: "recipe_oatmeal",
    name: "Creamy Oatmeal",
    ingredients: ["Milk", "Oats", "Banana"],
    instructions: "Warm the milk, stir in oats, and finish with sliced banana."
  },
  {
    id: "recipe_yogurt_bowl",
    name: "Apple Yogurt Bowl",
    ingredients: ["Apple", "Yogurt"],
    instructions: "Chop the apple and serve it over yogurt."
  },
  {
    id: "recipe_tomato_toast",
    name: "Tomato Toast",
    ingredients: ["Tomato", "Bread"],
    instructions: "Toast the bread and top it with sliced tomato."
  },
  {
    id: "recipe_vegetable_rice",
    name: "Vegetable Rice",
    ingredients: ["Rice", "Carrot", "Peas"],
    instructions: "Cook the vegetables and combine them with warm rice."
  },
  {
    id: "recipe_omelette",
    name: "Simple Omelette",
    ingredients: ["Eggs", "Milk", "Spinach"],
    instructions: "Whisk the eggs and milk, then cook with spinach."
  }
];

// Shares the same local recipe catalogue with the US13 shopping suggestions.
window.FreshTrackRecipeData = LOCAL_RECIPES;

// Renders local recipe suggestions matched to the current user's pantry food.
function renderRecipeSuggestions() {
  const foods = window.FreshTrackPantryData?.getFoods() || [];
  const suggestions = FreshTrackRecipes.getRecipeSuggestions(
    foods,
    recipeUser.id,
    window.FreshTrackRecipeData
  ).slice(0, 4);
  const emptyState = document.querySelector("#recipeEmptyState");

  emptyState.hidden = suggestions.length > 0;
  document.querySelector("#recipeList").innerHTML = suggestions.map((recipe) => {
    const available = recipe.matchedIngredients.map(FreshTrackStore.escapeHtml).join(", ");
    const missing = recipe.missingIngredients.map(FreshTrackStore.escapeHtml).join(", ") || "None";

    return `
      <article class="recipe-card">
        <h3>${FreshTrackStore.escapeHtml(recipe.name)}</h3>
        <p><strong>Available:</strong> ${available}</p>
        <p><strong>Still needed:</strong> ${missing}</p>
        <p>${FreshTrackStore.escapeHtml(recipe.instructions)}</p>
      </article>
    `;
  }).join("");
}

// Connects recipe suggestions to shared pantry-data changes.
function bindRecipeEvents() {
  if (!recipeUser) return;
  renderRecipeSuggestions();
  window.addEventListener("freshtrack:data-changed", renderRecipeSuggestions);
}

bindRecipeEvents();
