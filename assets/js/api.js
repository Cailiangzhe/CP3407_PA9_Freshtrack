(function createFreshTrackApi(root, factory) {
  const api = factory(root && root.fetch ? root.fetch.bind(root) : null);

  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FreshTrackApi = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function apiFactory(defaultFetch) {
  class ApiError extends Error {
    constructor(message, status) {
      super(message);
      this.name = "ApiError";
      this.status = status;
    }
  }

  // Builds an API client around an injected fetch function so network behaviour can be mocked in tests.
  function createApiClient(fetchImplementation = defaultFetch) {
    if (!fetchImplementation) throw new Error("A fetch implementation is required.");

    // Sends one same-origin request and converts unsuccessful responses into safe API errors.
    async function request(path, options = {}) {
      const response = await fetchImplementation(path, {
        ...options,
        credentials: "same-origin"
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new ApiError(body.message || "The request could not be completed.", response.status);
      }

      return body;
    }

    // Sends JSON to an authentication endpoint.
    function postAuthentication(path, data) {
      return request(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
    }

    return {
      getSession: () => request("/api/auth/session"),
      login: (email, password) => postAuthentication("/api/auth/login", { email, password }),
      logout: () => postAuthentication("/api/auth/logout", {}),
      register: (name, email, password) => postAuthentication("/api/auth/register", { name, email, password })
    };
  }

  return {
    ApiError,
    createApiClient,
    ...(defaultFetch ? createApiClient(defaultFetch) : {})
  };
});
