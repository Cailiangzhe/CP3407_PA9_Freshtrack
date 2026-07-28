const smartShoppingUser = FreshTrackStore.getCurrentUser(FreshTrackStore.loadState());

// Returns true after both MySQL-backed data sources have finished loading.
function isSmartShoppingDataReady() {
  return Boolean(
    window.FreshTrackPantryData?.isLoaded()
    && window.FreshTrackShoppingData?.isLoaded()
  );
}

// Renders low-stock and missing-recipe suggestions from current-user data.
function renderSmartShoppingSuggestions() {
  if (!smartShoppingUser) return;

  const list = document.querySelector("#smartSuggestionList");
  const emptyState = document.querySelector("#smartSuggestionEmptyState");

  if (!isSmartShoppingDataReady()) {
    list.innerHTML = "";
    emptyState.textContent = "Loading smart suggestions...";
    emptyState.hidden = false;
    return;
  }

  const suggestions = FreshTrackSmartShopping.getSmartShoppingSuggestions(
    window.FreshTrackPantryData.getFoods(),
    window.FreshTrackShoppingData.getItems(),
    window.FreshTrackRecipeData || [],
    smartShoppingUser.id
  );

  emptyState.textContent = "No new shopping suggestions right now.";
  emptyState.hidden = suggestions.length > 0;
  list.innerHTML = suggestions.map((suggestion) => {
    const safeName = FreshTrackStore.escapeHtml(suggestion.name);
    return `
      <li class="smart-suggestion-item">
        <div class="smart-suggestion-copy">
          <div class="smart-suggestion-title">
            <strong>${safeName}</strong>
            <span class="suggestion-badge suggestion-${suggestion.type}">
              ${FreshTrackStore.escapeHtml(suggestion.label)}
            </span>
          </div>
          <p>${FreshTrackStore.escapeHtml(suggestion.reason)}</p>
        </div>
        <button
          class="table-button"
          type="button"
          data-smart-action="add"
          data-name="${safeName}"
        >Add</button>
      </li>
    `;
  }).join("");
}

// Adds one suggestion through the existing private MySQL shopping-list API.
async function addSmartShoppingSuggestion(event) {
  const button = event.target.closest("button[data-smart-action='add']");
  if (!button) return;

  button.disabled = true;
  try {
    await FreshTrackApi.createShoppingItem(button.dataset.name);
    showToast(`${button.dataset.name} added to the shopping list.`);
    await window.FreshTrackShoppingData.refresh();
  } catch (error) {
    button.disabled = false;
    showToast(error.message || "Unable to add this suggestion.");
  }
}

// Keeps suggestions synchronized with pantry, shopping-list, and recipe changes.
function bindSmartShoppingEvents() {
  if (!smartShoppingUser) return;

  document.querySelector("#smartSuggestionList").addEventListener(
    "click",
    addSmartShoppingSuggestion
  );
  window.addEventListener("freshtrack:data-changed", renderSmartShoppingSuggestions);
  window.addEventListener("freshtrack:shopping-changed", renderSmartShoppingSuggestions);
  window.addEventListener("freshtrack:recipes-changed", renderSmartShoppingSuggestions);
  renderSmartShoppingSuggestions();
}

bindSmartShoppingEvents();
