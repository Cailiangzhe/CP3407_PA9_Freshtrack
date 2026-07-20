const FreshTrackStore = (() => {
  const STORAGE_KEY = "freshtrack_week3_iteration1_state";

  const defaultState = {
    users: [
      {
        id: "user_demo_mia",
        name: "Mia Household",
        email: "mia@example.com",
        password: "Demo123!"
      }
    ],
    foods: [
      {
        id: "food_demo_milk",
        userId: "user_demo_mia",
        name: "Milk",
        category: "Dairy",
        quantity: 1,
        purchaseDate: "2026-06-01",
        expiryDate: "2026-06-10",
        price: 3.50
      }
    ],
    shoppingItems: [],
    foodOutcomes: [],
    sessionUserId: null
  };

  // Creates an independent copy of the default state so the original demo data is not changed.
  function cloneDefaultState() {
    return JSON.parse(JSON.stringify(defaultState));
  }

  // Loads the saved application state, or returns the default state when no valid data exists.
  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return cloneDefaultState();

    try {
      return { ...cloneDefaultState(), ...JSON.parse(saved) };
    } catch {
      return cloneDefaultState();
    }
  }

  // Saves the complete application state in the browser's local storage.
  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // Generates a unique ID for a new user or food record using the supplied prefix.
  function createId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  }

  // Returns the currently logged-in user, or null when there is no active session.
  function getCurrentUser(state) {
    return state.users.find((user) => user.id === state.sessionUserId) || null;
  }

  // Returns only the food records owned by the currently logged-in user.
  function getCurrentUserFoods(state) {
    const user = getCurrentUser(state);
    if (!user) return [];

    // US03: Each pantry record is filtered by the logged-in user's id.
    return state.foods.filter((food) => food.userId === user.id);
  }

  // Escapes special HTML characters before user-provided values are displayed on the page.
  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  // Converts a numeric price into a dollar value with two decimal places.
  function formatMoney(value) {
    return `$${Number(value || 0).toFixed(2)}`;
  }

  return {
    createId,
    escapeHtml,
    formatMoney,
    getCurrentUser,
    getCurrentUserFoods,
    loadState,
    saveState
  };
})();
