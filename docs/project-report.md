# FreshTrack Final Project Report

| Project | FreshTrack - Smart Pantry and Food Waste Reduction App |
|---|---|
| Course | CP3407 Advanced Software Engineering |
| Team | PA9 |
| Submitted scope | US01-US15 |
| Release | 1.0.0 |
| Delivery model | Three agile iterations |

## Executive Summary

FreshTrack addresses a practical household problem: food is often forgotten after purchase, bought twice, or discarded because expiry information is difficult to see at the right time. The project delivered a responsive web application that gives each user a private pantry, highlights expiry risk, supports shopping and recipe planning, records food outcomes, and summarises pantry activity.

The team delivered the planned US01-US15 scope across three iterations. The final system combines a modular HTML/CSS/JavaScript frontend, authenticated Python Flask API, service and repository layers, MySQL persistence, TheMealDB enrichment, automated tests, continuous integration, and repeatable container deployment. US16 shared-household mode and US17 external reminders remain explicitly deferred rather than being presented as incomplete release features.

## Problem and Users

The target users are students in shared accommodation, working adults, home cooks, and budget-conscious shoppers. Early requirements work identified four priorities:

- updating pantry information must be quick enough for everyday use;
- food requiring attention must be visible without manual calculation;
- suggestions must support practical decisions rather than add administrative work;
- one account must never expose another account's pantry or outcome data.

These priorities became the ordered requirements and user stories in the [product backlog](../README.md#product-backlog).

## Planning and Scope Control

Stories were prioritised by dependency and user value. Account access and private pantry records were delivered before waste-reduction workflows; dashboard and support capabilities followed after the core data flow existed.

| Iteration | Stories | Estimate | Accepted outcome |
|---|---|---:|---|
| 1 | US01-US06 | 11.5 developer-days | Accounts, private pantry, food entry/list, and expiry risk |
| 2 | US07-US11 | 10.0 developer-days | Record maintenance, use-soon, shopping, recipes, and outcomes |
| 3 | US12-US15 | 11.0 developer-days | Dashboard, smart suggestions, responsive UI, MySQL, testing, and admin support |

Velocity and completed-versus-unfinished reviews were used to adjust later iteration plans. US16-US17 were kept outside the release because adding them late would have reduced the time available to test and stabilise accepted workflows. The [engineering process](engineering-process.md#agile-iteration-evidence) links the corresponding planning and review Issues.

## Delivered Solution

The completed release provides:

- registration, login, logout, password hashing, Flask sessions, and role checks;
- private pantry add, view, search, update, delete, date validation, and expiry risk;
- a seven-day use-soon view and food-outcome recording;
- shopping list management and smart low-stock/missing-ingredient suggestions;
- fifteen local recipes with ingredient aliases and optional TheMealDB enrichment;
- pantry and outcome dashboard summaries;
- responsive desktop/mobile pages and a protected admin support view.

Screenshots, feedback responses, and an eight-step demonstration path are recorded on the [Delivered Solution page](delivered-solution.md).

## Architecture and Design

FreshTrack uses a layered design:

1. HTML pages define focused login, registration, pantry, dashboard, and admin views.
2. Browser controllers coordinate forms, rendering, navigation, and feedback.
3. Pure JavaScript utility modules contain deterministic business rules that can be tested without a browser.
4. A shared API client communicates with authenticated Flask routes.
5. Flask route, service, and repository layers separate HTTP concerns, validation, and persistence.
6. MySQL stores users, food, shopping items, and outcomes with owner relationships.
7. TheMealDB is an optional external boundary; local recipes keep the core feature available during API failure.

The [Design Documentation](design.md) links the architecture, class model, database ERD, login and add-food sequences, interface rationale, editable Mermaid sources, and implemented component traceability.

The final visual identity combines a pantry outline, green leaf, and amber check to represent food storage, freshness, waste reduction, and reliable tracking. The same logo is applied to authentication pages, authenticated navigation, browser tabs, repository documentation, and the final written report.

![FreshTrack logo](../assets/images/freshtrack-logo.png)

## Implementation Decisions

The implementation favours explicit ownership and controlled failure behaviour:

- repository queries include the authenticated user ID for private records;
- passwords are hashed and never returned through APIs or admin responses;
- supported food outcomes are allowlisted and recorded transactionally with pantry removal;
- client validation improves feedback, while server validation remains authoritative;
- the admin endpoint exposes only an allowlisted support snapshot;
- public file serving denies backend source, SQL, tests, documentation, and environment files;
- recipe API failures return local suggestions instead of breaking the pantry workflow.

These choices preserve privacy, data integrity, testability, and demonstration reliability.

## Verification and Test-Driven Development

The final automated baseline contains **125 passing tests**:

| Suite | Tests | Coverage focus |
|---|---:|---|
| JavaScript unit and mock | 82 | UI structure, business rules, API contracts, aliases, boundaries, responsive markup, and safe failures |
| Python unit, integration, security, and acceptance | 43 | Routes, services, sessions, ownership, repositories, admin roles, configuration, and complete workflows |

Tests retain user-story identifiers and cover US01-US15 acceptance expectations. Boundary datasets include expired/day-0/day-3/day-4/day-7/day-8 food, two-account privacy records, invalid quantities/prices/dates, empty states, external API failure, repository exceptions, and user/admin roles.

GitHub Actions runs documentation verification and both automated suites on pushes and pull requests. The [Testing page](testing.md) explains the TDD cycle, test data, acceptance mapping, commands, and completion rule.

## Agile and Version Control

The team used GitHub Issues and Projects to assign stories and engineering tasks, estimate work, track Todo/In Progress/Done states, record iteration reviews, and retain visible future work. Purpose-named branches separated features, fixes, tests, documentation, and deployment. Focused commits and pull requests preserved reviewable history, while CI provided a repeatable integration gate.

The [Engineering Process page](engineering-process.md) records repository counts, team assignments, examples from each iteration, defect tracking, the Definition of Done, and the contribution workflow.

## Development and Deployment

Native development uses Flask with local MySQL. The production-like path uses Docker Compose, Gunicorn, MySQL 8.4, container health checks, and persistent database storage. Configuration comes from environment variables; private secrets are excluded from version control.

The [Development Tools page](development-tools.md) explains why each tool or library was selected. The [Deployment Guide](deployment.md) contains native and container startup, database creation, secret handling, health verification, shutdown, security decisions, and an acceptance checklist.

## Limitations and Future Work

The submitted system is a demonstration-ready release rather than a public cloud service. Its main limitations are:

- no shared pantry membership or invitation model;
- no email, push, or scheduled background reminder service;
- no offline-first synchronisation;
- external recipe quality depends on TheMealDB coverage, although local fallback prevents feature failure;
- the administrator view is support-oriented rather than a complete moderation product.

Shared households and external reminders remain US16-US17 future scope. They should begin with privacy, scheduling, notification-consent, and migration design before implementation.

## Conclusion

FreshTrack delivered the planned US01-US15 scope in dependency order and converted practical feedback into visible product improvements. The final release integrates an accessible responsive interface, authenticated MySQL data ownership, useful waste-reduction workflows, resilient recipe support, automated acceptance evidence, and repeatable deployment. The repository keeps planning, design, code, tests, operations, and engineering history connected so the delivered claims can be independently checked.

The [Rubric Evidence Index](rubric-evidence.md) provides the final criterion-by-criterion review path, while the [Changelog](../CHANGELOG.md) records the three increments that produced release 1.0.0.
