const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getUserOutcomes,
  isValidOutcome,
  recordFoodOutcome
} = require("../assets/js/outcome-utils.js");

const foods = [
  { id: "food_1", userId: "user_a", name: "Milk" },
  { id: "food_2", userId: "user_b", name: "Apple" }
];

const existingOutcomes = [{
  id: "outcome_other",
  userId: "user_b",
  foodId: "food_old",
  foodName: "Bread",
  outcome: "Eaten",
  recordedAt: "2026-07-19"
}];

// US11 tests define supported outcomes, private history, and safe pantry removal.
test("US11 accepts only the supported food outcomes", () => {
  assert.equal(isValidOutcome("Eaten"), true);
  assert.equal(isValidOutcome("Donated"), true);
  assert.equal(isValidOutcome("Unknown"), false);
});

test("US11 records an outcome and removes the current user's food from the pantry", () => {
  const result = recordFoodOutcome(
    foods,
    existingOutcomes,
    "food_1",
    "user_a",
    "Eaten",
    () => "outcome_new",
    "2026-07-20"
  );

  assert.equal(result.recorded, true);
  assert.equal(result.foods.some((food) => food.id === "food_1"), false);
  assert.equal(result.outcomes.length, 2);
  assert.deepEqual(getUserOutcomes(result.outcomes, "user_a"), [{
    id: "outcome_new",
    userId: "user_a",
    foodId: "food_1",
    foodName: "Milk",
    outcome: "Eaten",
    recordedAt: "2026-07-20"
  }]);
});

test("US11 prevents a user from recording an outcome for another user's food", () => {
  const result = recordFoodOutcome(
    foods,
    [],
    "food_2",
    "user_a",
    "Discarded",
    () => "outcome_new",
    "2026-07-20"
  );

  assert.equal(result.recorded, false);
  assert.deepEqual(result.foods, foods);
  assert.deepEqual(result.outcomes, []);
});
