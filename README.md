# FreshTrack — Smart Pantry and Food Waste Reduction App

A smart household pantry app that helps people notice food before it expires, cut avoidable food waste, and save money. Built as a team project for **CP3407 Advanced Software Engineering** at James Cook University (Group **PA9**).

> **Project stage:** early requirements discovery, moving into iterative development. The backlog below is preliminary and may change after lecturer and user feedback.

---

## Overview

People rarely waste food on purpose — they forget what they already have, can't see expiry dates at a glance, and shop without a clear plan. FreshTrack tackles this by letting each user keep a private pantry of food items (name, category, quantity, purchase date, expiry date, estimated price) and then:

- Shows a **use-soon list** of items close to expiry, with simple **low / medium / high risk labels**.
- Suggests **simple recipes** built from food the user already owns (local recipe data, no external API).
- Builds a **shopping list** that can flag low-stock or missing recipe ingredients to avoid duplicate buying.
- Records what happened to each item — **eaten, expired, discarded, or donated**.
- Surfaces a **basic dashboard** of pantry status and waste trends.

The design priorities come straight from early user interviews: it must be **fast to update**, make **expiry visible immediately**, keep **recipes simple**, and treat **account-level privacy** as a first-class concern.

---

## Target Users

Students in shared accommodation, working adults with a weekly grocery routine, home cooks, and budget-conscious shoppers — anyone who buys groceries and manages food at home.

---

## Team

| Name | Role |
|---|---|
| Bo Yuan | Project Manager / Backend Developer |
| Shiheng Wang | Frontend Developer / UI Designer |
| Liangzhe Cai | Database Designer / Tester / Documentation |

---

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React / HTML / CSS / JavaScript |
| Backend | Python Flask |
| Database | SQLite (prototype), possible migration to MySQL |
| Version Control | Git and GitHub |
| Testing | Unit, integration, and manual user-acceptance testing |
| Project Management | GitHub Issues / GitHub Projects |

The final stack may be adjusted based on lecturer feedback during the early practical sessions.

---

## Requirements (from user interviews)

Four potential users (Participants A–D) from different household contexts were interviewed. Their feedback was distilled into the following initial requirements:

| ID | Requirement | Status |
|----|-------------|--------|
| R1 | Allow users to register and log in. | Core |
| R2 | Keep each account's data separate (ownership fields such as `user_id`). | Core |
| R3 | Allow users to add and maintain food records with expiry dates. | Core |
| R4 | Display a near-expiry / use-soon list. | Core |
| R5 | Provide simple recipe suggestions using locally stored recipes. | Should have |
| R6 | Provide a manual shopping list with optional suggestions. | Should have |
| R7 | Record whether food was eaten, wasted, or donated. | Should have |
| R8 | Show a basic dashboard of pantry and waste trends. | Could have |
| R9 | Consider external notifications later. | Future |

**Open questions still to resolve:** individual vs. shared-household pantries in v1; the exact thresholds for low/medium/high expiry risk; how much recipe data is "enough" for a demo; how deep the dashboard analytics should go; and whether notifications are excluded from the first release to avoid extra deployment complexity.

---

## Product Backlog

User stories converted from the requirements above. Priority follows the practical scale where **10 is highest** and **50 is lowest**. Estimates are early planning estimates in developer-days.

| ID | Title | Priority | Estimate |
|------|-------|---------:|---------:|
| US01 | Register account | 10 | 2 days |
| US02 | Log in and log out | 10 | 2 days |
| US03 | Private pantry data | 10 | 2 days |
| US04 | Add food item | 10 | 2 days |
| US05 | View pantry list | 10 | 2 days |
| US06 | Expiry risk label | 10 | 1.5 days |
| US07 | Update food records | 20 | 1.5 days |
| US08 | Use-soon list | 20 | 2 days |
| US09 | Shopping list | 20 | 1.5 days |
| US10 | Recipe suggestions | 20 | 3 days |
| US11 | Record food outcome | 20 | 2 days |
| US12 | Basic dashboard | 30 | 3 days |
| US13 | Smart shopping suggestion | 30 | 2 days |
| US14 | Responsive layout | 30 | 2 days |
| US15 | Testing / admin support view | 40 | 2 days |
| US16 | Shared household mode | 40 | 5 days |
| US17 | External reminders | 50 | 4 days |

<details>
<summary>Full story descriptions</summary>

- **US01 — Register account:** As a new user, I want to create an account so that my pantry records can be saved separately from other users.
- **US02 — Log in and log out:** As a returning user, I want to log in and log out so that I can securely access my own workspace.
- **US03 — Private pantry data:** As a user, I want the system to show only my own food, shopping, and waste records so that my data remains private.
- **US04 — Add food item:** As a user, I want to add a food item with key details (name, category, quantity, purchase date, expiry date, estimated price) so that I can track what I own.
- **US05 — View pantry list:** As a user, I want to view and search my pantry list so that I can quickly check what food is available.
- **US06 — Expiry risk label:** As a user, I want each food item to show an expiry risk level so that I know which items need attention first.
- **US07 — Update food records:** As a user, I want to edit or delete food records so that mistakes and changes can be corrected.
- **US08 — Use-soon list:** As a user, I want a list of food that is close to expiry so that I can plan meals before food is wasted.
- **US09 — Shopping list:** As a user, I want to create and tick off shopping list items so that grocery planning is easier.
- **US10 — Recipe suggestions:** As a user, I want simple recipe suggestions based on available pantry items so that I can use food before it expires.
- **US11 — Record food outcome:** As a user, I want to record whether food was eaten, expired, discarded, or donated so that the app can track usage outcomes.
- **US12 — Basic dashboard:** As a user, I want a dashboard with near-expiry items and simple waste summaries so that I can understand my pantry situation quickly.
- **US13 — Smart shopping suggestion:** As a user, I want the app to suggest low-stock or missing recipe ingredients so that I can reduce duplicate buying.
- **US14 — Responsive layout:** As a user, I want the app to work on both desktop and mobile screen sizes so that I can update it at home or while shopping.
- **US15 — Testing / admin support view:** As a developer, I want a simple way to inspect records during testing so that database behaviour can be demonstrated and verified.
- **US16 — Shared household mode:** As a shared household user, I may want multiple members to contribute to one pantry so that shared groceries are easier to manage.
- **US17 — External reminders:** As a user, I may want email or push reminders for expiry dates so that I am alerted without opening the app.

</details>

### Priority rationale

- **Priority 10** stories are required for a meaningful first prototype: accounts, private pantry data, food records, and expiry risk.
- **Priority 20** stories directly support the food-waste reduction goal: use-soon planning, recipes, shopping lists, and food outcomes.
- **Priority 30** stories improve usefulness and presentation quality but can be trimmed if the schedule tightens.
- **Priority 40** stories support testing or future household collaboration but are not essential for the first user-facing version.
- **Priority 50** is future scope — external reminders add deployment and integration complexity.

---

## Iteration Plan

| Iteration | Focus | Stories | Planned outcome |
|---|---|---|---|
| **Iteration 1** | Core account and pantry management | US01–US06 | A user can log in, add pantry items, view their own food records, and see expiry risk. |
| **Iteration 2** | Waste-reduction workflow | US07–US11 | A user can update food records, view use-soon food, manage a shopping list, get simple recipe suggestions, and record outcomes. |
| **Iteration 3** | Polish, dashboard, and demonstration support | US12–US15 | Clearer dashboard, responsive layout, smart suggestions (if time allows), and basic testing/admin support. |
| **Future scope** | Extensions after the first working prototype | US16–US17 | Shared household mode and external reminders, considered only once core features are stable. |

---

## Project Status

Early requirements discovery is complete: the team has formed, the topic is settled, four user interviews have been conducted, and the requirements have been converted into the prioritised backlog and iteration plan above. The next step is iterative implementation, starting with Iteration 1.

---

## AI Use Declaration

Generative AI was used to assist in drafting and structuring the project documentation and this README. All content has been reviewed, edited, and approved by the team before submission. This use is acknowledged in line with the CP3407 assessment guidance, which permits Generative AI for Assessment 3 provided it is appropriately declared.
