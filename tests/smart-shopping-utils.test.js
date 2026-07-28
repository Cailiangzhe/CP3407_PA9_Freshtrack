const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getSmartShoppingSuggestions
} = require("../assets/js/smart-shopping-utils.js");

const userId = "user_mia";
const recipes = [
  {
    id: "recipe_breakfast",
    name: "Breakfast Bowl",
    ingredients: ["Milk", "Oats", "Banana"]
  },
  {
    id: "recipe_smoothie",
    name: "Banana Smoothie",
    ingredients: ["Milk", "Banana", "Yogurt"]
  },
  {
    id: "recipe_rice",
    name: "Vegetable Rice",
    ingredients: ["Rice", "Carrot", "Peas"]
  }
];

// US13 tests define low-stock, recipe-matching, duplicate, and privacy rules.
test("US13 suggests current-user pantry food with a total quantity of one or less", () => {
  const foods = [
    { userId, name: "Milk", quantity: 1 },
    { userId, name: "Rice", quantity: 2 },
    { userId: "user_other", name: "Eggs", quantity: 1 }
  ];

  const suggestions = getSmartShoppingSuggestions(foods, [], recipes, userId);
  const lowStockNames = suggestions
    .filter((suggestion) => suggestion.type === "low-stock")
    .map((suggestion) => suggestion.name);

  assert.deepEqual(lowStockNames, ["Milk"]);
});

test("US13 totals duplicate pantry records before deciding that food is low stock", () => {
  const foods = [
    { userId, name: "Apple", quantity: 0.75 },
    { userId, name: "apple", quantity: 0.75 }
  ];

  const suggestions = getSmartShoppingSuggestions(foods, [], recipes, userId);

  assert.equal(suggestions.some((suggestion) => suggestion.name === "Apple"), false);
});

test("US13 suggests ingredients missing from recipes matched by the pantry", () => {
  const foods = [{ userId, name: "Milk", quantity: 2 }];

  const suggestions = getSmartShoppingSuggestions(foods, [], recipes, userId);
  const missingNames = suggestions
    .filter((suggestion) => suggestion.type === "recipe")
    .map((suggestion) => suggestion.name);

  assert.deepEqual(missingNames, ["Banana", "Oats", "Yogurt"]);
  assert.equal(missingNames.includes("Carrot"), false);
});

test("US13 combines a missing ingredient used by more than one matched recipe", () => {
  const foods = [{ userId, name: "Milk", quantity: 2 }];

  const bananaSuggestion = getSmartShoppingSuggestions(foods, [], recipes, userId)
    .find((suggestion) => suggestion.name === "Banana");

  assert.deepEqual(bananaSuggestion.recipeNames, ["Banana Smoothie", "Breakfast Bowl"]);
});

test("US13 excludes an item already on the active shopping list", () => {
  const foods = [{ userId, name: "Milk", quantity: 1 }];
  const shoppingItems = [
    { userId, name: "  MILK ", completed: false },
    { userId, name: "Banana", completed: false }
  ];

  const suggestionNames = getSmartShoppingSuggestions(
    foods,
    shoppingItems,
    recipes,
    userId
  ).map((suggestion) => suggestion.name);

  assert.equal(suggestionNames.includes("Milk"), false);
  assert.equal(suggestionNames.includes("Banana"), false);
});

test("US13 allows a completed shopping item to be suggested again", () => {
  const foods = [{ userId, name: "Milk", quantity: 1 }];
  const shoppingItems = [{ userId, name: "Milk", completed: true }];

  const suggestions = getSmartShoppingSuggestions(foods, shoppingItems, recipes, userId);

  assert.equal(suggestions.some((suggestion) => suggestion.name === "Milk"), true);
});

test("US13 returns no suggestions without a valid current user", () => {
  const foods = [{ userId, name: "Milk", quantity: 1 }];

  assert.deepEqual(getSmartShoppingSuggestions(foods, [], recipes, ""), []);
});
test("US13 shares recipe aliases for uncommon pantry names", () => {
  const foods = [{ userId, name: "watermalon", quantity: 2 }];
  const uncommonRecipes = [
    {
      id: "recipe_watermelon",
      name: "Watermelon Feta Salad",
      ingredients: ["Watermelon", "Feta", "Mint"]
    }
  ];

  const missingNames = getSmartShoppingSuggestions(
    foods,
    [],
    uncommonRecipes,
    userId
  )
    .filter((suggestion) => suggestion.type === "recipe")
    .map((suggestion) => suggestion.name);

  assert.deepEqual(missingNames, ["Feta", "Mint"]);
});

test("US13 includes a bounded set of missing ingredients from a matched API recipe", () => {
  const foods = [{ userId, name: "Steak", quantity: 2 }];
  const apiRecipes = [
    {
      id: "api_recipe_1",
      name: "API Beef Dish",
      ingredients: ["Beef", "Onion", "Garlic", "Cumin", "Pepper", "Salt"],
      external: true
    }
  ];

  const apiSuggestions = getSmartShoppingSuggestions(
    foods,
    [],
    apiRecipes,
    userId
  ).filter((suggestion) => suggestion.label === "API recipe ingredient");

  assert.deepEqual(
    apiSuggestions.map((suggestion) => suggestion.name),
    ["Cumin", "Garlic", "Onion", "Pepper"]
  );
  assert.equal(apiSuggestions.some((suggestion) => suggestion.name === "Salt"), false);
});
