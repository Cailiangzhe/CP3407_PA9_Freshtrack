(function createFreshTrackApi(root, factory) {
  const api = factory(root && root.fetch ? root.fetch.bind(root) : null);

  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FreshTrackApi = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function apiFactory(defaultFetch) {
  class ApiError extends Error {
    constructor(message, status) {
      super(message);
      this.name = "ApiError";
      this.status = status;
    }
  }

  // Builds an API client around an injected fetch function so network behaviour can be mocked in tests.
  function createApiClient(fetchImplementation = defaultFetch) {
    if (!fetchImplementation) throw new Error("A fetch implementation is required.");

    // Sends one same-origin request and converts unsuccessful responses into safe API errors.
    async function request(path, options = {}) {
      const response = await fetchImplementation(path, {
        ...options,
        credentials: "same-origin"
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new ApiError(body.message || "The request could not be completed.", response.status);
      }

      return body;
    }

    // Sends JSON to an API endpoint with the requested HTTP method.
    function sendJson(path, method, data) {
      return request(path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
    }

    // Sends JSON to an authentication endpoint.
    function postAuthentication(path, data) {
      return sendJson(path, "POST", data);
    }

    return {
      createFood: (food) => sendJson("/api/foods", "POST", food),
      createFoodOutcome: (foodId, outcome) => sendJson(
        "/api/food-outcomes",
        "POST",
        { foodId, outcome }
      ),
      createShoppingItem: (name) => sendJson("/api/shopping-items", "POST", { name }),
      deleteFood: (foodId) => request(`/api/foods/${encodeURIComponent(foodId)}`, { method: "DELETE" }),
      deleteShoppingItem: (itemId) => request(
        `/api/shopping-items/${encodeURIComponent(itemId)}`,
        { method: "DELETE" }
      ),
      getAdminRecords: () => request("/api/admin/records"),
      getFoods: () => request("/api/foods"),
      getFoodOutcomes: () => request("/api/food-outcomes"),
      getShoppingItems: () => request("/api/shopping-items"),
      getSession: () => request("/api/auth/session"),
      login: (email, password) => postAuthentication("/api/auth/login", { email, password }),
      logout: () => postAuthentication("/api/auth/logout", {}),
      register: (name, email, password) => postAuthentication("/api/auth/register", { name, email, password }),
      updateFood: (foodId, food) => sendJson(
        `/api/foods/${encodeURIComponent(foodId)}`,
        "PUT",
        food
      ),
      updateShoppingItem: (itemId, completed) => sendJson(
        `/api/shopping-items/${encodeURIComponent(itemId)}`,
        "PUT",
        { completed }
      )
    };
  }

  return {
    ApiError,
    createApiClient,
    ...(defaultFetch ? createApiClient(defaultFetch) : {})
  };
});
