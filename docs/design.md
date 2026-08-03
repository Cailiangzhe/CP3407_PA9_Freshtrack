# FreshTrack Design Documentation

This documentation describes the implemented Iteration 3 system. It connects the original user stories to the current interface, Flask service architecture, MySQL schema, and external recipe integration.

## Design Objectives

- Keep pantry, shopping, and food-outcome records private to the authenticated user.
- Make expiry risk and use-soon decisions immediately understandable.
- Separate interface, application, service, repository, and database responsibilities.
- Support automated testing through dependency injection and small service boundaries.
- Provide responsive user workflows on desktop and mobile.
- Keep external recipe failures from blocking the core pantry workflow.

## Brand Identity

![FreshTrack logo](../assets/images/freshtrack-logo.png)

The FreshTrack identity combines three project ideas in one compact mark: a pantry outline represents stored household food, a green leaf represents freshness and waste reduction, and an amber check represents reliable inventory tracking. Deep green provides continuity with the implemented interface, while the restrained amber accent highlights action without competing with expiry-risk colours.

The horizontal logo is used on login and registration pages, authenticated workspace navigation, repository documentation, and the final report. A compact mark is also supplied for browser tabs. Both assets retain clear spacing and legibility at desktop and mobile sizes.

## Design Evidence

| Document | Evidence provided |
|---|---|
| [System Architecture](architecture.md) | Browser, Flask, service, repository, MySQL, and TheMealDB boundaries |
| [Class Diagram](class-diagram.md) | Current backend classes and their responsibilities |
| [Database Design](database-design.md) | Entity relationships, ownership rules, indexes, and transaction choices |
| [Login Sequence](login-sequence-diagram.md) | Authentication, password verification, session creation, and failure paths |
| [Add Food Sequence](add-food-sequence-diagram.md) | Client validation, authenticated API request, persistence, and refresh |
| [Interface Design](interface-design.md) | Page responsibilities, visual rules, accessibility, responsive behaviour, and screenshots |

## Design Tool Evidence

| Design area | Online tool | Editable source | Repository preview |
|---|---|---|---|
| Component architecture | [diagrams.net](https://app.diagrams.net/) | [`architecture-online.drawio`](diagrams/architecture-online.drawio) | [`architecture-online.svg`](diagrams/architecture-online.svg) |
| Class and sequence diagrams | [Mermaid Live Editor](https://mermaid.live/) | [Mermaid source directory](diagrams) | GitHub-rendered diagrams in the linked design pages |
| Database ERD | [diagrams.net](https://app.diagrams.net/) | [`database-erd-online.drawio`](diagrams/database-erd-online.drawio) | [`database-erd-online.svg`](diagrams/database-erd-online.svg) |
| Interface prototype | [Figma](https://www.figma.com/) | [FreshTrack Initial Low-Fidelity Prototype](https://www.figma.com/design/KHkOIwmnNxlfgPvChsrr67) | [`freshtrack-figma-prototype.png`](ui-design/freshtrack-figma-prototype.png) |
| Interface wireframe archive | [diagrams.net](https://app.diagrams.net/) | [`freshtrack-interface-prototype.drawio`](ui-design/freshtrack-interface-prototype.drawio) | [`freshtrack-interface-prototype.svg`](ui-design/freshtrack-interface-prototype.svg) |

The Figma file is the primary editable interface prototype and retains the initial black-and-white desktop and mobile interaction frames. The `.drawio` files use the native diagrams.net XML format and remain as supplementary editable design evidence. They can be reviewed or edited online by opening [diagrams.net](https://app.diagrams.net/) and selecting **File > Open From > Device**. Mermaid sources remain available for the class and sequence diagrams, while the implemented MySQL schema can be inspected in MySQL Workbench.

## Implemented Component Model

| Layer | Main components | Responsibility |
|---|---|---|
| Interface | HTML pages and `assets/css/styles.css` | Semantic page structure, responsive layout, forms, tables, and visual status |
| Browser controllers | `auth.js`, `pantry.js`, `dashboard.js`, `admin.js`, `main.js` | Page interaction, rendering, validation, and navigation |
| Browser utilities | `api.js`, `pantry-utils.js`, `dashboard-utils.js`, `shopping-suggestions.js` | HTTP requests and reusable deterministic calculations |
| Flask application | `backend/app.py` and route blueprints | Application setup, sessions, route protection, HTTP validation, and responses |
| Services | Authentication and food-outcome services | Business rules, password checking, transaction coordination, and testable dependencies |
| Repositories | User, food, shopping, and food-outcome repositories | Parameterised SQL and persistence-specific operations |
| Data store | MySQL through SQLAlchemy | Durable relational storage and foreign-key ownership |
| External service | TheMealDB | Optional recipe enrichment with local fallback recipes |

## User-Story Traceability

| Stories | Implemented design area |
|---|---|
| US01-US02 | Registration, login, logout, password hashing, and Flask sessions |
| US03 | Ownership filtering in repository queries and protected API routes |
| US04-US08 | Pantry create, read, update, delete, search, expiry risk, and use-soon workflow |
| US09 | User-owned shopping list with completion status |
| US10 | Local recipe catalogue plus TheMealDB enrichment and fallback behaviour |
| US11 | Transactional food-outcome recording and pantry updates |
| US12 | Dashboard totals, near-expiry table, and outcome summary |
| US13 | Low-stock and missing-recipe-ingredient shopping suggestions |
| US14 | Desktop and mobile responsive layouts |
| US15 | Role-protected admin/testing support view and automated test support |
| US16-US17 | Deliberately retained as future scope |

## Key Design Decisions

### Account Privacy

The browser never chooses an owner identifier. Flask reads the authenticated user id from the server session, and repository queries include that id when reading or changing private records. This prevents one account from requesting another account's pantry data by changing a request payload.

### Password and Session Security

Passwords are stored as Werkzeug hashes rather than plaintext. Successful login creates a server-managed Flask session; failed authentication returns a generic message. Production startup requires an explicit secret key and rejects unsafe development settings.

### Data Integrity

MySQL foreign keys connect foods, shopping items, and outcomes to users. Food outcomes are recorded within a database transaction so a pantry change and its outcome record succeed or fail together.

### Recipe Resilience

TheMealDB enriches recipe coverage, but local recipes remain available when the external service is slow or unavailable. The external API is therefore an optional enhancement rather than a dependency for core pantry operations.

### Maintainability and Testing

Routes delegate business behaviour to services and repositories. Pure calculation modules support fast JavaScript unit tests, while Python unit, integration, security, and mock tests verify backend behaviour. This structure supports SRP and reduces duplicated rules.

## Final Design Status

The design documentation reflects the code on the Iteration 3 `main` baseline. US01-US15 are implemented; US16 shared household mode and US17 external reminders remain outside the submitted scope.
