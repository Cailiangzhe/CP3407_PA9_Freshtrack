// Switches the authentication panel between the login and registration forms.
function setAuthMode(mode) {
  const isLogin = mode === "login";
  document.querySelector("#loginTab").classList.toggle("active", isLogin);
  document.querySelector("#registerTab").classList.toggle("active", !isLogin);
  document.querySelector("#loginForm").hidden = !isLogin;
  document.querySelector("#registerForm").hidden = isLogin;
}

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

// Connects the authentication tabs and forms to their click and submit handlers.
function bindAuthEvents() {
  redirectLoggedInUser();
  document.querySelector("#loginTab").addEventListener("click", () => setAuthMode("login"));
  document.querySelector("#registerTab").addEventListener("click", () => setAuthMode("register"));
  document.querySelector("#registerForm").addEventListener("submit", registerUser);
  document.querySelector("#loginForm").addEventListener("submit", loginUser);
}

bindAuthEvents();
