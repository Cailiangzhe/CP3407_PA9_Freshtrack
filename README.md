<p align="center">
  <img src="assets/images/freshtrack-logo.png" alt="FreshTrack logo" width="460">
</p>

# FreshTrack - Smart Pantry and Food Waste Reduction App

[![FreshTrack tests](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/actions/workflows/tests.yml)

FreshTrack is a household pantry application that helps people notice food before it expires, reduce avoidable food waste, and plan grocery purchases. It was developed as a team project for **CP3407 Advanced Software Engineering** at James Cook University (Group **PA9**).

> **Project stage:** Iteration 3 completed. User stories US01-US15 are implemented; US16-US17 remain future scope.

## Overview

FreshTrack gives each user a private pantry containing food name, category, quantity, purchase date, expiry date, and estimated price. The application:

- shows a use-soon list with Expired, High, Medium, and Low risk labels;
- suggests recipes from fifteen local fallback recipes and TheMealDB enrichment;
- manages a shopping list with low-stock and missing-ingredient suggestions;
- records whether food was eaten, expired, discarded, or donated;
- presents pantry and food-outcome summaries on a dashboard;
- stores account-owned records in MySQL through an authenticated Flask API;
- provides a protected admin support view for testing and demonstration.

The design priorities come from early user interviews: updates must be fast, expiry must be immediately visible, recipes must be practical, and account-level privacy must be treated as a core requirement.

## Target Users

Students in shared accommodation, working adults with a weekly grocery routine, home cooks, and budget-conscious shoppers.

## Team

| Name | Role |
|---|---|
| Bo Yuan | Project Manager / Backend Developer |
| Shiheng Wang | Frontend Developer / UI Designer |
| Liangzhe Cai | Database Designer / Tester / Documentation |

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | HTML, CSS, and JavaScript |
| Backend | Python Flask |
| Database | MySQL through SQLAlchemy |
| External data | TheMealDB recipe API with local fallback data |
| Version control | Git and GitHub |
| Testing | Node test runner, Python unittest, integration, security, and mock tests |
| Deployment | Docker Compose, Gunicorn, and MySQL 8.4 |
| Project management | GitHub Issues and GitHub Projects |

## Design Documentation

The final design evidence is collected in [FreshTrack Design Documentation](docs/design.md). The approved FreshTrack identity combines a pantry outline, a fresh leaf, and a completion check to represent food storage, freshness, and reliable tracking. The full logo is used on authentication pages and documentation, while the compact mark is used as the browser icon.

The design evidence includes:

- the implemented system architecture;
- a current backend class diagram;
- the MySQL entity-relationship design;
- login and add-food sequence diagrams;
- an editable Figma low-fidelity prototype plus final desktop and mobile interface evidence;
- user-story-to-component traceability and design rationale.

Editable Mermaid diagram sources are stored in [`docs/diagrams`](docs/diagrams).

The initial interface flow can be reviewed in the editable [FreshTrack Figma prototype](https://www.figma.com/design/KHkOIwmnNxlfgPvChsrr67). A permanent PNG preview is also stored with the repository design evidence.

## Testing Documentation

The [FreshTrack Testing page](docs/testing.md) documents the TDD process, test layers, US01-US15 acceptance traceability, boundary and failure datasets, local results, test commands, and continuous integration workflow.

The current automated baseline is **125 passing tests**: 82 JavaScript tests and 43 Python unit, integration, security, and acceptance tests.

## Delivered Solution

The [FreshTrack Delivered Solution page](docs/delivered-solution.md) presents the final US01-US15 product, iteration delivery record, implemented feedback, demonstration path, interface evidence, and release scope.

![FreshTrack pantry workspace](docs/ui-design/pantry-desktop.png)

Two supported execution paths are documented in the [Deployment Guide](docs/deployment.md):

- native Flask with a local MySQL 8 service for development and classroom demonstration;
- Docker Compose with Gunicorn, a dedicated MySQL 8.4 container, health checks, and persistent storage for a repeatable production-like deployment.

A complete Compose image build and container acceptance run is recorded in the Deployment Guide. Both services reached healthy status and the database-backed authentication flow passed.

The container configuration deliberately requires private secrets through `.env`; no passwords are committed to the repository.

## User Guide

The [FreshTrack User Guide](docs/user-guide.md) provides step-by-step instructions for account access, pantry management, expiry risk, use-soon filtering, shopping and smart suggestions, recipes, food outcomes, the dashboard, administrator access, privacy, and troubleshooting.

## Engineering Process and Tools

The [Engineering Process page](docs/engineering-process.md) records the real Issue, project board, branch, commit, Pull Request, CI, defect-tracking, iteration, and Definition of Done workflow used by the team.

The [Development and Build Tools page](docs/development-tools.md) explains how GitHub, modular browser code, Flask, SQLAlchemy, MySQL, automated tests, GitHub Actions, Docker, Gunicorn, Mermaid, and TheMealDB support the delivered solution.

Future changes follow the repository [Contributing Guide](CONTRIBUTING.md), bug form, and Pull Request template so that scope, test evidence, privacy, review, and retesting remain visible.

## Final Assessment Evidence

The [Final Project Report](docs/project-report.md) gives a concise account of the problem, planned scope, delivered system, engineering decisions, quality results, deployment, limitations, and conclusion.

The [Rubric Evidence Index](docs/rubric-evidence.md) maps all eight assessment criteria to specific repository pages, implementation files, tests, Issues, Pull Requests, and verification results. It is the fastest starting point for final review.

The [Changelog](CHANGELOG.md) records the three delivered increments and clearly separates the submitted US01-US15 release from US16-US17 future scope.

Run `npm.cmd run verify:docs` to confirm that the required evidence pages exist and every repository-local Markdown link resolves.

## Requirements

| ID | Requirement | Delivery status |
|---|---|---|
| R1 | Allow users to register, log in, and log out. | Implemented |
| R2 | Keep each account's data separate. | Implemented |
| R3 | Allow users to add and maintain food records with expiry dates. | Implemented |
| R4 | Display a near-expiry and use-soon list. | Implemented |
| R5 | Provide recipe suggestions based on pantry food. | Implemented |
| R6 | Provide a shopping list with optional suggestions. | Implemented |
| R7 | Record whether food was eaten, expired, discarded, or donated. | Implemented |
| R8 | Show a dashboard of pantry and waste outcomes. | Implemented |
| R9 | Consider external reminders after the submitted release. | Future scope |

## Product Backlog

Priority follows the project scale where **10 is highest** and **50 is lowest**. Estimates are planning estimates in developer-days.

| ID | Title | Priority | Estimate | Status |
|---|---|---:|---:|---|
| US01 | Register account | 10 | 2 days | Done |
| US02 | Log in and log out | 10 | 2 days | Done |
| US03 | Private pantry data | 10 | 2 days | Done |
| US04 | Add food item | 10 | 2 days | Done |
| US05 | View pantry list | 10 | 2 days | Done |
| US06 | Expiry risk label | 10 | 1.5 days | Done |
| US07 | Update food records | 20 | 1.5 days | Done |
| US08 | Use-soon list | 20 | 2 days | Done |
| US09 | Shopping list | 20 | 1.5 days | Done |
| US10 | Recipe suggestions | 20 | 3 days | Done |
| US11 | Record food outcome | 20 | 2 days | Done |
| US12 | Basic dashboard | 30 | 3 days | Done |
| US13 | Smart shopping suggestion | 30 | 2 days | Done |
| US14 | Responsive layout | 30 | 2 days | Done |
| US15 | Testing / admin support view | 40 | 4 days | Done |
| US16 | Shared household mode | 40 | 5 days | Future scope |
| US17 | External reminders | 50 | 4 days | Future scope |

<details>
<summary>Full user-story descriptions</summary>

- **US01 - Register account:** As a new user, I want to create an account so that my pantry records can be saved separately from other users.
- **US02 - Log in and log out:** As a returning user, I want to log in and log out so that I can securely access my own workspace.
- **US03 - Private pantry data:** As a user, I want the system to show only my own food, shopping, and waste records so that my data remains private.
- **US04 - Add food item:** As a user, I want to add a food item with key details so that I can track what I own.
- **US05 - View pantry list:** As a user, I want to view and search my pantry list so that I can quickly check what food is available.
- **US06 - Expiry risk label:** As a user, I want each food item to show an expiry risk level so that I know which items need attention first.
- **US07 - Update food records:** As a user, I want to edit or delete food records so that mistakes and changes can be corrected.
- **US08 - Use-soon list:** As a user, I want a list of food close to expiry so that I can plan meals before food is wasted.
- **US09 - Shopping list:** As a user, I want to create and tick off shopping list items so that grocery planning is easier.
- **US10 - Recipe suggestions:** As a user, I want recipe suggestions based on pantry items so that I can use food before it expires.
- **US11 - Record food outcome:** As a user, I want to record whether food was eaten, expired, discarded, or donated so that the app can track outcomes.
- **US12 - Basic dashboard:** As a user, I want a dashboard with near-expiry items and food-outcome summaries so that I can understand my pantry quickly.
- **US13 - Smart shopping suggestion:** As a user, I want low-stock and missing-ingredient suggestions so that I can avoid duplicate buying.
- **US14 - Responsive layout:** As a user, I want the app to work on desktop and mobile so that I can update it at home or while shopping.
- **US15 - Testing / admin support view:** As a developer, I want a protected way to inspect records so that database behaviour can be demonstrated and verified.
- **US16 - Shared household mode:** As a shared-household user, I may want several members to contribute to one pantry.
- **US17 - External reminders:** As a user, I may want email or push expiry reminders without opening the app.

</details>

## Iteration Plan

| Iteration | Focus | Stories | Outcome |
|---|---|---|---|
| Iteration 1 | Core account and pantry management | US01-US06 | Completed |
| Iteration 2 | Waste-reduction workflow | US07-US11 | Completed |
| Iteration 3 | Dashboard, responsive design, suggestions, and demonstration support | US12-US15 | Completed |
| Future scope | Post-submission extensions | US16-US17 | Not scheduled |

## Project Status

The current application includes the planned US01-US15 workflows, MySQL persistence, Flask session authentication, external recipe enrichment with local fallback data, automated frontend and backend tests, responsive layouts, and a role-protected admin support view.

## AI Use Declaration

Generative AI tools were used in a supporting capacity during this project to assist with planning, documentation, implementation suggestions, testing, and troubleshooting. All outputs were reviewed, adapted, and verified by the team.
