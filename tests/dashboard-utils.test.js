const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getDashboardSummary,
  getNearExpiryItems,
  getOutcomeCounts
} = require("../assets/js/dashboard-utils.js");

const referenceDate = new Date(2026, 6, 23);

const foods = [
  { id: "food_expired", name: "Old Milk", expiryDate: "2026-07-22" },
  { id: "food_today", name: "Yogurt", expiryDate: "2026-07-23" },
  { id: "food_soon", name: "Apple", expiryDate: "2026-07-27" },
  { id: "food_boundary", name: "Bread", expiryDate: "2026-07-30" },
  { id: "food_later", name: "Rice", expiryDate: "2026-07-31" }
];

const outcomes = [
  { outcome: "Eaten" },
  { outcome: "Eaten" },
  { outcome: "Expired" },
  { outcome: "Discarded" },
  { outcome: "Donated" }
];

// US12 tests define the figures and lists displayed by the basic dashboard.
test("US12 summarises pantry totals and expiry groups", () => {
  const summary = getDashboardSummary(foods, outcomes, referenceDate);

  assert.equal(summary.totalItems, 5);
  assert.equal(summary.useSoonItems, 3);
  assert.equal(summary.expiredItems, 1);
  assert.equal(summary.wasteOutcomes, 2);
});

test("US12 includes food expiring today through the seven-day boundary", () => {
  const items = getNearExpiryItems(foods, referenceDate);

  assert.deepEqual(items.map((food) => food.id), [
    "food_today",
    "food_soon",
    "food_boundary"
  ]);
  assert.deepEqual(items.map((food) => food.daysRemaining), [0, 4, 7]);
});

test("US12 excludes expired food and food beyond seven days from near-expiry items", () => {
  const itemIds = getNearExpiryItems(foods, referenceDate).map((food) => food.id);

  assert.equal(itemIds.includes("food_expired"), false);
  assert.equal(itemIds.includes("food_later"), false);
});

test("US12 counts every supported food outcome", () => {
  assert.deepEqual(getOutcomeCounts(outcomes), {
    Eaten: 2,
    Expired: 1,
    Discarded: 1,
    Donated: 1
  });
});

test("US12 returns zero values for an empty account", () => {
  assert.deepEqual(getDashboardSummary([], [], referenceDate), {
    totalItems: 0,
    useSoonItems: 0,
    expiredItems: 0,
    wasteOutcomes: 0,
    outcomeCounts: {
      Eaten: 0,
      Expired: 0,
      Discarded: 0,
      Donated: 0
    }
  });
  assert.deepEqual(getNearExpiryItems([], referenceDate), []);
});
