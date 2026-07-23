(function createDashboardUtils(root, factory) {
  const pantryUtils = typeof module === "object" && module.exports
    ? require("./pantry-utils.js")
    : root.FreshTrackPantry;
  const api = factory(pantryUtils);

  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FreshTrackDashboard = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function dashboardUtilsFactory(pantryUtils) {
  const SUPPORTED_OUTCOMES = ["Eaten", "Expired", "Discarded", "Donated"];

  // Counts supported food outcomes while returning zero for missing categories.
  function getOutcomeCounts(outcomes) {
    const counts = Object.fromEntries(SUPPORTED_OUTCOMES.map((outcome) => [outcome, 0]));

    for (const record of Array.isArray(outcomes) ? outcomes : []) {
      if (SUPPORTED_OUTCOMES.includes(record.outcome)) counts[record.outcome] += 1;
    }
    return counts;
  }

  // Returns food expiring today through the next seven days, ordered by urgency.
  function getNearExpiryItems(foods, referenceDate = new Date()) {
    return (Array.isArray(foods) ? foods : [])
      .map((food) => ({
        ...food,
        daysRemaining: pantryUtils.getDaysUntilExpiry(food.expiryDate, referenceDate),
        risk: pantryUtils.getExpiryRisk(food.expiryDate, referenceDate)
      }))
      .filter((food) => food.daysRemaining !== null)
      .filter((food) => food.daysRemaining >= 0 && food.daysRemaining <= 7)
      .sort((firstFood, secondFood) => {
        return firstFood.daysRemaining - secondFood.daysRemaining
          || String(firstFood.name || "").localeCompare(String(secondFood.name || ""));
      });
  }

  // Builds the four summary figures and complete outcome counts for US12.
  function getDashboardSummary(foods, outcomes, referenceDate = new Date()) {
    const safeFoods = Array.isArray(foods) ? foods : [];
    const outcomeCounts = getOutcomeCounts(outcomes);
    const expiredItems = safeFoods.filter((food) => {
      const daysRemaining = pantryUtils.getDaysUntilExpiry(food.expiryDate, referenceDate);
      return daysRemaining !== null && daysRemaining < 0;
    }).length;

    return {
      totalItems: safeFoods.length,
      useSoonItems: getNearExpiryItems(safeFoods, referenceDate).length,
      expiredItems,
      wasteOutcomes: outcomeCounts.Expired + outcomeCounts.Discarded,
      outcomeCounts
    };
  }

  return {
    getDashboardSummary,
    getNearExpiryItems,
    getOutcomeCounts,
    SUPPORTED_OUTCOMES
  };
});
