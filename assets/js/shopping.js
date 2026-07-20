const shoppingUser = FreshTrackStore.getCurrentUser(FreshTrackStore.loadState());

// Renders the current user's private shopping list and completion state.
function renderShoppingList() {
  const state = FreshTrackStore.loadState();
  const items = FreshTrackShopping.getUserShoppingItems(state.shoppingItems || [], shoppingUser.id);
  const emptyState = document.querySelector("#shoppingEmptyState");

  emptyState.hidden = items.length > 0;
  document.querySelector("#shoppingList").innerHTML = items.map((item) => {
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

// Creates a manual shopping-list item for the logged-in user.
function addShoppingItem(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const state = FreshTrackStore.loadState();
  const item = FreshTrackShopping.createShoppingItem(
    form.elements.name.value,
    shoppingUser.id,
    FreshTrackStore.createId
  );

  if (!item) {
    showToast("Enter a shopping item name.");
    return;
  }

  state.shoppingItems = [...(state.shoppingItems || []), item];
  FreshTrackStore.saveState(state);
  form.reset();
  showToast("Shopping item added.");
  notifyDataChange();
}

// Toggles or deletes a private shopping item from delegated list events.
function updateShoppingItem(event) {
  const control = event.target.closest("[data-shopping-action]");
  if (!control) return;

  const action = control.dataset.shoppingAction;
  if (action === "toggle" && event.type !== "change") return;
  if (action === "delete" && event.type !== "click") return;

  const state = FreshTrackStore.loadState();
  const items = state.shoppingItems || [];
  const result = action === "toggle"
    ? FreshTrackShopping.toggleShoppingItem(items, control.dataset.id, shoppingUser.id)
    : FreshTrackShopping.deleteShoppingItem(items, control.dataset.id, shoppingUser.id);

  if (!(result.updated || result.deleted)) {
    showToast("This shopping item cannot be changed.");
    return;
  }

  state.shoppingItems = result.items;
  FreshTrackStore.saveState(state);
  showToast(action === "toggle" ? "Shopping item updated." : "Shopping item deleted.");
  notifyDataChange();
}

// Connects the US09 form and list controls to their handlers.
function bindShoppingEvents() {
  if (!shoppingUser) return;
  renderShoppingList();
  document.querySelector("#shoppingForm").addEventListener("submit", addShoppingItem);
  document.querySelector("#shoppingList").addEventListener("change", updateShoppingItem);
  document.querySelector("#shoppingList").addEventListener("click", updateShoppingItem);
  window.addEventListener("freshtrack:data-changed", renderShoppingList);
}

bindShoppingEvents();
