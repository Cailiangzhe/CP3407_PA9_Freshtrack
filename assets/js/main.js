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

// Notifies page modules that shared localStorage data has changed.
function notifyDataChange() {
  window.dispatchEvent(new Event("freshtrack:data-changed"));
}

// Protects private pages by returning the logged-in user or redirecting to the login page.
function requireLoggedInUser(state) {
  const user = FreshTrackStore.getCurrentUser(state);

  // Pantry is a protected page because it displays private user records.
  if (!user) {
    goToPage("index.html");
    return null;
  }

  return user;
}

// Redirects an authenticated user away from the login page and into their pantry.
function redirectLoggedInUser(state) {
  if (FreshTrackStore.getCurrentUser(state)) {
    goToPage("pantry.html");
  }
}
