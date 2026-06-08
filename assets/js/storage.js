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
    sessionUserId: null
  };

  function cloneDefaultState() {
    return JSON.parse(JSON.stringify(defaultState));
  }

  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return cloneDefaultState();

    try {
      return { ...cloneDefaultState(), ...JSON.parse(saved) };
    } catch {
      return cloneDefaultState();
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function createId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  }

  function getCurrentUser(state) {
    return state.users.find((user) => user.id === state.sessionUserId) || null;
  }

  function getCurrentUserFoods(state) {
    const user = getCurrentUser(state);
    if (!user) return [];

    // US03: Each pantry record is filtered by the logged-in user's id.
    return state.foods.filter((food) => food.userId === user.id);
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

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
