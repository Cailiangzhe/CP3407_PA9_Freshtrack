const pantryState = FreshTrackStore.loadState();
const currentUser = requireLoggedInUser(pantryState);
let editingFoodId = null;

// Displays the current user's name in the private pantry workspace heading.
function renderWelcome() {
  document.querySelector("#welcomeTitle").textContent = `Welcome, ${currentUser.name}`;
}

// Calculates and returns the expiry-risk label and CSS class for a food expiry date.
function getExpiryRisk(expiryDate) {
  const [year, month, day] = expiryDate.split("-").map(Number);
  const expiry = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysUntilExpiry = Math.round((expiry - today) / 86400000);

  // US06: Risk thresholds make urgent pantry items visible at a glance.
  if (daysUntilExpiry < 0) return { label: "Expired", className: "expired" };
  if (daysUntilExpiry <= 3) return { label: "High", className: "high" };
  if (daysUntilExpiry <= 7) return { label: "Medium", className: "medium" };
  return { label: "Low", className: "low" };
}

// Filters the current user's foods and renders matching records in the pantry table.
function renderFoods() {
  const query = document.querySelector("#searchFood").value.trim().toLowerCase();
  const foods = FreshTrackStore.getCurrentUserFoods(pantryState).filter((food) => {
    return !query || food.name.toLowerCase().includes(query) || food.category.toLowerCase().includes(query);
  });

  document.querySelector("#emptyState").hidden = foods.length > 0;
  document.querySelector("#foodTableBody").innerHTML = foods.map((food) => {
    const risk = getExpiryRisk(food.expiryDate);

    return `
      <tr>
        <td>${FreshTrackStore.escapeHtml(food.name)}</td>
        <td>${FreshTrackStore.escapeHtml(food.category)}</td>
        <td>${FreshTrackStore.escapeHtml(food.quantity)}</td>
        <td>${FreshTrackStore.escapeHtml(food.purchaseDate)}</td>
        <td>${FreshTrackStore.escapeHtml(food.expiryDate)}</td>
        <td><span class="risk-badge risk-${risk.className}">${risk.label}</span></td>
        <td>${FreshTrackStore.escapeHtml(FreshTrackStore.formatMoney(food.price))}</td>
        <td>
          <div class="row-actions">
            <button class="table-button" type="button" data-action="edit" data-id="${FreshTrackStore.escapeHtml(food.id)}">Edit</button>
            <button class="table-button danger" type="button" data-action="delete" data-id="${FreshTrackStore.escapeHtml(food.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

// Converts the add-food form fields into a plain JavaScript object.
function readFoodForm(form) {
  return Object.fromEntries(new FormData(form).entries());
}

// Checks that a visible date field uses a real YYYY-MM-DD calendar date.
function isValidDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

// Validates the purchase and expiry dates before a record is saved.
function validateFoodDates(data) {
  if (!isValidDateString(data.purchaseDate) || !isValidDateString(data.expiryDate)) {
    showToast("Please use YYYY-MM-DD date format.");
    return false;
  }

  if (new Date(data.expiryDate) < new Date(data.purchaseDate)) {
    showToast("Expiry date cannot be before purchase date.");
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

// Builds a new or updated pantry record owned by the current user.
function buildFoodRecord(data, existingFood) {
  return {
    id: existingFood?.id || FreshTrackStore.createId("food"),
    userId: currentUser.id,
    name: data.name.trim(),
    category: data.category,
    quantity: Number(data.quantity),
    purchaseDate: data.purchaseDate,
    expiryDate: data.expiryDate,
    price: Number(data.price)
  };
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

// Creates a new food record or updates the selected record for the current user.
function saveFood(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = readFoodForm(form);

  if (!validateFoodDates(data)) return;

  if (editingFoodId) {
    const foodIndex = pantryState.foods.findIndex((food) => {
      return food.id === editingFoodId && food.userId === currentUser.id;
    });

    if (foodIndex === -1) {
      showToast("This pantry item cannot be edited.");
      resetFoodForm(form);
      return;
    }

    // US07: Edited records keep the same id and remain owned by the current user.
    pantryState.foods[foodIndex] = buildFoodRecord(data, pantryState.foods[foodIndex]);
    showToast("Food item updated.");
  } else {
    // US04: Food records capture the key fields from the Week 2 report.
    pantryState.foods.push(buildFoodRecord(data));
    showToast("Food item added.");
  }

  FreshTrackStore.saveState(pantryState);
  resetFoodForm(form);
  renderFoods();
}

// Loads an existing current-user food record into the form for editing.
function startEditingFood(foodId) {
  const food = FreshTrackStore.getCurrentUserFoods(pantryState).find((item) => item.id === foodId);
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

// Deletes a current-user food record from localStorage.
function deleteFood(foodId) {
  const food = FreshTrackStore.getCurrentUserFoods(pantryState).find((item) => item.id === foodId);
  if (!food) {
    showToast("This pantry item cannot be deleted.");
    return;
  }

  // US07: Delete only removes records owned by the logged-in user.
  pantryState.foods = pantryState.foods.filter((item) => !(item.id === foodId && item.userId === currentUser.id));
  FreshTrackStore.saveState(pantryState);
  if (editingFoodId === foodId) resetFoodForm(document.querySelector("#foodForm"));
  showToast("Food item deleted.");
  renderFoods();
}

// Routes table action button clicks to edit or delete handlers.
function handleFoodTableAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  if (button.dataset.action === "edit") startEditingFood(button.dataset.id);
  if (button.dataset.action === "delete") deleteFood(button.dataset.id);
}

// Ends the current session and returns the user to the login page.
function logoutUser() {
  pantryState.sessionUserId = null;
  FreshTrackStore.saveState(pantryState);
  goToPage("index.html");
}

// Connects the pantry form, search field, and logout button to their event handlers.
function bindPantryEvents() {
  if (!currentUser) return;

  renderWelcome();
  renderFoods();
  document.querySelector("#foodForm").addEventListener("submit", saveFood);
  document.querySelector("#searchFood").addEventListener("input", renderFoods);
  document.querySelector("#logoutBtn").addEventListener("click", logoutUser);
  document.querySelector("#foodTableBody").addEventListener("click", handleFoodTableAction);
  document.querySelector("#cancelEditBtn").addEventListener("click", () => resetFoodForm(document.querySelector("#foodForm")));
  document.querySelectorAll(".date-picker-button").forEach((button) => {
    button.addEventListener("click", () => openDatePicker(button));
  });
  document.querySelectorAll(".native-date-picker").forEach((picker) => {
    picker.addEventListener("change", applyPickedDate);
  });
}

bindPantryEvents();
