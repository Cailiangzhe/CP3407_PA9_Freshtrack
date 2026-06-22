const authState = FreshTrackStore.loadState();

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

// Validates and stores a new account, starts its session, and opens the pantry page.
function registerUser(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = readForm(form);
  const email = data.email.trim().toLowerCase();

  if (authState.users.some((user) => user.email.toLowerCase() === email)) {
    showToast("This email is already registered.");
    return;
  }

  // US01: A new account is stored so pantry records can belong to that user.
  const user = {
    id: FreshTrackStore.createId("user"),
    name: data.name.trim(),
    email,
    password: data.password
  };

  authState.users.push(user);
  authState.sessionUserId = user.id;
  FreshTrackStore.saveState(authState);
  goToPage("pantry.html");
}

// Checks the submitted credentials and starts a session for a valid registered user.
function loginUser(event) {
  event.preventDefault();
  const data = readForm(event.currentTarget);
  const email = data.email.trim().toLowerCase();
  const user = authState.users.find((item) => item.email.toLowerCase() === email && item.password === data.password);

  if (!user) {
    showToast("Invalid email or password.");
    return;
  }

  // US02: The active session stores which user owns the current workspace.
  authState.sessionUserId = user.id;
  FreshTrackStore.saveState(authState);
  goToPage("pantry.html");
}

// Connects the authentication tabs and forms to their click and submit handlers.
function bindAuthEvents() {
  redirectLoggedInUser(authState);
  document.querySelector("#loginTab").addEventListener("click", () => setAuthMode("login"));
  document.querySelector("#registerTab").addEventListener("click", () => setAuthMode("register"));
  document.querySelector("#registerForm").addEventListener("submit", registerUser);
  document.querySelector("#loginForm").addEventListener("submit", loginUser);
}

bindAuthEvents();
