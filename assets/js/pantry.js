const pantryState = FreshTrackStore.loadState();
const currentUser = requireLoggedInUser(pantryState);

function renderWelcome() {
  document.querySelector("#welcomeTitle").textContent = `Welcome, ${currentUser.name}`;
}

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

function readFoodForm(form) {
  return Object.fromEntries(new FormData(form).entries());
}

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

function logoutUser() {
  pantryState.sessionUserId = null;
  FreshTrackStore.saveState(pantryState);
  goToPage("index.html");
}

function bindPantryEvents() {
  if (!currentUser) return;

  renderWelcome();
  renderFoods();
  document.querySelector("#foodForm").addEventListener("submit", addFood);
  document.querySelector("#searchFood").addEventListener("input", renderFoods);
  document.querySelector("#logoutBtn").addEventListener("click", logoutUser);
}

bindPantryEvents();
