// Returns the page identifier stored in the body element's data-page attribute.
function getPageName() {
  return document.body.dataset.page || "";
}

// Displays a temporary feedback message and hides it automatically after 2.6 seconds.
function showToast(message) {
  const toast = document.querySelector("#toast");
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

// Navigates the browser to another page in the FreshTrack application.
function goToPage(path) {
  window.location.href = path;
}

// Notifies page modules that shared application data has changed.
function notifyDataChange() {
  window.dispatchEvent(new Event("freshtrack:data-changed"));
}

// Removes legacy plaintext passwords whenever the transitional prototype state is loaded.
function removeStoredPasswords(state) {
  state.users = (state.users || []).map(({ password, ...safeUser }) => safeUser);
  return state;
}

// Stores only a safe user profile for modules that need the current user's identity.
function syncPrototypeSession(user) {
  const state = removeStoredPasswords(FreshTrackStore.loadState());
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || "user"
  };
  const existingIndex = state.users.findIndex((item) => item.id === safeUser.id);

  if (existingIndex >= 0) {
    state.users[existingIndex] = safeUser;
  } else {
    state.users.push(safeUser);
  }

  state.sessionUserId = safeUser.id;
  FreshTrackStore.saveState(state);
  return safeUser;
}

// Clears the transitional profile while the Flask session remains the authentication authority.
function clearPrototypeSession() {
  const state = removeStoredPasswords(FreshTrackStore.loadState());
  state.sessionUserId = null;
  FreshTrackStore.saveState(state);
}

// Protects private modules using the safe profile created after server authentication.
function requireLoggedInUser(state) {
  const user = FreshTrackStore.getCurrentUser(state);

  if (!user) {
    goToPage("index.html");
    return null;
  }

  return user;
}

// Shows the admin navigation control only when the server confirms the admin role.
function updateAdminNavigation(user) {
  document.querySelectorAll("[data-admin-only]").forEach((control) => {
    control.hidden = user.role !== "admin";
  });
}

// Confirms the Flask session before revealing a page that contains private user records.
async function validateProtectedSession() {
  try {
    const result = await FreshTrackApi.getSession();
    if (!result.authenticated || !result.user) {
      clearPrototypeSession();
      goToPage("index.html");
      return null;
    }

    const user = syncPrototypeSession(result.user);
    updateAdminNavigation(user);
    document.body.hidden = false;
    return user;
  } catch {
    clearPrototypeSession();
    goToPage("index.html");
    return null;
  }
}

// Ends the server session and returns any protected page to the login screen.
async function logoutAndReturnToLogin() {
  try {
    await FreshTrackApi.logout();
  } catch {
    // The local identity is still cleared when the server is temporarily unavailable.
  }

  clearPrototypeSession();
  goToPage("index.html");
}

// Redirects an authenticated server session away from the login page.
async function redirectLoggedInUser() {
  try {
    const result = await FreshTrackApi.getSession();
    if (result.authenticated && result.user) {
      syncPrototypeSession(result.user);
      goToPage("pantry.html");
      return;
    }
  } catch {
    // The login form remains available and will display any later API error.
  }

  clearPrototypeSession();
}

// Remove passwords left by the earlier localStorage prototype before any page module runs.
const cleanedPrototypeState = removeStoredPasswords(FreshTrackStore.loadState());
FreshTrackStore.saveState(cleanedPrototypeState);

const protectedPages = ["pantry", "dashboard", "admin"];
window.FreshTrackSessionReady = protectedPages.includes(getPageName())
  ? validateProtectedSession()
  : Promise.resolve(null);
