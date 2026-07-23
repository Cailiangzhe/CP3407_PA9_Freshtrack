let dashboardFoods = [];
let dashboardOutcomes = [];

// Writes the four main dashboard figures and outcome totals into the page.
function renderDashboardSummary() {
  const summary = FreshTrackDashboard.getDashboardSummary(
    dashboardFoods,
    dashboardOutcomes
  );

  document.querySelector("#totalItemsMetric").textContent = summary.totalItems;
  document.querySelector("#useSoonMetric").textContent = summary.useSoonItems;
  document.querySelector("#expiredMetric").textContent = summary.expiredItems;
  document.querySelector("#wasteMetric").textContent = summary.wasteOutcomes;
  document.querySelector("#eatenOutcomeCount").textContent = summary.outcomeCounts.Eaten;
  document.querySelector("#expiredOutcomeCount").textContent = summary.outcomeCounts.Expired;
  document.querySelector("#discardedOutcomeCount").textContent = summary.outcomeCounts.Discarded;
  document.querySelector("#donatedOutcomeCount").textContent = summary.outcomeCounts.Donated;
}

// Renders food expiring today through the next seven days in urgency order.
function renderNearExpiryItems() {
  const foods = FreshTrackDashboard.getNearExpiryItems(dashboardFoods);
  const emptyState = document.querySelector("#nearExpiryEmptyState");

  emptyState.textContent = "No food is due to expire in the next seven days.";
  emptyState.hidden = foods.length > 0;
  document.querySelector("#nearExpiryTableBody").innerHTML = foods.map((food) => {
    const daysLabel = food.daysRemaining === 0 ? "Today" : String(food.daysRemaining);
    return `
      <tr>
        <td>${FreshTrackStore.escapeHtml(food.name)}</td>
        <td>${FreshTrackStore.escapeHtml(food.expiryDate)}</td>
        <td>${FreshTrackStore.escapeHtml(daysLabel)}</td>
        <td><span class="risk-badge risk-${food.risk.className}">${food.risk.label}</span></td>
      </tr>
    `;
  }).join("");
}

// Loads private dashboard data after the Flask session has been confirmed.
async function initialiseDashboard() {
  const user = await window.FreshTrackSessionReady;
  if (!user) return;

  document.querySelector("#dashboardTitle").textContent = `${user.name}'s Dashboard`;
  document.querySelector("#dashboardLogoutBtn").addEventListener("click", logoutAndReturnToLogin);

  try {
    const [foodResult, outcomeResult] = await Promise.all([
      FreshTrackApi.getFoods(),
      FreshTrackApi.getFoodOutcomes()
    ]);
    dashboardFoods = Array.isArray(foodResult.foods) ? foodResult.foods : [];
    dashboardOutcomes = Array.isArray(outcomeResult.outcomes) ? outcomeResult.outcomes : [];
  } catch (error) {
    showToast(error.message || "Unable to load the dashboard.");
  }

  renderDashboardSummary();
  renderNearExpiryItems();
}

initialiseDashboard();
