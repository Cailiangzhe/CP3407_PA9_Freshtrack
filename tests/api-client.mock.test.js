const test = require("node:test");
const assert = require("node:assert/strict");
const { createApiClient } = require("../assets/js/api.js");

// Creates a minimal successful fetch response for API-client unit tests.
function createResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body
  };
}

test("Authentication API sends login credentials as JSON", async (context) => {
  const fetchMock = context.mock.fn(async () => createResponse({ success: true }));
  const api = createApiClient(fetchMock);

  await api.login("mia@example.com", "Demo123!");

  assert.equal(fetchMock.mock.callCount(), 1);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/auth/login");
  assert.deepEqual(fetchMock.mock.calls[0].arguments[1], {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "mia@example.com", password: "Demo123!" })
  });
});

test("Authentication API exposes a safe server error message", async (context) => {
  const fetchMock = context.mock.fn(async () => createResponse(
    { success: false, message: "Invalid email or password." },
    401
  ));
  const api = createApiClient(fetchMock);

  await assert.rejects(
    api.login("mia@example.com", "WrongPassword"),
    (error) => error.status === 401 && error.message === "Invalid email or password."
  );
});

test("Authentication API retrieves the current Flask session", async (context) => {
  const sessionResult = {
    authenticated: true,
    user: { id: "user_mia", name: "Mia", email: "mia@example.com", role: "user" }
  };
  const fetchMock = context.mock.fn(async () => createResponse(sessionResult));
  const api = createApiClient(fetchMock);

  const result = await api.getSession();

  assert.deepEqual(result, sessionResult);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/auth/session");
  assert.equal(fetchMock.mock.calls[0].arguments[1].credentials, "same-origin");
});

test("Pantry API retrieves the authenticated user's food records", async (context) => {
  const foods = [{ id: "food_milk", userId: "user_mia", name: "Milk" }];
  const fetchMock = context.mock.fn(async () => createResponse({ foods }));
  const api = createApiClient(fetchMock);

  const result = await api.getFoods();

  assert.deepEqual(result.foods, foods);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/foods");
  assert.equal(fetchMock.mock.calls[0].arguments[1].credentials, "same-origin");
});

test("Pantry API sends food data as JSON when creating a record", async (context) => {
  const food = {
    name: "Milk",
    category: "Dairy",
    quantity: "1",
    purchaseDate: "2026-07-20",
    expiryDate: "2026-07-27",
    price: "3.50"
  };
  const fetchMock = context.mock.fn(async () => createResponse({ success: true }, 201));
  const api = createApiClient(fetchMock);

  await api.createFood(food);

  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/foods");
  assert.deepEqual(fetchMock.mock.calls[0].arguments[1], {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(food)
  });
});

test("Pantry API targets the selected record for update and delete", async (context) => {
  const fetchMock = context.mock.fn(async () => createResponse({ success: true }));
  const api = createApiClient(fetchMock);

  await api.updateFood("food/milk", { name: "Fresh Milk" });
  await api.deleteFood("food/milk");

  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/foods/food%2Fmilk");
  assert.equal(fetchMock.mock.calls[0].arguments[1].method, "PUT");
  assert.equal(fetchMock.mock.calls[1].arguments[0], "/api/foods/food%2Fmilk");
  assert.equal(fetchMock.mock.calls[1].arguments[1].method, "DELETE");
});

test("Shopping API creates and updates a private shopping item", async (context) => {
  const fetchMock = context.mock.fn(async () => createResponse({ success: true }));
  const api = createApiClient(fetchMock);

  await api.createShoppingItem("Bread");
  await api.updateShoppingItem("shop_bread", true);

  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/shopping-items");
  assert.equal(fetchMock.mock.calls[0].arguments[1].method, "POST");
  assert.equal(fetchMock.mock.calls[0].arguments[1].body, JSON.stringify({ name: "Bread" }));
  assert.equal(fetchMock.mock.calls[1].arguments[0], "/api/shopping-items/shop_bread");
  assert.equal(fetchMock.mock.calls[1].arguments[1].method, "PUT");
  assert.equal(fetchMock.mock.calls[1].arguments[1].body, JSON.stringify({ completed: true }));
});

test("Shopping API retrieves and deletes private shopping items", async (context) => {
  const fetchMock = context.mock.fn(async () => createResponse({ items: [] }));
  const api = createApiClient(fetchMock);

  await api.getShoppingItems();
  await api.deleteShoppingItem("shop_bread");

  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/shopping-items");
  assert.equal(fetchMock.mock.calls[1].arguments[0], "/api/shopping-items/shop_bread");
  assert.equal(fetchMock.mock.calls[1].arguments[1].method, "DELETE");
});

test("Food-outcome API records an outcome and retrieves history", async (context) => {
  const fetchMock = context.mock.fn(async () => createResponse({ success: true }));
  const api = createApiClient(fetchMock);

  await api.createFoodOutcome("food_milk", "Eaten");
  await api.getFoodOutcomes();

  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/food-outcomes");
  assert.equal(fetchMock.mock.calls[0].arguments[1].method, "POST");
  assert.equal(
    fetchMock.mock.calls[0].arguments[1].body,
    JSON.stringify({ foodId: "food_milk", outcome: "Eaten" })
  );
  assert.equal(fetchMock.mock.calls[1].arguments[0], "/api/food-outcomes");
});
test("Admin API retrieves the protected database-inspection snapshot", async (context) => {
  const records = { users: [], foods: [], shoppingItems: [], foodOutcomes: [] };
  const fetchMock = context.mock.fn(async () => createResponse({ success: true, records }));
  const api = createApiClient(fetchMock);

  const result = await api.getAdminRecords();

  assert.deepEqual(result.records, records);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/admin/records");
  assert.equal(fetchMock.mock.calls[0].arguments[1].credentials, "same-origin");
});
