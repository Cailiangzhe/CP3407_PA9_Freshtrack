const shoppingUser = FreshTrackStore.getCurrentUser(FreshTrackStore.loadState());
let shoppingItems = [];
let shoppingLoaded = false;

// Shares current shopping data with the US13 suggestion module.
window.FreshTrackShoppingData = {
  getItems: () => [...shoppingItems],
  isLoaded: () => shoppingLoaded,
  refresh: loadShoppingItems
};

// Notifies dependent views whenever the MySQL shopping list has refreshed.
function notifyShoppingChange() {
  window.dispatchEvent(new Event("freshtrack:shopping-changed"));
}

// Renders the shopping list returned by the authenticated MySQL API.
function renderShoppingList() {
  const emptyState = document.querySelector("#shoppingEmptyState");

  if (!shoppingLoaded) {
    document.querySelector("#shoppingList").innerHTML = "";
    emptyState.textContent = "Loading shopping items...";
    emptyState.hidden = false;
    return;
  }

  emptyState.textContent = "No shopping items yet.";
  emptyState.hidden = shoppingItems.length > 0;
  document.querySelector("#shoppingList").innerHTML = shoppingItems.map((item) => {
    const safeId = FreshTrackStore.escapeHtml(item.id);
    const safeName = FreshTrackStore.escapeHtml(item.name);

    return `
      <li class="shopping-item${item.completed ? " completed" : ""}">
        <label>
          <input type="checkbox" data-shopping-action="toggle" data-id="${safeId}" ${item.completed ? "checked" : ""}>
          <span>${safeName}</span>
        </label>
        <button class="table-button danger" type="button" data-shopping-action="delete" data-id="${safeId}" aria-label="Delete ${safeName}">Delete</button>
      </li>
    `;
  }).join("");
}

// Refreshes the authenticated user's shopping list from MySQL.
async function loadShoppingItems() {
  try {
    const result = await FreshTrackApi.getShoppingItems();
    shoppingItems = Array.isArray(result.items) ? result.items : [];
    shoppingLoaded = true;
    renderShoppingList();
    notifyShoppingChange();
  } catch (error) {
    shoppingItems = [];
    shoppingLoaded = true;
    renderShoppingList();
    notifyShoppingChange();
    showToast(error.message || "Unable to load the shopping list.");
  }
}

// Creates a manual shopping-list item through the authenticated API.
async function addShoppingItem(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.name.value.trim();

  if (!name) {
    showToast("Enter a shopping item name.");
    return;
  }

  try {
    await FreshTrackApi.createShoppingItem(name);
    form.reset();
    showToast("Shopping item added.");
    await loadShoppingItems();
  } catch (error) {
    showToast(error.message || "Unable to add the shopping item.");
  }
}

// Toggles or deletes a private shopping item through delegated list events.
async function updateShoppingItem(event) {
  const control = event.target.closest("[data-shopping-action]");
  if (!control) return;

  const action = control.dataset.shoppingAction;
  if (action === "toggle" && event.type !== "change") return;
  if (action === "delete" && event.type !== "click") return;

  try {
    if (action === "toggle") {
      await FreshTrackApi.updateShoppingItem(control.dataset.id, control.checked);
      showToast("Shopping item updated.");
    } else {
      await FreshTrackApi.deleteShoppingItem(control.dataset.id);
      showToast("Shopping item deleted.");
    }
    await loadShoppingItems();
  } catch (error) {
    showToast(error.message || "Unable to change the shopping item.");
    await loadShoppingItems();
  }
}

// Connects the US09 form and list controls to their API handlers.
function bindShoppingEvents() {
  if (!shoppingUser) return;
  renderShoppingList();
  document.querySelector("#shoppingForm").addEventListener("submit", addShoppingItem);
  document.querySelector("#shoppingList").addEventListener("change", updateShoppingItem);
  document.querySelector("#shoppingList").addEventListener("click", updateShoppingItem);
  loadShoppingItems();
}

bindShoppingEvents();
