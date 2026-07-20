(function createShoppingUtils(root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FreshTrackShopping = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function shoppingUtilsFactory() {
  // Builds a private, incomplete shopping item from user-entered text.
  function createShoppingItem(name, userId, createId) {
    const trimmedName = String(name || "").trim();
    if (!trimmedName || !userId) return null;

    return {
      id: createId("shop"),
      userId,
      name: trimmedName,
      completed: false
    };
  }

  // Returns only shopping items owned by the current user.
  function getUserShoppingItems(items, userId) {
    if (!Array.isArray(items) || !userId) return [];
    return items.filter((item) => item.userId === userId);
  }

  // Toggles completion only when the selected item belongs to the current user.
  function toggleShoppingItem(items, itemId, userId) {
    let updated = false;
    const nextItems = items.map((item) => {
      if (item.id !== itemId || item.userId !== userId) return item;
      updated = true;
      return { ...item, completed: !item.completed };
    });

    return { updated, items: nextItems };
  }

  // Deletes only a shopping item owned by the current user.
  function deleteShoppingItem(items, itemId, userId) {
    const nextItems = items.filter((item) => !(item.id === itemId && item.userId === userId));
    return { deleted: nextItems.length !== items.length, items: nextItems };
  }

  return {
    createShoppingItem,
    deleteShoppingItem,
    getUserShoppingItems,
    toggleShoppingItem
  };
});
