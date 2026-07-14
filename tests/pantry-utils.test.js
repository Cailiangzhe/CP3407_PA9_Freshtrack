const test = require("node:test");
const assert = require("node:assert/strict");

// Import the pure pantry functions so they can be tested without a browser or localStorage.
const {
  buildFoodRecord,
  deleteFoodRecord,
  getExpiryRisk,
  getUseSoonFoods,
  getUserFoods,
  searchFoods,
  updateFoodRecord,
  validateFoodData
} = require("../assets/js/pantry-utils.js");

// Reuse one valid form submission as the starting point for validation and update tests.
const validFoodData = {
  name: "Milk",
  category: "Dairy",
  quantity: "2",
  purchaseDate: "2026-07-10",
  expiryDate: "2026-07-15",
  price: "3.50"
};

// Include records from two users to verify private pantry data isolation.
const foods = [
  { id: "food_1", userId: "user_a", name: "Milk", category: "Dairy" },
  { id: "food_2", userId: "user_b", name: "Apple", category: "Fruits" },
  { id: "food_3", userId: "user_a", name: "Carrot", category: "Vegetables" }
];

// Use a predictable ID generator so record-creation tests produce repeatable results.
const createId = () => "food_new";

// Use fixed dates and mixed ownership to test the US08 time window and privacy rules.
const useSoonFoods = [
  { id: "expired", userId: "user_a", name: "Old Milk", expiryDate: "2026-07-09" },
  { id: "today", userId: "user_a", name: "Yogurt", expiryDate: "2026-07-10" },
  { id: "soon", userId: "user_a", name: "Spinach", expiryDate: "2026-07-13" },
  { id: "boundary", userId: "user_a", name: "Cheese", expiryDate: "2026-07-17" },
  { id: "later", userId: "user_a", name: "Rice", expiryDate: "2026-07-18" },
  { id: "other-user", userId: "user_b", name: "Apple", expiryDate: "2026-07-11" }
];

// US03 tests confirm that pantry records remain private to the current user.
test("US03 returns pantry records belonging to the current user", () => {
  assert.deepEqual(getUserFoods(foods, "user_a").map((food) => food.id), ["food_1", "food_3"]);
});

test("US03 excludes pantry records belonging to another user", () => {
  const result = getUserFoods(foods, "user_a");
  assert.equal(result.some((food) => food.userId === "user_b"), false);
});

test("US03 associates a new food record with the current user", () => {
  const record = buildFoodRecord(validFoodData, "user_a", null, createId);
  assert.equal(record.userId, "user_a");
  assert.equal(record.id, "food_new");
});

// US04 tests cover valid food data, required fields, and date-order validation.
test("US04 accepts a food item containing valid information", () => {
  assert.deepEqual(validateFoodData(validFoodData), { valid: true, message: "" });
});

test("US04 rejects a food item when a required field is missing", () => {
  const result = validateFoodData({ ...validFoodData, name: "" });
  assert.equal(result.valid, false);
  assert.match(result.message, /required fields/i);
});

test("US04 rejects an expiry date before the purchase date", () => {
  const result = validateFoodData({ ...validFoodData, expiryDate: "2026-07-09" });
  assert.equal(result.valid, false);
  assert.match(result.message, /cannot be before/i);
});

// US05 tests verify the default pantry list and case-insensitive search results.
test("US05 returns the complete list when the search is empty", () => {
  assert.deepEqual(searchFoods(foods, ""), foods);
});

test("US05 finds an existing item by food name", () => {
  assert.deepEqual(searchFoods(foods, "milk").map((food) => food.id), ["food_1"]);
});

test("US05 returns no records when the search has no match", () => {
  assert.deepEqual(searchFoods(foods, "bread"), []);
});

// US06 tests exercise the expiry-risk thresholds using a fixed reference date.
test("US06 returns Expired for a past expiry date", () => {
  assert.equal(getExpiryRisk("2026-07-09", new Date(2026, 6, 10)).label, "Expired");
});

test("US06 returns High for food expiring within three days", () => {
  assert.equal(getExpiryRisk("2026-07-13", new Date(2026, 6, 10)).label, "High");
});

test("US06 returns Medium and Low across the risk boundary", () => {
  assert.equal(getExpiryRisk("2026-07-17", new Date(2026, 6, 10)).label, "Medium");
  assert.equal(getExpiryRisk("2026-07-18", new Date(2026, 6, 10)).label, "Low");
});

// US07 tests verify update and delete operations without allowing cross-user changes.
test("US07 updates a current-user record while preserving its identity", () => {
  const result = updateFoodRecord(foods, "food_1", "user_a", validFoodData, createId);
  const updatedFood = result.foods.find((food) => food.id === "food_1");

  assert.equal(result.updated, true);
  assert.equal(updatedFood.name, "Milk");
  assert.equal(updatedFood.quantity, 2);
  assert.equal(updatedFood.userId, "user_a");
});

test("US07 prevents a user from updating another user's record", () => {
  const result = updateFoodRecord(foods, "food_2", "user_a", validFoodData, createId);
  assert.equal(result.updated, false);
  assert.deepEqual(result.foods, foods);
});

test("US07 deletes only the selected record owned by the current user", () => {
  const result = deleteFoodRecord(foods, "food_1", "user_a");

  assert.equal(result.deleted, true);
  assert.equal(result.foods.some((food) => food.id === "food_1"), false);
  assert.equal(result.foods.some((food) => food.id === "food_2"), true);
});

// US08 tests define the use-soon date range, ordering, and user-data isolation.
test("US08 includes current-user food expiring today or within seven days", () => {
  const result = getUseSoonFoods(useSoonFoods, "user_a", new Date(2026, 6, 10));
  assert.deepEqual(result.map((food) => food.id), ["today", "soon", "boundary"]);
});

test("US08 excludes expired food and food expiring after seven days", () => {
  const result = getUseSoonFoods(useSoonFoods, "user_a", new Date(2026, 6, 10));
  assert.equal(result.some((food) => food.id === "expired"), false);
  assert.equal(result.some((food) => food.id === "later"), false);
});

test("US08 orders food by expiry date and excludes another user's records", () => {
  const result = getUseSoonFoods(useSoonFoods, "user_a", new Date(2026, 6, 10));
  assert.deepEqual(result.map((food) => food.expiryDate), ["2026-07-10", "2026-07-13", "2026-07-17"]);
  assert.equal(result.some((food) => food.userId === "user_b"), false);
});
