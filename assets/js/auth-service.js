(function createAuthService(root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FreshTrackAuthService = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function authServiceFactory() {
  const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password.";
  const UNAVAILABLE_MESSAGE = "Unable to sign in right now.";

  // Removes any previous authenticated user when an authentication attempt fails.
  function clearSession(session) {
    if (session) session.sessionUserId = null;
  }

  // Returns a user object that does not expose the stored password to the caller.
  function createSafeUser(user) {
    return {
      id: user.id,
      name: user.name,
      email: user.email
    };
  }

  // Authenticates credentials through an injected repository and creates a user session.
  async function authenticateUser({ email, password, userRepository, session }) {
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !password) {
      clearSession(session);
      return { success: false, message: INVALID_CREDENTIALS_MESSAGE };
    }

    try {
      const user = await userRepository.findUserByEmail(normalizedEmail);

      if (!user || user.password !== password) {
        clearSession(session);
        return { success: false, message: INVALID_CREDENTIALS_MESSAGE };
      }

      session.sessionUserId = user.id;
      return { success: true, user: createSafeUser(user), message: "" };
    } catch {
      clearSession(session);
      return { success: false, message: UNAVAILABLE_MESSAGE };
    }
  }

  return {
    authenticateUser
  };
});
