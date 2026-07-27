const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "..");
const readProjectFile = (filePath) => fs.readFileSync(path.join(projectRoot, filePath), "utf8");

// US14 requires every user-facing page to use the device width on mobile screens.
test("US14 pages declare a responsive viewport", () => {
  for (const page of ["index.html", "register.html", "pantry.html", "dashboard.html"]) {
    const html = readProjectFile(page);
    assert.match(html, /<meta\s+name="viewport"\s+content="width=device-width, initial-scale=1\.0">/);
  }
});

// Dedicated classes allow wide data tables to become readable card rows on small screens.
test("US14 pantry tables expose responsive table classes", () => {
  const html = readProjectFile("pantry.html");

  assert.match(html, /<table class="pantry-table responsive-table">/);
  assert.match(html, /id="outcomeHistory"[^>]*hidden/);
  assert.match(html, /<table class="compact-table outcome-table responsive-table">/);
});

// Mobile card rows need field labels because their desktop table headings are hidden.
test("US14 rendered table cells provide mobile field labels", () => {
  const pantryScript = readProjectFile("assets/js/pantry.js");
  const outcomeScript = readProjectFile("assets/js/outcomes.js");

  for (const label of ["Name", "Category", "Quantity", "Purchased", "Expires", "Risk", "Price", "Actions"]) {
    assert.match(pantryScript, new RegExp(`data-label="${label}"`));
  }

  for (const label of ["Food", "Outcome", "Recorded"]) {
    assert.match(outcomeScript, new RegExp(`data-label="${label}"`));
  }
});

// The stylesheet must define tablet and phone layouts, including card-style tables.
test("US14 stylesheet includes responsive page and table rules", () => {
  const css = readProjectFile("assets/css/styles.css");

  assert.match(css, /@media \(max-width: 840px\)/);
  assert.match(css, /@media \(max-width: 560px\)/);
  assert.match(css, /\.responsive-table/);
  assert.match(css, /content:\s*attr\(data-label\)/);
  assert.match(css, /min-height:\s*44px/);
});
