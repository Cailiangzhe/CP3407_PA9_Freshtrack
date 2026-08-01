# FreshTrack Architectural Design

FreshTrack uses a layered web architecture that separates browser presentation, HTTP transport, business rules, persistence, and external recipe data. This structure supports the Single Responsibility Principle and makes each layer replaceable in automated tests.

## System Context

```mermaid
flowchart LR
    User[User browser]
    Admin[Admin browser]
    MealDB[TheMealDB public API]

    subgraph Frontend[Frontend - HTML, CSS, JavaScript]
        Pages[Login, Register, Pantry, Dashboard, Admin]
        Controllers[Page controllers]
        Utils[Domain utility modules]
        ApiClient[FreshTrack API client]
    end

    subgraph Backend[Flask application]
        App[Application factory and public-file allowlist]
        Routes[Auth, Food, Shopping, Outcome, Admin routes]
        Services[Validation, ownership, authentication, admin rules]
        Repositories[MySQL repositories]
    end

    Database[SQLAlchemy engine]
    MySQL[(MySQL freshtrack_cp3407)]

    User --> Pages
    Admin --> Pages
    Pages --> Controllers
    Controllers --> Utils
    Controllers --> ApiClient
    ApiClient -->|JSON and session cookie| App
    App --> Routes
    Routes --> Services
    Services --> Repositories
    Repositories --> Database
    Database --> MySQL
    Controllers -->|Public HTTPS requests| MealDB
```

The editable Mermaid source is available in [`diagrams/architecture.mmd`](diagrams/architecture.mmd). GitHub renders this source online, and it can also be opened in the Mermaid Live Editor.

## Online UML Tool Evidence

The component architecture is also supplied in the native diagrams.net format so the submitted UML-style component model can be inspected and edited with an online diagram tool.

![FreshTrack component architecture](diagrams/architecture-online.svg)

- Online editor: [diagrams.net](https://app.diagrams.net/)
- Editable source: [`architecture-online.drawio`](diagrams/architecture-online.drawio)
- Repository preview: [`architecture-online.svg`](diagrams/architecture-online.svg)
- Traceability: the diagram follows the implemented Browser UI, Client Logic, Flask Routes, Services, Repositories, MySQL, and optional recipe-source boundaries.

## Layer Responsibilities

| Layer | Main components | Responsibility |
|---|---|---|
| Presentation | `index.html`, `register.html`, `pantry.html`, `dashboard.html`, `admin.html`, `styles.css` | Accessible page structure, responsive layout, forms, tables, feedback, and navigation. |
| Browser controllers | `auth.js`, `pantry.js`, `shopping.js`, `recipes.js`, `outcomes.js`, `dashboard.js`, `admin.js` | Coordinate page events and render application state. |
| Browser domain utilities | `pantry-utils.js`, `shopping-utils.js`, `recipe-utils.js`, `outcome-utils.js`, `dashboard-utils.js`, `smart-shopping-utils.js` | Pure calculations and filtering rules that can be tested without a browser. |
| HTTP client | `api.js` | Send JSON requests, include the Flask session cookie, and normalise safe error messages. |
| Routes | Flask blueprints in `backend/*_routes.py` | Authenticate requests, translate HTTP input, and return JSON status codes. |
| Services | `AuthService`, `FoodService`, `ShoppingService`, `OutcomeService`, `AdminService` | Apply validation, ownership, authentication, transaction, and authorisation rules. |
| Repositories | `backend/*_repository.py` | Execute parameterised SQL and map MySQL rows into browser-facing records. |
| Persistence | `Database`, MySQL schema | Maintain private user data, foreign keys, indexes, and transactions. |
| External data | TheMealDB | Supply public recipe images and additional recipe candidates without a private API key. |

## Deployment Boundary

Flask exposes only the approved HTML pages and the `assets/` directory. Files such as `.env`, backend source, tests, diagrams, and SQL scripts are outside the public web boundary. In production, a secure session cookie and an explicit secret key are required.

## Quality Rationale

- Route, service, and repository separation keeps HTTP details out of business rules and SQL out of controllers.
- Repository injection lets backend tests use mocks without a live MySQL dependency.
- Pure JavaScript utility modules make expiry, dashboard, recipe, and shopping rules deterministic and easy to test.
- User identity comes from the signed Flask session, never from a browser-supplied `userId`.
- Recipe suggestions retain fifteen local recipes so the main feature still works when TheMealDB is unavailable.
