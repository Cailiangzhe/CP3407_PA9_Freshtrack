const test = require("node:test");
const assert = require("node:assert/strict");
const { getRecipeSuggestions } = require("../assets/js/recipe-utils.js");

const recipes = [
  { id: "recipe_bowl", name: "Apple Milk Bowl", ingredients: ["Apple", "Milk"] },
  { id: "recipe_toast", name: "Tomato Toast", ingredients: ["Tomato", "Bread"] },
  { id: "recipe_rice", name: "Vegetable Rice", ingredients: ["Rice", "Carrot"] }
];

const pantryFoods = [
  { id: "food_1", userId: "user_a", name: "Milk" },
  { id: "food_2", userId: "user_a", name: "Apple" },
  { id: "food_3", userId: "user_a", name: "Tomato" },
  { id: "food_4", userId: "user_b", name: "Rice" }
];

// US10 tests define matching, private pantry use, and suggestion ordering.
test("US10 suggests recipes that match available current-user pantry food", () => {
  const result = getRecipeSuggestions(pantryFoods, "user_a", recipes);
  assert.deepEqual(result.map((recipe) => recipe.id), ["recipe_bowl", "recipe_toast"]);
});

test("US10 excludes recipes matched only by another user's pantry food", () => {
  const result = getRecipeSuggestions(pantryFoods, "user_a", recipes);
  assert.equal(result.some((recipe) => recipe.id === "recipe_rice"), false);
});

test("US10 orders suggestions by matched ingredients and reports missing ingredients", () => {
  const result = getRecipeSuggestions(pantryFoods, "user_a", recipes);
  assert.equal(result[0].id, "recipe_bowl");
  assert.deepEqual(result[0].matchedIngredients, ["Apple", "Milk"]);
  assert.deepEqual(result[1].missingIngredients, ["Bread"]);
});
