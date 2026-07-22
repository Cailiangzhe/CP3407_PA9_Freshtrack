const test = require("node:test");
const assert = require("node:assert/strict");
const { authenticateUser } = require("../assets/js/auth-service.js");

const registeredUser = {
  id: "user_mia",
  name: "Mia Household",
  email: "mia@example.com",
  password: "Demo123!"
};

// Creates a mock repository whose lookup behaviour can be controlled by each test.
function createMockRepository(mock, implementation) {
  return {
    findUserByEmail: mock.fn(implementation)
  };
}

test("Mock login succeeds with the correct email and password", async (context) => {
  const repository = createMockRepository(context.mock, async () => registeredUser);
  const session = {};

  const result = await authenticateUser({
    email: "mia@example.com",
    password: "Demo123!",
    userRepository: repository,
    session
  });

  assert.equal(result.success, true);
  assert.equal(result.user.id, "user_mia");
});

test("Mock login rejects the correct email with an incorrect password", async (context) => {
  const repository = createMockRepository(context.mock, async () => registeredUser);
  const session = {};

  const result = await authenticateUser({
    email: "mia@example.com",
    password: "IncorrectPassword",
    userRepository: repository,
    session
  });

  assert.equal(result.success, false);
  assert.equal(result.message, "Invalid email or password.");
});

test("Mock login rejects an email that does not belong to a user", async (context) => {
  const repository = createMockRepository(context.mock, async () => null);
  const session = {};

  const result = await authenticateUser({
    email: "unknown@example.com",
    password: "Demo123!",
    userRepository: repository,
    session
  });

  assert.equal(result.success, false);
  assert.equal(result.message, "Invalid email or password.");
});

test("Mock login creates a session after successful authentication", async (context) => {
  const repository = createMockRepository(context.mock, async () => registeredUser);
  const session = {};

  await authenticateUser({
    email: "mia@example.com",
    password: "Demo123!",
    userRepository: repository,
    session
  });

  assert.equal(session.sessionUserId, "user_mia");
  assert.equal("password" in session, false);
});

test("Mock login does not create a session after failed authentication", async (context) => {
  const repository = createMockRepository(context.mock, async () => registeredUser);
  const session = { sessionUserId: "stale_user" };

  await authenticateUser({
    email: "mia@example.com",
    password: "IncorrectPassword",
    userRepository: repository,
    session
  });

  assert.equal(session.sessionUserId, null);
});

test("Mock login handles a database exception without exposing sensitive details", async (context) => {
  const repository = createMockRepository(context.mock, async () => {
    throw new Error("MySQL password=secret SQL SELECT users");
  });
  const session = {};

  const result = await authenticateUser({
    email: "mia@example.com",
    password: "Demo123!",
    userRepository: repository,
    session
  });

  assert.equal(result.success, false);
  assert.equal(result.message, "Unable to sign in right now.");
  assert.doesNotMatch(result.message, /mysql|password|select/i);
  assert.equal(session.sessionUserId, null);
});

test("Mock login queries the repository once with the normalised email", async (context) => {
  const repository = createMockRepository(context.mock, async () => registeredUser);

  await authenticateUser({
    email: "  MIA@EXAMPLE.COM  ",
    password: "Demo123!",
    userRepository: repository,
    session: {}
  });

  assert.equal(repository.findUserByEmail.mock.callCount(), 1);
  assert.deepEqual(repository.findUserByEmail.mock.calls[0].arguments, ["mia@example.com"]);
});
