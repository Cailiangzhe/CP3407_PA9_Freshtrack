const authState = FreshTrackStore.loadState();

// Provides the current prototype's user lookup behind the repository interface used by authentication.
const authUserRepository = {
  findUserByEmail(email) {
    return authState.users.find((user) => user.email.toLowerCase() === email) || null;
  }
};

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

// Checks the submitted credentials through the authentication service and opens a valid session.
async function loginUser(event) {
  event.preventDefault();
  const data = readForm(event.currentTarget);
  const result = await FreshTrackAuthService.authenticateUser({
    email: data.email,
    password: data.password,
    userRepository: authUserRepository,
    session: authState
  });

  if (!result.success) {
    showToast(result.message);
    return;
  }

  // US02: The authentication service stores which user owns the current workspace.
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
