const outcomeUser = FreshTrackStore.getCurrentUser(FreshTrackStore.loadState());

// Returns today's local calendar date in YYYY-MM-DD format.
function getOutcomeDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Refreshes the food selector and private outcome history.
function renderFoodOutcomes() {
  const state = FreshTrackStore.loadState();
  const foods = FreshTrackStore.getCurrentUserFoods(state);
  const outcomes = FreshTrackOutcomes.getUserOutcomes(state.foodOutcomes || [], outcomeUser.id);
  const foodSelect = document.querySelector("#outcomeFood");
  const submitButton = document.querySelector("#recordOutcomeBtn");
  const selectedFoodId = foodSelect.value;

  foodSelect.innerHTML = foods.length
    ? foods.map((food) => `<option value="${FreshTrackStore.escapeHtml(food.id)}">${FreshTrackStore.escapeHtml(food.name)}</option>`).join("")
    : '<option value="">No pantry food available</option>';

  if (foods.some((food) => food.id === selectedFoodId)) foodSelect.value = selectedFoodId;
  foodSelect.disabled = foods.length === 0;
  submitButton.disabled = foods.length === 0;

  document.querySelector("#outcomeEmptyState").hidden = outcomes.length > 0;
  document.querySelector("#outcomeTableBody").innerHTML = outcomes.map((record) => {
    return `
      <tr>
        <td>${FreshTrackStore.escapeHtml(record.foodName)}</td>
        <td>${FreshTrackStore.escapeHtml(record.outcome)}</td>
        <td>${FreshTrackStore.escapeHtml(record.recordedAt)}</td>
      </tr>
    `;
  }).join("");
}

// Records a selected outcome and removes the completed food from the pantry.
function saveFoodOutcome(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const state = FreshTrackStore.loadState();
  const result = FreshTrackOutcomes.recordFoodOutcome(
    state.foods,
    state.foodOutcomes || [],
    form.elements.foodId.value,
    outcomeUser.id,
    form.elements.outcome.value,
    FreshTrackStore.createId,
    getOutcomeDate()
  );

  if (!result.recorded) {
    showToast("This food outcome cannot be recorded.");
    return;
  }

  state.foods = result.foods;
  state.foodOutcomes = result.outcomes;
  FreshTrackStore.saveState(state);
  showToast("Food outcome recorded.");
  notifyDataChange();
}

// Connects the US11 outcome form to shared pantry-data changes.
function bindOutcomeEvents() {
  if (!outcomeUser) return;
  renderFoodOutcomes();
  document.querySelector("#outcomeForm").addEventListener("submit", saveFoodOutcome);
  window.addEventListener("freshtrack:data-changed", renderFoodOutcomes);
}

bindOutcomeEvents();
