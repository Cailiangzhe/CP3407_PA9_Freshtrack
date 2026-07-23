(function createPantryUtils(root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }

  if (root) {
    root.FreshTrackPantry = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function pantryUtilsFactory() {
  const MILLISECONDS_PER_DAY = 86400000;

  // Converts a valid YYYY-MM-DD value into a UTC day number for reliable comparisons.
  function toUtcDayNumber(value) {
    const [year, month, day] = value.split("-").map(Number);
    return Date.UTC(year, month - 1, day) / MILLISECONDS_PER_DAY;
  }

  // Checks that a value represents a real calendar date in YYYY-MM-DD format.
  function isValidDateString(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1
      && date.getUTCDate() === day;
  }

  // Returns whole calendar days until expiry, or null for an invalid date.
  function getDaysUntilExpiry(expiryDate, referenceDate = new Date()) {
    if (!isValidDateString(expiryDate)) return null;

    const todayDayNumber = Date.UTC(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    ) / MILLISECONDS_PER_DAY;
    return toUtcDayNumber(expiryDate) - todayDayNumber;
  }

  // Validates all fields required to create or update a pantry record.
  function validateFoodData(data) {
    if (!data || !String(data.name || "").trim() || !String(data.category || "").trim()) {
      return { valid: false, message: "Please complete all required fields." };
    }

    if (!Number.isFinite(Number(data.quantity)) || Number(data.quantity) < 1) {
      return { valid: false, message: "Quantity must be at least 1." };
    }

    if (!Number.isFinite(Number(data.price)) || Number(data.price) < 0) {
      return { valid: false, message: "Price cannot be negative." };
    }

    if (!isValidDateString(data.purchaseDate) || !isValidDateString(data.expiryDate)) {
      return { valid: false, message: "Please use YYYY-MM-DD date format." };
    }

    if (toUtcDayNumber(data.expiryDate) < toUtcDayNumber(data.purchaseDate)) {
      return { valid: false, message: "Expiry date cannot be before purchase date." };
    }

    return { valid: true, message: "" };
  }

  // Calculates the expiry-risk label from an expiry date and a reference date.
  function getExpiryRisk(expiryDate, referenceDate = new Date()) {
    const daysUntilExpiry = getDaysUntilExpiry(expiryDate, referenceDate);
    if (daysUntilExpiry === null) return { label: "Unknown", className: "unknown" };

    if (daysUntilExpiry < 0) return { label: "Expired", className: "expired" };
    if (daysUntilExpiry <= 3) return { label: "High", className: "high" };
    if (daysUntilExpiry <= 7) return { label: "Medium", className: "medium" };
    return { label: "Low", className: "low" };
  }

  // Returns only food records owned by the supplied user.
  function getUserFoods(foods, userId) {
    if (!userId || !Array.isArray(foods)) return [];
    return foods.filter((food) => food.userId === userId);
  }

  // Returns current-user food expiring from today through the next seven days.
  function getUseSoonFoods(foods, userId, referenceDate = new Date()) {
    return getUserFoods(foods, userId)
      .filter((food) => isValidDateString(food.expiryDate))
      .filter((food) => {
        const daysUntilExpiry = getDaysUntilExpiry(food.expiryDate, referenceDate);
        return daysUntilExpiry >= 0 && daysUntilExpiry <= 7;
      })
      .sort((firstFood, secondFood) => {
        return getDaysUntilExpiry(firstFood.expiryDate, referenceDate)
          - getDaysUntilExpiry(secondFood.expiryDate, referenceDate);
      });
  }

  // Filters food records by a case-insensitive name or category search.
  function searchFoods(foods, query) {
    const normalizedQuery = String(query || "").trim().toLowerCase();
    if (!normalizedQuery) return [...foods];

    return foods.filter((food) => {
      return String(food.name || "").toLowerCase().includes(normalizedQuery)
        || String(food.category || "").toLowerCase().includes(normalizedQuery);
    });
  }

  // Builds a normalized food record while preserving identity during an update.
  function buildFoodRecord(data, userId, existingFood, createId) {
    return {
      id: existingFood?.id || createId("food"),
      userId,
      name: data.name.trim(),
      category: data.category,
      quantity: Number(data.quantity),
      purchaseDate: data.purchaseDate,
      expiryDate: data.expiryDate,
      price: Number(data.price)
    };
  }

  // Updates a record only when it belongs to the supplied user.
  function updateFoodRecord(foods, foodId, userId, data, createId) {
    let updated = false;
    const nextFoods = foods.map((food) => {
      if (food.id !== foodId || food.userId !== userId) return food;
      updated = true;
      return buildFoodRecord(data, userId, food, createId);
    });

    return { updated, foods: nextFoods };
  }

  // Deletes a record only when it belongs to the supplied user.
  function deleteFoodRecord(foods, foodId, userId) {
    const nextFoods = foods.filter((food) => !(food.id === foodId && food.userId === userId));
    return { deleted: nextFoods.length !== foods.length, foods: nextFoods };
  }

  return {
    buildFoodRecord,
    deleteFoodRecord,
    getDaysUntilExpiry,
    getExpiryRisk,
    getUseSoonFoods,
    getUserFoods,
    isValidDateString,
    searchFoods,
    updateFoodRecord,
    validateFoodData
  };
});
