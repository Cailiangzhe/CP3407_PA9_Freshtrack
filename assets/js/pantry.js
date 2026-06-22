const pantryState = FreshTrackStore.loadState();
const currentUser = requireLoggedInUser(pantryState);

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
      </tr>
    `;
  }).join("");
}

// Converts the add-food form fields into a plain JavaScript object.
function readFoodForm(form) {
  return Object.fromEntries(new FormData(form).entries());
}

// Validates, creates, saves, and displays a new food record for the current user.
function addFood(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = readFoodForm(form);

  if (new Date(data.expiryDate) < new Date(data.purchaseDate)) {
    showToast("Expiry date cannot be before purchase date.");
    return;
  }

  // US04: Food records capture the key fields from the Week 2 report.
  pantryState.foods.push({
    id: FreshTrackStore.createId("food"),
    userId: currentUser.id,
    name: data.name.trim(),
    category: data.category,
    quantity: Number(data.quantity),
    purchaseDate: data.purchaseDate,
    expiryDate: data.expiryDate,
    price: Number(data.price)
  });

  FreshTrackStore.saveState(pantryState);
  form.reset();
  form.quantity.value = 1;
  form.price.value = "0.00";
  showToast("Food item added.");
  renderFoods();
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
  document.querySelector("#foodForm").addEventListener("submit", addFood);
  document.querySelector("#searchFood").addEventListener("input", renderFoods);
  document.querySelector("#logoutBtn").addEventListener("click", logoutUser);
}

bindPantryEvents();
