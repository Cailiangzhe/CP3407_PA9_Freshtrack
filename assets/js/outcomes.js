const outcomeUser = FreshTrackStore.getCurrentUser(FreshTrackStore.loadState());
let foodOutcomes = [];
let outcomesLoaded = false;

// Refreshes the food selector and private outcome history from in-memory API data.
function renderFoodOutcomes() {
  const foods = window.FreshTrackPantryData?.getFoods() || [];
  const foodSelect = document.querySelector("#outcomeFood");
  const submitButton = document.querySelector("#recordOutcomeBtn");
  const selectedFoodId = foodSelect.value;

  foodSelect.innerHTML = foods.length
    ? foods.map((food) => `<option value="${FreshTrackStore.escapeHtml(food.id)}">${FreshTrackStore.escapeHtml(food.name)}</option>`).join("")
    : '<option value="">No pantry food available</option>';

  if (foods.some((food) => food.id === selectedFoodId)) foodSelect.value = selectedFoodId;
  foodSelect.disabled = foods.length === 0;
  submitButton.disabled = foods.length === 0;

  const emptyState = document.querySelector("#outcomeEmptyState");
  const outcomeHistory = document.querySelector("#outcomeHistory");
  if (!outcomesLoaded) {
    document.querySelector("#outcomeTableBody").innerHTML = "";
    outcomeHistory.hidden = true;
    emptyState.textContent = "Loading food outcomes...";
    emptyState.hidden = false;
    return;
  }

  emptyState.textContent = "No food outcomes recorded yet.";
  emptyState.hidden = foodOutcomes.length > 0;
  outcomeHistory.hidden = foodOutcomes.length === 0;
  document.querySelector("#outcomeTableBody").innerHTML = foodOutcomes.map((record) => {
    return `
      <tr>
        <td data-label="Food">${FreshTrackStore.escapeHtml(record.foodName)}</td>
        <td data-label="Outcome">${FreshTrackStore.escapeHtml(record.outcome)}</td>
        <td data-label="Recorded">${FreshTrackStore.escapeHtml(record.recordedAt)}</td>
      </tr>
    `;
  }).join("");
}

// Loads the authenticated user's food-outcome history from MySQL.
async function loadFoodOutcomes() {
  try {
    const result = await FreshTrackApi.getFoodOutcomes();
    foodOutcomes = Array.isArray(result.outcomes) ? result.outcomes : [];
    outcomesLoaded = true;
    renderFoodOutcomes();
  } catch (error) {
    foodOutcomes = [];
    outcomesLoaded = true;
    renderFoodOutcomes();
    showToast(error.message || "Unable to load food outcomes.");
  }
}

// Records an outcome and refreshes both outcome history and the MySQL pantry.
async function saveFoodOutcome(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = document.querySelector("#recordOutcomeBtn");
  submitButton.disabled = true;

  try {
    await FreshTrackApi.createFoodOutcome(
      form.elements.foodId.value,
      form.elements.outcome.value
    );
    showToast("Food outcome recorded.");
    await Promise.all([
      window.FreshTrackPantryData.refresh(),
      loadFoodOutcomes()
    ]);
  } catch (error) {
    showToast(error.message || "Unable to record the food outcome.");
  } finally {
    submitButton.disabled = (window.FreshTrackPantryData?.getFoods() || []).length === 0;
  }
}

// Connects the US11 form to API data and shared pantry changes.
function bindOutcomeEvents() {
  if (!outcomeUser) return;
  renderFoodOutcomes();
  document.querySelector("#outcomeForm").addEventListener("submit", saveFoodOutcome);
  window.addEventListener("freshtrack:data-changed", renderFoodOutcomes);
  loadFoodOutcomes();
}

bindOutcomeEvents();
