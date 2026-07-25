// Converts all fields in a form into a plain JavaScript object.
function readForm(form) {
  return Object.fromEntries(new FormData(form).entries());
}

// Prevents duplicate authentication submissions while a server request is pending.
function setAuthenticationPending(form, pending) {
  form.querySelector("button[type='submit']").disabled = pending;
}

// Registers a MySQL-backed account, starts its Flask session, and opens the pantry page.
async function registerUser(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = readForm(form);
  setAuthenticationPending(form, true);

  try {
    const result = await FreshTrackApi.register(data.name, data.email, data.password);
    syncPrototypeSession(result.user);
    goToPage("pantry.html");
  } catch (error) {
    showToast(error.message);
    setAuthenticationPending(form, false);
  }
}

// Authenticates through Flask and uses its secure cookie as the real login session.
async function loginUser(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = readForm(form);
  setAuthenticationPending(form, true);

  try {
    const result = await FreshTrackApi.login(data.email, data.password);
    syncPrototypeSession(result.user);
    goToPage("pantry.html");
  } catch (error) {
    showToast(error.message);
    setAuthenticationPending(form, false);
  }
}

// Connects only the form that belongs to the current authentication page.
function bindAuthEvents() {
  redirectLoggedInUser();

  const loginForm = document.querySelector("#loginForm");
  const registerForm = document.querySelector("#registerForm");
  if (loginForm) loginForm.addEventListener("submit", loginUser);
  if (registerForm) registerForm.addEventListener("submit", registerUser);
}

bindAuthEvents();
