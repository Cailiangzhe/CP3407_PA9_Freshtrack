const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createShoppingItem,
  deleteShoppingItem,
  getUserShoppingItems,
  toggleShoppingItem
} = require("../assets/js/shopping-utils.js");

const shoppingItems = [
  { id: "shop_1", userId: "user_a", name: "Bread", completed: false },
  { id: "shop_2", userId: "user_b", name: "Rice", completed: false }
];

// US09 tests define shopping-item creation, privacy, and completion behavior.
test("US09 creates a trimmed shopping item for the current user", () => {
  const item = createShoppingItem("  Apples  ", "user_a", () => "shop_new");
  assert.deepEqual(item, {
    id: "shop_new",
    userId: "user_a",
    name: "Apples",
    completed: false
  });
});

test("US09 returns only the current user's shopping items", () => {
  assert.deepEqual(getUserShoppingItems(shoppingItems, "user_a").map((item) => item.id), ["shop_1"]);
});

test("US09 toggles only a shopping item owned by the current user", () => {
  const ownResult = toggleShoppingItem(shoppingItems, "shop_1", "user_a");
  const otherResult = toggleShoppingItem(shoppingItems, "shop_2", "user_a");

  assert.equal(ownResult.updated, true);
  assert.equal(ownResult.items.find((item) => item.id === "shop_1").completed, true);
  assert.equal(otherResult.updated, false);
  assert.deepEqual(otherResult.items, shoppingItems);
});

test("US09 deletes only a shopping item owned by the current user", () => {
  const ownResult = deleteShoppingItem(shoppingItems, "shop_1", "user_a");
  const otherResult = deleteShoppingItem(shoppingItems, "shop_2", "user_a");

  assert.equal(ownResult.deleted, true);
  assert.deepEqual(ownResult.items.map((item) => item.id), ["shop_2"]);
  assert.equal(otherResult.deleted, false);
  assert.deepEqual(otherResult.items, shoppingItems);
});
