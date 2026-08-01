# FreshTrack Final Rubric Evidence Index

This index maps the final FreshTrack repository to all eight CP3407 project criteria. It identifies inspectable evidence; it does not claim or predetermine the assessor's mark.

## Fast Review Path

1. Read the [Final Project Report](project-report.md) for the complete technical narrative.
2. Inspect the [Product Backlog](../README.md#product-backlog) and [Delivered Solution](delivered-solution.md) for planned versus accepted scope.
3. Open the [Design Documentation](design.md) for architecture, database, interface, class, and sequence evidence.
4. Open the [Testing page](testing.md) and the latest [GitHub Actions result](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/actions/workflows/tests.yml).
5. Use the [Engineering Process page](engineering-process.md) to inspect Issues, branches, Pull Requests, iteration reviews, defects, and team assignments.
6. Follow the [Deployment Guide](deployment.md) for a native or container demonstration.

## Evidence Summary

| Criterion | Primary evidence | Verifiable result |
|---|---|---|
| 1. Requirements | README backlog, iteration plan, delivery record | US01-US15 planned, estimated, prioritised, delivered; US16-US17 deferred |
| 2. Design | Design index and editable diagrams | Architecture, class, database, sequence, and responsive interface designs |
| 3. Implementation / Code | Delivered solution, source modules, deployment | Complete private pantry and waste-reduction workflow across frontend, API, and MySQL |
| 4. Test | Testing page, 125 tests, CI | US01-US15 acceptance mapping with unit, mock, integration, security, and workflow tests |
| 5. Version control | Engineering process, GitHub history, contribution workflow | Issue-first branches, focused commits, Pull Requests, CI, retest, and merge evidence |
| 6. Building and development tools | Development tools and deployment pages | Native and container builds, pinned libraries, automation, health checks, and API fallback |
| 7. Agile software engineering | Three iteration reviews and project tracking | Prioritised increments, estimates, velocity review, backlog adjustment, feedback, and DoD |
| 8. Project technical writing | Final report and linked evidence set | Consistent, navigable, evidence-based planning, design, test, delivery, and operations pages |

## 1. Requirements

**Evidence**

- The [requirements and backlog](../README.md#requirements) define priorities, developer-day estimates, status, and complete user-story wording.
- The [iteration plan](../README.md#iteration-plan) orders account/privacy work before waste-reduction and reporting features.
- The [delivery record](delivered-solution.md#iteration-delivery-record) compares every planned increment with its accepted result and Git evidence.
- US16-US17 are explicitly future scope, demonstrating scope control rather than an unreported shortfall.

**Verification:** US01-US15 are marked Done and map to automated acceptance evidence; the estimated release workload is 32.5 developer-days across three iterations.

## 2. Design

**Evidence**

- [Architecture](architecture.md) explains browser, Flask, service, repository, MySQL, and external API boundaries and includes an editable diagrams.net component model.
- [Class Diagram](class-diagram.md) represents the implemented backend classes and responsibilities using Mermaid UML source.
- [Database Design](database-design.md) documents entities, ownership, foreign keys, indexes, and transaction choices and includes an editable diagrams.net ERD.
- [Login Sequence](login-sequence-diagram.md) and [Add Food Sequence](add-food-sequence-diagram.md) show successful and failure interactions.
- [Interface Design](interface-design.md) links an editable Figma low-fidelity prototype to page responsibilities, accessibility, responsive behaviour, design evolution, and final screenshots. A diagrams.net source remains as supplementary repository-native evidence.

**Verification:** The editable Figma prototype, repository PNG preview, native `.drawio` sources, Mermaid sources, SVG previews, implementation screenshots, and SQL schema evidence are retained or directly linked. Every design page connects design decisions to implemented components.

## 3. Implementation / Code

**Evidence**

- The [Delivered Solution](delivered-solution.md) illustrates the product, feedback responses, demonstration path, quality gates, and release scope.
- Frontend controllers and pure utility modules separate rendering from deterministic business rules.
- Flask routes, services, and repositories separate HTTP, validation, and persistence responsibilities.
- MySQL ownership rules, session authentication, role protection, and safe public-file serving support privacy and integrity.
- The [Deployment Guide](deployment.md) records a successful application/MySQL container acceptance run.

**Verification:** US01-US15 form one demonstrable workflow from registration through private pantry use, shopping, recipes, outcomes, dashboard, and protected support inspection.

## 4. Test

**Evidence**

- The [Testing page](testing.md) documents the strategy, TDD history, US01-US15 acceptance mapping, datasets, commands, and CI.
- `tests/*.test.js` contains 82 JavaScript unit, mock, contract, and responsive checks.
- `tests/test_*.py` contains 43 Python unit, route, integration, security, and stateful acceptance tests.
- `.github/workflows/tests.yml` runs documentation verification and both test suites in a clean environment.

**Verification:** 125 automated tests pass with zero failures. Privacy, boundary dates, invalid input, empty states, repository exceptions, external API failure, and role access are represented.

## 5. Version Control

**Evidence**

- The [Engineering Process](engineering-process.md) records real Issue, assignment, branch, commit, Pull Request, CI, defect, and merge examples.
- [CONTRIBUTING.md](../CONTRIBUTING.md) defines the Issue-to-merge workflow and Definition of Done.
- The repository includes structured bug and Pull Request templates.
- Feature, fix, test, documentation, and delivery branches preserve meaningful separation.

**Verification:** Each iteration has merged Pull Request evidence, focused commits, and CI checks rather than one final bulk upload.

## 6. Building and Development Tools

**Evidence**

- The [Development and Build Tools page](development-tools.md) identifies each selected tool/library, its project use, and its engineering benefit.
- `package.json` provides repeatable JavaScript, Python, mock, combined, and documentation checks.
- Pinned Python requirement files, Dockerfile, Docker Compose, health checks, and Gunicorn support reproducible execution.
- TheMealDB enrichment is isolated behind safe timeout/fallback behaviour.

**Verification:** Developers can use a native Flask/MySQL path or a production-like container path, while GitHub Actions reproduces quality checks without private credentials.

## 7. Agile Software Engineering

**Evidence**

- Three iterations organise stories by dependency, priority, estimate, and user outcome.
- Iteration review Issues record completed work, actual velocity, unfinished work, and adjusted backlogs.
- The [Iteration 2](engineering-process.md#iteration-2-burn-down) and [Iteration 3](engineering-process.md#iteration-3-burn-down) burn-down graphs compare ideal and actual remaining work using each iteration's working-day countdown.
- GitHub Projects exposes Todo, In Progress, and Done states; assignments distribute planning, development, database, test, and documentation work.
- Practical feedback became focused improvements such as page separation, date controls, risk guidance, interface polish, recipe matching, responsive layouts, and deployment hardening.

**Verification:** The [agile iteration table](engineering-process.md#agile-iteration-evidence) links planning/review Issues to accepted outcomes, and the Definition of Done joins implementation, testing, documentation, review, and retest.

## 8. Project Technical Writing

**Evidence**

- The [Final Project Report](project-report.md) provides one coherent account from problem and planning through design, implementation, verification, deployment, limitations, and conclusion.
- Separate authoritative pages keep diagrams, testing, operations, delivery, tools, and process evidence readable and maintainable.
- The [Changelog](../CHANGELOG.md) records iteration-level delivery and deferred scope.
- The README provides a concise project entry point and direct navigation.

**Verification:** `npm run verify:docs` checks that the required evidence set exists and all repository-local Markdown links resolve. GitHub Actions executes this check on every push and Pull Request.

## Final Submission Check

- [x] US01-US15 delivery status matches implementation and tests.
- [x] US16-US17 remain clearly identified future scope.
- [x] Architecture, class, database, sequence, and interface evidence is linked.
- [x] Automated acceptance evidence covers every delivered story.
- [x] Native and Docker deployment paths are documented.
- [x] Version control, agile, tools, and technical writing evidence is indexed.
- [x] Required evidence pages and local links are checked automatically.
- [x] No private password or `.env` value is included in the submission.
