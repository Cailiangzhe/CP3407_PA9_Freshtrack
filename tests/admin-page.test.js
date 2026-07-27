const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "..");
const readProjectFile = (filePath) => fs.readFileSync(path.join(projectRoot, filePath), "utf8");

// US15 provides a dedicated database-inspection page for authorised administrators.
test("US15 admin page contains summary and record inspection regions", () => {
  const html = readProjectFile("admin.html");

  assert.match(html, /data-page="admin"/);
  assert.match(html, /id="adminSummary"/);
  assert.match(html, /id="adminUsersTableBody"/);
  assert.match(html, /id="adminFoodsTableBody"/);
  assert.match(html, /id="adminShoppingTableBody"/);
  assert.match(html, /id="adminOutcomesTableBody"/);
  assert.match(html, /assets\/js\/admin\.js/);
});

// The browser must retrieve inspection data from the protected Flask endpoint.
test("US15 API client exposes the protected admin records request", () => {
  const apiScript = readProjectFile("assets/js/api.js");

  assert.match(apiScript, /getAdminRecords:\s*\(\)\s*=>\s*request\("\/api\/admin\/records"\)/);
});

// Private pages show the admin navigation control only for an admin session.
test("US15 protected pages include role-controlled admin navigation", () => {
  const mainScript = readProjectFile("assets/js/main.js");
  const pantryHtml = readProjectFile("pantry.html");
  const dashboardHtml = readProjectFile("dashboard.html");

  assert.match(mainScript, /protectedPages\s*=\s*\["pantry",\s*"dashboard",\s*"admin"\]/);
  assert.match(mainScript, /\[data-admin-only\]/);
  assert.match(pantryHtml, /data-admin-only/);
  assert.match(dashboardHtml, /data-admin-only/);
});
// The MySQL version must not seed browser storage with a plaintext demo password.
test("US15 browser storage contains no hard-coded account password", () => {
  const storageScript = readProjectFile("assets/js/storage.js");

  assert.doesNotMatch(storageScript, /password:\s*["']/);
});