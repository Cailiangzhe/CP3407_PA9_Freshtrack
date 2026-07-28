# FreshTrack Delivered Solution

FreshTrack is a completed Iteration 3 smart-pantry application that helps households use food before it expires, plan shopping, and understand food outcomes. The submitted release implements US01-US15; shared-household mode and external reminders remain clearly identified future scope.

## Product at a Glance

![FreshTrack login](ui-design/login-desktop.png)

Users register or log in through separate authentication pages. Flask sessions protect each account's private workspace, while password hashes remain on the server.

![FreshTrack pantry workspace](ui-design/pantry-desktop.png)

The main workspace combines pantry entry, expiry risk, use-soon filtering, shopping, recipes, smart suggestions, and food-outcome recording in one responsive workflow.

![FreshTrack dashboard](ui-design/dashboard-desktop.png)

The dashboard gives an immediate summary of pantry quantity, near-expiry food, and recorded food outcomes.

## Delivered Workflows

- **Account and privacy:** registration, login, logout, Flask sessions, password hashing, role checks, and per-user record ownership.
- **Pantry management:** add, view, search, edit, and delete food with date, quantity, category, and price validation.
- **Waste reduction:** Expired, High, Medium, and Low labels; a seven-day use-soon view; fifteen local recipes plus TheMealDB enrichment.
- **Shopping support:** private checklist items, completion status, low-stock suggestions, and missing recipe ingredients.
- **Outcome tracking:** transactional Eaten, Expired, Discarded, and Donated history with dashboard summaries.
- **Demonstration support:** responsive desktop/mobile layouts, MySQL health reporting, protected admin inspection, automated tests, and CI.

## Iteration Delivery Record

The estimates below are the user-story estimates used for planning. Team capacity and velocity were reviewed separately during the practicals.

| Iteration | Planned scope | Planned estimate | Accepted delivery | Git evidence |
|---|---|---:|---|---|
| Iteration 1 | US01-US06 | 11.5 developer-days | Account, private pantry, food entry/list, and expiry risk completed. | [`3cf1a6d`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/3cf1a6d), [`b5c8217`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/b5c8217) |
| Iteration 2 | US07-US11 | 10.0 developer-days | Pantry update, use-soon, shopping, recipes, and food outcomes completed. | [`c343d8b`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/c343d8b), [`92883fe`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/92883fe), [`363e60a`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/363e60a) |
| Iteration 3 | US12-US15 | 11.0 developer-days | Dashboard, smart suggestions, responsive layout, MySQL, testing, and admin support completed. | [`5a6cedc`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/5a6cedc), [`4702584`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/4702584), [`fcfd64c`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/fcfd64c), [`621a612`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/621a612) |

US16-US17 were not added late to the release. Keeping them in future scope protected the accepted US01-US15 workflows from uncontrolled scope growth.

## Demonstration and Feedback Record

This table records feedback actually raised during practical reviews and team demonstrations. It does not invent external client quotations.

| Review feedback | Implemented response | Evidence |
|---|---|---|
| A formal project should not place every responsibility in one HTML file. | Authentication, pantry, dashboard, and admin responsibilities were separated into pages, CSS, controllers, utilities, API client, and backend modules. | Project structure and [architecture](architecture.md) |
| Date entry should be understandable in English and should not require manual typing. | Purchase and expiry inputs use `YYYY-MM-DD`, native picker controls, visible Pick buttons, and duplicate browser/server validation. | Pantry interface and US07 implementation |
| Login and registration were clearer as separate tasks. | `index.html` now contains only login and `register.html` contains only registration, with direct navigation between them. | [`e5ed28b`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/e5ed28b) |
| The authenticated workspace looked too plain for a final demonstration. | A responsive application shell, navigation rail, status cards, restrained colour system, and mobile table layout were introduced. | [`a000897`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/a000897), [interface evidence](interface-design.md) |
| Recipe images and uncommon pantry ingredients needed more relevant results. | TheMealDB filter/lookup requests, ingredient aliases, image matching, and fifteen local fallback recipes were added. | [`1dc3e1c`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/commit/1dc3e1c) |
| Expiry colours needed an explanation rather than relying on colour alone. | A text-labelled risk guide now explains every colour and day boundary. | Pantry interface and US06 tests |

## Week 10 Demonstration Path

1. Register a new user and show that the account enters a private pantry.
2. Add food with the date pickers and demonstrate validation for a reversed date range.
3. Add near-expiry and later-expiry items, then compare the risk labels and Use Soon view.
4. Edit a pantry item and add or complete a shopping-list item.
5. Show a local/API recipe match and add a smart suggestion to the shopping list.
6. Record a food outcome and show the pantry and dashboard update.
7. Log in as an administrator and show the protected, allowlisted support snapshot.
8. Show the GitHub Actions result and the 125-test local baseline.

## Delivery Quality Gates

- US01-US15 are marked delivered and mapped to automated evidence on the [Testing page](testing.md).
- JavaScript and Python suites contain 125 passing tests with zero local failures.
- GitHub Actions runs both suites on every push and pull request.
- The Docker Compose image build and container acceptance workflow completed successfully with healthy app and MySQL services.
- The `/api/health` endpoint checks the configured MySQL connection.
- Production mode requires an explicit secret key and uses secure cookies by default; the local HTTP container demonstration uses an explicit documented override.
- Only approved pages and assets are publicly served; `.env`, backend source, tests, SQL, and documentation return 404.
- The [Deployment Guide](deployment.md) provides both native local and repeatable container deployment paths.

## Release Scope

This is a demonstration-ready v1 release, not a claim of a public cloud service. Its deployment target is a repeatable local or hosted container environment with Flask behind Gunicorn and a dedicated MySQL database. The container definition can be moved to a managed container platform later without changing application layers.
