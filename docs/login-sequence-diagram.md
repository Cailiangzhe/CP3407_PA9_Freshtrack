# Login Sequence Diagram

This sequence shows how US02 authenticates a user without exposing the stored password hash or accepting a browser-supplied user identity.

```mermaid
sequenceDiagram
    actor User
    participant Page as index.html and auth.js
    participant API as FreshTrackApi
    participant Route as Auth route
    participant Service as AuthService
    participant Repo as MySQLUserRepository
    participant DB as MySQL

    User->>Page: Enter email and password
    Page->>API: login(email, password)
    API->>Route: POST /api/auth/login
    Route->>Service: login(email, password)
    Service->>Repo: find_by_email(normalised_email)
    Repo->>DB: Parameterised SELECT
    DB-->>Repo: User record or no result
    Repo-->>Service: Stored user record
    Service->>Service: Verify password hash

    alt Credentials are valid
        Service-->>Route: Safe user fields
        Route->>Route: Clear old session and set user_id
        Route-->>API: 200 success and session cookie
        API-->>Page: Authenticated user
        Page-->>User: Redirect to pantry.html
    else Credentials are invalid
        Service-->>Route: AuthenticationError
        Route->>Route: Clear session
        Route-->>API: 401 safe error
        API-->>Page: Invalid email or password
        Page-->>User: Display error message
    end
```

Editable source: [`diagrams/login-sequence.mmd`](diagrams/login-sequence.mmd).
