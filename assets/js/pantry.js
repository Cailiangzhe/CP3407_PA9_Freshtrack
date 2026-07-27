const currentUser = requireLoggedInUser(FreshTrackStore.loadState());
let pantryFoods = [];
let pantryLoaded = false;
let editingFoodId = null;
let pantryView = "all";

// Displays the current user's name in the private pantry workspace heading.
function renderWelcome() {
  document.querySelector("#welcomeTitle").textContent = `Welcome, ${currentUser.name}`;
}

// Calculates and returns the expiry-risk label and CSS class for a food expiry date.
function getExpiryRisk(expiryDate) {
  return FreshTrackPantry.getExpiryRisk(expiryDate);
}

// Filters the current user's foods and renders matching records in the pantry table.
function renderFoods() {
  const query = document.querySelector("#searchFood").value.trim().toLowerCase();
  const viewFoods = pantryView === "use-soon"
    ? FreshTrackPantry.getUseSoonFoods(pantryFoods, currentUser.id)
    : FreshTrackPantry.getUserFoods(pantryFoods, currentUser.id);
  const foods = FreshTrackPantry.searchFoods(
    viewFoods,
    query
  );

  const emptyState = document.querySelector("#emptyState");
  if (!pantryLoaded) {
    document.querySelector("#foodTableBody").innerHTML = "";
    emptyState.textContent = "Loading pantry records...";
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = foods.length > 0;
  if (query) {
    emptyState.textContent = "No pantry items match your search.";
  } else if (pantryView === "use-soon") {
    emptyState.textContent = "No food needs to be used soon.";
  } else {
    emptyState.textContent = "No pantry records yet. Add your first food item above.";
  }

  document.querySelector("#foodTableBody").innerHTML = foods.map((food) => {
    const risk = getExpiryRisk(food.expiryDate);

    return `
      <tr>
        <td data-label="Name">${FreshTrackStore.escapeHtml(food.name)}</td>
        <td data-label="Category">${FreshTrackStore.escapeHtml(food.category)}</td>
        <td data-label="Quantity">${FreshTrackStore.escapeHtml(food.quantity)}</td>
        <td data-label="Purchased">${FreshTrackStore.escapeHtml(food.purchaseDate)}</td>
        <td data-label="Expires">${FreshTrackStore.escapeHtml(food.expiryDate)}</td>
        <td data-label="Risk"><span class="risk-badge risk-${risk.className}">${risk.label}</span></td>
        <td data-label="Price">${FreshTrackStore.escapeHtml(FreshTrackStore.formatMoney(food.price))}</td>
        <td data-label="Actions">
          <div class="row-actions">
            <button class="table-button" type="button" data-action="edit" data-id="${FreshTrackStore.escapeHtml(food.id)}">Edit</button>
            <button class="table-button danger" type="button" data-action="delete" data-id="${FreshTrackStore.escapeHtml(food.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

// Loads the authenticated user's pantry records from the MySQL-backed API.
async function loadFoods() {
  try {
    const result = await FreshTrackApi.getFoods();
    pantryFoods = Array.isArray(result.foods) ? result.foods : [];
    pantryLoaded = true;
    renderFoods();
    notifyDataChange();
  } catch (error) {
    pantryLoaded = true;
    pantryFoods = [];
    renderFoods();
    showToast(error.message || "Unable to load pantry records.");
  }
}

// Shares the current in-memory pantry with recipe and outcome modules.
window.FreshTrackPantryData = {
  getFoods: () => [...pantryFoods],
  isLoaded: () => pantryLoaded,
  refresh: loadFoods
};

// Changes the active pantry view and refreshes the table with the selected records.
function setPantryView(view) {
  if (!["all", "use-soon"].includes(view)) return;

  pantryView = view;
  document.querySelectorAll("#pantryViewToggle button[data-view]").forEach((button) => {
    const isActive = button.dataset.view === pantryView;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  renderFoods();
}

// Reads a pantry-view button click and activates its requested view.
function handlePantryViewChange(event) {
  const button = event.target.closest("button[data-view]");
  if (button) setPantryView(button.dataset.view);
}

// Converts the add-food form fields into a plain JavaScript object.
function readFoodForm(form) {
  return Object.fromEntries(new FormData(form).entries());
}

// Checks that a visible date field uses a real YYYY-MM-DD calendar date.
function isValidDateString(value) {
  return FreshTrackPantry.isValidDateString(value);
}

// Validates the purchase and expiry dates before a record is saved.
function validateFoodDates(data) {
  const validation = FreshTrackPantry.validateFoodData(data);
  if (!validation.valid) {
    showToast(validation.message);
    return false;
  }

  return true;
}

// Opens the browser date picker while keeping the visible field in YYYY-MM-DD format.
function openDatePicker(button) {
  const form = document.querySelector("#foodForm");
  const textInput = form.elements[button.dataset.dateTarget];
  const pickerInput = document.querySelector(`#${button.dataset.pickerTarget}`);

  // Keep the picker aligned with the visible YYYY-MM-DD text field.
  pickerInput.value = isValidDateString(textInput.value) ? textInput.value : "";
  if (pickerInput.showPicker) {
    pickerInput.showPicker();
  } else {
    pickerInput.click();
  }
}

// Copies the selected browser date into the visible text field.
function applyPickedDate(event) {
  const pickerInput = event.currentTarget;
  const button = document.querySelector(`[data-picker-target="${pickerInput.id}"]`);
  const textInput = document.querySelector("#foodForm").elements[button.dataset.dateTarget];

  if (pickerInput.value) textInput.value = pickerInput.value;
}

// Clears edit mode and restores the form to its add-food state.
function resetFoodForm(form) {
  editingFoodId = null;
  form.reset();
  form.quantity.value = 1;
  form.price.value = "0.00";
  document.querySelector("#saveFoodBtn").textContent = "Add to pantry";
  document.querySelector("#cancelEditBtn").hidden = true;
}

// Creates or updates a pantry record through the authenticated MySQL API.
async function saveFood(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = readFoodForm(form);

  if (!validateFoodDates(data)) return;

  const saveButton = document.querySelector("#saveFoodBtn");
  saveButton.disabled = true;

  try {
    if (editingFoodId) {
      // US07: The server preserves record identity and verifies current-user ownership.
      await FreshTrackApi.updateFood(editingFoodId, data);
      showToast("Food item updated.");
    } else {
      // US04: Food records are stored in MySQL through the authenticated API.
      await FreshTrackApi.createFood(data);
      showToast("Food item added.");
    }

    resetFoodForm(form);
    await loadFoods();
  } catch (error) {
    showToast(error.message || "Unable to save the pantry item.");
  } finally {
    saveButton.disabled = false;
  }
}

// Loads an existing current-user food record into the form for editing.
function startEditingFood(foodId) {
  const food = pantryFoods.find((item) => item.id === foodId && item.userId === currentUser.id);
  if (!food) {
    showToast("This pantry item cannot be edited.");
    return;
  }

  const form = document.querySelector("#foodForm");
  editingFoodId = food.id;
  form.name.value = food.name;
  form.category.value = food.category;
  form.quantity.value = food.quantity;
  form.purchaseDate.value = food.purchaseDate;
  form.expiryDate.value = food.expiryDate;
  form.price.value = Number(food.price).toFixed(2);
  document.querySelector("#saveFoodBtn").textContent = "Update pantry item";
  document.querySelector("#cancelEditBtn").hidden = false;
  form.name.focus();
}

// Deletes a current-user food record through the authenticated MySQL API.
async function deleteFood(foodId) {
  const food = pantryFoods.find((item) => item.id === foodId && item.userId === currentUser.id);
  if (!food) {
    showToast("This pantry item cannot be deleted.");
    return;
  }

  try {
    // US07: The server refuses to delete records owned by a different user.
    await FreshTrackApi.deleteFood(foodId);
    if (editingFoodId === foodId) resetFoodForm(document.querySelector("#foodForm"));
    showToast("Food item deleted.");
    await loadFoods();
  } catch (error) {
    showToast(error.message || "Unable to delete the pantry item.");
  }
}

// Routes table action button clicks to edit or delete handlers.
function handleFoodTableAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  if (button.dataset.action === "edit") startEditingFood(button.dataset.id);
  if (button.dataset.action === "delete") deleteFood(button.dataset.id);
}

// Ends the Flask session, clears the transitional profile, and returns to login.
async function logoutUser() {
  await logoutAndReturnToLogin();
}

// Connects the pantry form, search field, and logout button to their event handlers.
function bindPantryEvents() {
  if (!currentUser) return;

  renderWelcome();
  renderFoods();
  document.querySelector("#foodForm").addEventListener("submit", saveFood);
  document.querySelector("#searchFood").addEventListener("input", renderFoods);
  document.querySelector("#pantryViewToggle").addEventListener("click", handlePantryViewChange);
  document.querySelector("#logoutBtn").addEventListener("click", logoutUser);
  document.querySelector("#foodTableBody").addEventListener("click", handleFoodTableAction);
  document.querySelector("#cancelEditBtn").addEventListener("click", () => resetFoodForm(document.querySelector("#foodForm")));
  document.querySelectorAll(".date-picker-button").forEach((button) => {
    button.addEventListener("click", () => openDatePicker(button));
  });
  document.querySelectorAll(".native-date-picker").forEach((picker) => {
    picker.addEventListener("change", applyPickedDate);
  });
  window.addEventListener("freshtrack:data-changed", renderFoods);
  loadFoods();
}

bindPantryEvents();
