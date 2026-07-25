const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const loginPage = fs.readFileSync(path.join(projectRoot, "index.html"), "utf8");
const registerPage = fs.readFileSync(path.join(projectRoot, "register.html"), "utf8");

// These tests keep login and registration as separate, directly linked pages.
test("login page contains only the login form", () => {
  assert.match(loginPage, /id="loginForm"/);
  assert.doesNotMatch(loginPage, /id="registerForm"/);
});

test("registration page contains only the registration form", () => {
  assert.match(registerPage, /id="registerForm"/);
  assert.doesNotMatch(registerPage, /id="loginForm"/);
});

test("login page links to the registration page", () => {
  assert.match(loginPage, /href="register\.html"[^>]*>Register<\/a>/);
});

test("registration page links back to the login page", () => {
  assert.match(registerPage, /href="index\.html"[^>]*>Login<\/a>/);
});
