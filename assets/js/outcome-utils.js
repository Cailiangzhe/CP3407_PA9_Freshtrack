(function createOutcomeUtils(root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FreshTrackOutcomes = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function outcomeUtilsFactory() {
  const SUPPORTED_OUTCOMES = ["Eaten", "Expired", "Discarded", "Donated"];

  // Checks whether a selected outcome is supported by US11.
  function isValidOutcome(outcome) {
    return SUPPORTED_OUTCOMES.includes(outcome);
  }

  // Returns only outcome records owned by the current user, newest first.
  function getUserOutcomes(outcomes, userId) {
    if (!Array.isArray(outcomes) || !userId) return [];
    return outcomes
      .filter((outcome) => outcome.userId === userId)
      .sort((firstOutcome, secondOutcome) => secondOutcome.recordedAt.localeCompare(firstOutcome.recordedAt));
  }

  // Records a valid outcome and removes the completed food from the active pantry.
  function recordFoodOutcome(foods, outcomes, foodId, userId, outcome, createId, recordedAt) {
    const safeFoods = Array.isArray(foods) ? foods : [];
    const safeOutcomes = Array.isArray(outcomes) ? outcomes : [];
    const food = safeFoods.find((item) => item.id === foodId && item.userId === userId);

    if (!food || !isValidOutcome(outcome)) {
      return { recorded: false, foods: safeFoods, outcomes: safeOutcomes };
    }

    const outcomeRecord = {
      id: createId("outcome"),
      userId,
      foodId: food.id,
      foodName: food.name,
      outcome,
      recordedAt
    };

    return {
      recorded: true,
      foods: safeFoods.filter((item) => !(item.id === foodId && item.userId === userId)),
      outcomes: [...safeOutcomes, outcomeRecord]
    };
  }

  return {
    getUserOutcomes,
    isValidOutcome,
    recordFoodOutcome,
    SUPPORTED_OUTCOMES
  };
});
