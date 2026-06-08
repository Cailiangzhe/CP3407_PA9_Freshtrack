function getPageName() {
  return document.body.dataset.page || "";
}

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

function goToPage(path) {
  window.location.href = path;
}

function requireLoggedInUser(state) {
  const user = FreshTrackStore.getCurrentUser(state);

  // Pantry is a protected page because it displays private user records.
  if (!user) {
    goToPage("index.html");
    return null;
  }

  return user;
}

function redirectLoggedInUser(state) {
  if (FreshTrackStore.getCurrentUser(state)) {
    goToPage("pantry.html");
  }
}
