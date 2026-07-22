const test = require("node:test");
const assert = require("node:assert/strict");
const { createApiClient } = require("../assets/js/api.js");

// Creates a minimal successful fetch response for API-client unit tests.
function createResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body
  };
}

test("Authentication API sends login credentials as JSON", async (context) => {
  const fetchMock = context.mock.fn(async () => createResponse({ success: true }));
  const api = createApiClient(fetchMock);

  await api.login("mia@example.com", "Demo123!");

  assert.equal(fetchMock.mock.callCount(), 1);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/auth/login");
  assert.deepEqual(fetchMock.mock.calls[0].arguments[1], {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "mia@example.com", password: "Demo123!" })
  });
});

test("Authentication API exposes a safe server error message", async (context) => {
  const fetchMock = context.mock.fn(async () => createResponse(
    { success: false, message: "Invalid email or password." },
    401
  ));
  const api = createApiClient(fetchMock);

  await assert.rejects(
    api.login("mia@example.com", "WrongPassword"),
    (error) => error.status === 401 && error.message === "Invalid email or password."
  );
});

test("Authentication API retrieves the current Flask session", async (context) => {
  const sessionResult = {
    authenticated: true,
    user: { id: "user_mia", name: "Mia", email: "mia@example.com", role: "user" }
  };
  const fetchMock = context.mock.fn(async () => createResponse(sessionResult));
  const api = createApiClient(fetchMock);

  const result = await api.getSession();

  assert.deepEqual(result, sessionResult);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "/api/auth/session");
  assert.equal(fetchMock.mock.calls[0].arguments[1].credentials, "same-origin");
});
