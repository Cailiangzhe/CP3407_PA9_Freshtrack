const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  buildIngredientRecipeSearchUrl,
  buildRecipeImageSearchUrl,
  buildRecipeLookupUrl,
  fetchExternalRecipeDetails,
  fetchIngredientRecipeCandidates,
  fetchRecipeImage,
  getExternalRecipeFromPayload,
  getIngredientRecipeCandidates,
  getRecipeImageFromPayload,
  getRecipeSuggestions
} = require("../assets/js/recipe-utils.js");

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
// Recipe image tests keep the external response optional and verify the local fallback contract.
test("Recipe image search safely encodes the configured meal name", () => {
  assert.equal(
    buildRecipeImageSearchUrl("Vegetable Rice"),
    "https://www.themealdb.com/api/json/v1/1/search.php?s=Vegetable%20Rice"
  );
  assert.equal(buildRecipeImageSearchUrl("  "), "");
});

test("Recipe image response selects a medium TheMealDB thumbnail", () => {
  const payload = {
    meals: [
      { strMealThumb: "https://www.themealdb.com/images/media/meals/example.jpg" }
    ]
  };

  assert.equal(
    getRecipeImageFromPayload(payload),
    "https://www.themealdb.com/images/media/meals/example.jpg/medium"
  );
  assert.equal(getRecipeImageFromPayload({ meals: null }), null);
});

test("Recipe image request uses the configured query and returns the thumbnail", async () => {
  const requests = [];
  const mockFetch = async (url, options) => {
    requests.push({ url, options });
    return {
      ok: true,
      json: async () => ({
        meals: [
          { strMealThumb: "https://www.themealdb.com/images/media/meals/omelette.jpg" }
        ]
      })
    };
  };

  const imageUrl = await fetchRecipeImage("Omelette", mockFetch);

  assert.equal(requests.length, 1);
  assert.equal(
    requests[0].url,
    "https://www.themealdb.com/api/json/v1/1/search.php?s=Omelette"
  );
  assert.equal(requests[0].options.headers.Accept, "application/json");
  assert.equal(
    imageUrl,
    "https://www.themealdb.com/images/media/meals/omelette.jpg/medium"
  );
});

test("Recipe image request returns no image when the API response is unsuccessful", async () => {
  const imageUrl = await fetchRecipeImage("Oatmeal", async () => ({ ok: false }));
  assert.equal(imageUrl, null);
});
// The expanded offline catalogue keeps recipe suggestions useful without network access.
test("Local recipe catalogue contains fifteen fallback recipes", () => {
  const recipeScript = fs.readFileSync(
    path.resolve(__dirname, "../assets/js/recipes.js"),
    "utf8"
  );
  const localRecipeIds = recipeScript.match(/id:\s*"recipe_[^"]+"/g) || [];

  assert.equal(localRecipeIds.length, 15);
  assert.match(recipeScript, /name: "Watermelon Feta Salad"/);
  assert.match(recipeScript, /name: "Garlic Butter Steak"/);
});

test("Local recipe matching handles a watermelon typo and steak alias", () => {
  const rareRecipes = [
    {
      id: "recipe_watermelon",
      name: "Watermelon Feta Salad",
      ingredients: ["Watermelon", "Feta"]
    },
    {
      id: "recipe_steak",
      name: "Garlic Butter Steak",
      ingredients: ["Steak", "Garlic"]
    }
  ];
  const rareFoods = [
    { id: "food_rare_1", userId: "user_a", name: "watermalon" },
    { id: "food_rare_2", userId: "user_a", name: "steak" }
  ];

  const result = getRecipeSuggestions(rareFoods, "user_a", rareRecipes);
  assert.deepEqual(
    result.map((recipe) => recipe.name).sort(),
    ["Garlic Butter Steak", "Watermelon Feta Salad"]
  );
});

test("Ingredient search and recipe lookup URLs use normalized values", () => {
  assert.equal(
    buildIngredientRecipeSearchUrl("Beef Steak"),
    "https://www.themealdb.com/api/json/v1/1/filter.php?i=beef"
  );
  assert.equal(
    buildIngredientRecipeSearchUrl("watermalon"),
    "https://www.themealdb.com/api/json/v1/1/filter.php?i=watermelon"
  );
  assert.equal(
    buildRecipeLookupUrl("52977"),
    "https://www.themealdb.com/api/json/v1/1/lookup.php?i=52977"
  );
});

test("Ingredient filter response becomes usable external recipe candidates", () => {
  const candidates = getIngredientRecipeCandidates({
    meals: [
      {
        idMeal: "52977",
        strMeal: "Corba",
        strMealThumb: "https://www.themealdb.com/images/media/meals/example.jpg"
      }
    ]
  });

  assert.deepEqual(candidates, [
    {
      externalId: "52977",
      name: "Corba",
      imageUrl: "https://www.themealdb.com/images/media/meals/example.jpg/medium"
    }
  ]);
  assert.deepEqual(getIngredientRecipeCandidates({ meals: null }), []);
});

test("Recipe lookup response includes ingredients, concise instructions, and source", () => {
  const recipe = getExternalRecipeFromPayload({
    meals: [
      {
        idMeal: "52977",
        strMeal: "Beef and Mustard Pie",
        strMealThumb: "https://www.themealdb.com/images/media/meals/beef.jpg",
        strIngredient1: "Beef",
        strIngredient2: "Mustard",
        strIngredient3: "",
        strInstructions: "Cook the beef slowly. Add mustard and finish the pie.",
        strSource: "https://example.com/beef-pie"
      }
    ]
  });

  assert.equal(recipe.id, "api_recipe_52977");
  assert.equal(recipe.external, true);
  assert.deepEqual(recipe.ingredients, ["Beef", "Mustard"]);
  assert.equal(recipe.imageUrl, "https://www.themealdb.com/images/media/meals/beef.jpg/medium");
  assert.equal(recipe.sourceUrl, "https://example.com/beef-pie");
});

test("External recipe requests use filter and lookup endpoints", async () => {
  const requests = [];
  const mockFetch = async (url) => {
    requests.push(url);

    if (url.includes("filter.php")) {
      return {
        ok: true,
        json: async () => ({
          meals: [
            {
              idMeal: "52977",
              strMeal: "Beef Pie",
              strMealThumb: "https://www.themealdb.com/images/media/meals/beef.jpg"
            }
          ]
        })
      };
    }

    return {
      ok: true,
      json: async () => ({
        meals: [
          {
            idMeal: "52977",
            strMeal: "Beef Pie",
            strMealThumb: "https://www.themealdb.com/images/media/meals/beef.jpg",
            strIngredient1: "Beef",
            strInstructions: "Cook the filling and bake the pie."
          }
        ]
      })
    };
  };

  const candidates = await fetchIngredientRecipeCandidates("steak", mockFetch);
  const recipe = await fetchExternalRecipeDetails(candidates[0].externalId, mockFetch);

  assert.equal(requests[0], "https://www.themealdb.com/api/json/v1/1/filter.php?i=beef");
  assert.equal(requests[1], "https://www.themealdb.com/api/json/v1/1/lookup.php?i=52977");
  assert.equal(recipe.name, "Beef Pie");
});

test("External recipe requests fail safely when TheMealDB is unavailable", async () => {
  const failedFetch = async () => ({ ok: false });

  assert.deepEqual(
    await fetchIngredientRecipeCandidates("chicken", failedFetch),
    []
  );
  assert.equal(await fetchExternalRecipeDetails("52977", failedFetch), null);
});
