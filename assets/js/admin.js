const activeAdmin = requireLoggedInUser(FreshTrackStore.loadState());

// Converts nullable and boolean database values into concise table text.
function formatAdminValue(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

// Builds safe table rows from an allowlisted set of fields and mobile labels.
function renderAdminRows(targetId, rows, columns) {
  document.querySelector(`#${targetId}`).innerHTML = rows.map((row) => {
    const cells = columns.map(({ label, field }) => {
      const fieldValue = field === "completed"
        ? (Number(row[field]) === 1)
        : row[field];
      const value = FreshTrackStore.escapeHtml(formatAdminValue(fieldValue));
      return `<td data-label="${label}">${value}</td>`;
    }).join("");
    return `<tr>${cells}</tr>`;
  }).join("");
}

// Updates one record table and its corresponding empty-state message.
function renderAdminGroup({ rows, targetId, emptyId, columns }) {
  renderAdminRows(targetId, rows, columns);
  document.querySelector(`#${emptyId}`).hidden = rows.length > 0;
}

// Displays counts and the four password-free record groups returned by the API.
function renderAdminRecords(records) {
  const users = records.users || [];
  const foods = records.foods || [];
  const shoppingItems = records.shoppingItems || [];
  const foodOutcomes = records.foodOutcomes || [];

  document.querySelector("#adminUsersCount").textContent = users.length;
  document.querySelector("#adminFoodsCount").textContent = foods.length;
  document.querySelector("#adminShoppingCount").textContent = shoppingItems.length;
  document.querySelector("#adminOutcomesCount").textContent = foodOutcomes.length;

  renderAdminGroup({
    rows: users,
    targetId: "adminUsersTableBody",
    emptyId: "adminUsersEmpty",
    columns: [
      { label: "Name", field: "name" },
      { label: "Email", field: "email" },
      { label: "Role", field: "role" },
      { label: "Created", field: "createdAt" }
    ]
  });
  renderAdminGroup({
    rows: foods,
    targetId: "adminFoodsTableBody",
    emptyId: "adminFoodsEmpty",
    columns: [
      { label: "Owner", field: "userId" },
      { label: "Food", field: "name" },
      { label: "Category", field: "category" },
      { label: "Quantity", field: "quantity" },
      { label: "Expiry", field: "expiryDate" }
    ]
  });
  renderAdminGroup({
    rows: shoppingItems,
    targetId: "adminShoppingTableBody",
    emptyId: "adminShoppingEmpty",
    columns: [
      { label: "Owner", field: "userId" },
      { label: "Item", field: "name" },
      { label: "Completed", field: "completed" }
    ]
  });
  renderAdminGroup({
    rows: foodOutcomes,
    targetId: "adminOutcomesTableBody",
    emptyId: "adminOutcomesEmpty",
    columns: [
      { label: "Owner", field: "userId" },
      { label: "Food", field: "foodName" },
      { label: "Outcome", field: "outcome" },
      { label: "Recorded", field: "recordedAt" }
    ]
  });
}

// Loads the read-only record snapshot after the shared session check completes.
async function loadAdminRecords() {
  try {
    const result = await FreshTrackApi.getAdminRecords();
    renderAdminRecords(result.records || {});
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      goToPage("pantry.html");
      return;
    }
    showToast(error.message || "Unable to load database records.");
  }
}

// Connects logout and data loading only for a verified administrator session.
async function bindAdminPage() {
  const sessionUser = await window.FreshTrackSessionReady;
  if (!activeAdmin || !sessionUser) return;
  if (sessionUser.role !== "admin") {
    goToPage("pantry.html");
    return;
  }

  document.querySelector("#adminLogoutBtn").addEventListener("click", logoutAndReturnToLogin);
  await loadAdminRecords();
}

bindAdminPage();
