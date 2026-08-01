# FreshTrack Engineering Process

This page records how FreshTrack used version control, GitHub collaboration, and iterative agile development. Git history was checked through 1 August 2026; the Issue and board counts retain the documented 29 July 2026 snapshot.

## Evidence Snapshot

| Evidence | Recorded result | Repository source |
|---|---:|---|
| User stories, tasks, reviews, and bugs | 31 Issues: 28 closed and 3 open | [Issues](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues?q=is%3Aissue) |
| Controlled integration | 20 merged Pull Requests through the final evidence baseline | [Pull Requests](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pulls?q=is%3Apr) |
| Automated quality gate | 125 tests on every push and Pull Request | [GitHub Actions](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/actions/workflows/tests.yml) |
| Planned delivery | US01-US15 completed across three iterations | [Product backlog](../README.md#product-backlog) |
| Deployment evidence | App and MySQL containers reached healthy status | [Deployment verification](deployment.md#verified-deployment-result) |

Issue assignments show participation from all three team members: 15 assignments to `Isaac-wsh`, 8 to `Yuanbo111`, and 7 to `Cailiangzhe`. Assignment counts include user stories, testing, design, review, and planning work rather than code commits alone.

## Final Live Evidence

[![FreshTrack tests](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/actions/workflows/tests.yml)

| Live evidence | Direct review link | Expected final state |
|---|---|---|
| Main branch quality gate | [GitHub Actions workflow](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/actions/workflows/tests.yml) | Documentation verification, 82 JavaScript tests, and 43 Python tests pass. |
| Project tracking | [Repository Projects](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/projects) | The Iteration 3 board shows delivered stories in `Done`. |
| Release source | [`main`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/tree/main) | Final code, tests, design sources, deployment files, and evidence pages are available from one branch. |

### Iteration 3 Board Snapshot

| Board item | Issue | Final status |
|---|---|---|
| Reflect on Iteration 2 and adjust Iteration 3 | [#29](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/29) | Done |
| US14 Responsive layout | [#30](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/30) | Done |
| US12 Basic dashboard | [#31](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/31) | Done |
| US13 Smart shopping suggestions | [#32](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/32) | Done |
| US15 MySQL integration and testing support | [#33](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/33) | Done |

This repository snapshot keeps the final story state reviewable even when the GitHub Project requires collaborator access.

## Version Control Workflow

```mermaid
flowchart LR
    Backlog[Prioritised backlog]
    Issue[Assigned GitHub Issue]
    Board[Todo / In Progress / Done]
    Branch[Purpose-named branch]
    Commit[Focused commits]
    Test[Local automated tests]
    PR[Pull Request]
    CI[GitHub Actions]
    Main[Merge to main]
    Review[Retest and close]

    Backlog --> Issue --> Board --> Branch --> Commit --> Test --> PR --> CI
    CI -->|Pass| Main --> Review
    CI -->|Fail| Commit
```

`main` is the stable integration branch. Work is isolated by purpose so that features, fixes, tests, documentation, and delivery configuration can be reviewed independently.

| Branch pattern | Purpose | Merged example |
|---|---|---|
| `feature/<story-or-workflow>` | User-facing behaviour | [`feature/us14-responsive-layout`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/40) |
| `fix/<problem>` | Defect or security correction | [`fix/security-hardening`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/46) |
| `test/<scope>` | Test-first or acceptance evidence | [`test/acceptance-test-evidence`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/48) |
| `docs/<scope>` | Design or technical documentation | [`docs/final-design-documentation`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/47) |
| `delivery/<scope>` | Deployment and release preparation | [`delivery/production-demo`](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/49) |

Commit subjects use short action-oriented prefixes such as `feat:`, `fix:`, `test:`, `docs:`, and `refactor:`. The repository contains focused examples for feature delivery, regression tests, security fixes, documentation, and production deployment rather than one final bulk upload.

## Pull Request and CI Evidence

Pull Requests provide a visible integration checkpoint between a branch and `main`. Each change can expose its commits, changed files, test result, discussion, and final merge record.

| Delivery stage | Pull Request evidence | What it demonstrates |
|---|---|---|
| Iteration 1 | [PR #6: US06 expiry risk labels](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/6) | Feature branch and story-level merge |
| Iteration 2 | [PR #21: US07](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/21), [PR #26: tests](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/26), [PR #28: completed workflows](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/28) | Incremental feature and test delivery |
| Iteration 3 | [PR #35: MySQL](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/35), [PR #40: responsive layout](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/40), [PR #41: admin support](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/41) | Cross-layer frontend, backend, and database integration |
| Release quality | [PR #46: security](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/46), [PR #48: acceptance testing and CI](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/48), [PR #49: deployment](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/49), [PR #50: engineering evidence](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/pull/50) | Security, regression protection, repeatable delivery, and final process evidence |

GitHub Actions checks out the branch, configures Node.js 22 and Python 3.12, installs backend dependencies, and runs both test suites. A failed check blocks a confident merge and remains visible on the Pull Request, as demonstrated when the Node 22 compatibility issue was corrected before PR #48 merged.

## Issue and Defect Tracking

Every planned story or engineering task can be assigned, labelled, estimated, moved across the project board, and linked to a branch or Pull Request. The project uses `Todo`, `In Progress`, and `Done` board states.

- [Issue #39](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/39) defines the bug reporting and retest workflow.
- [Issue #42](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/42) demonstrates an open bug with `bug` and `severity-low` labels rather than hiding unfinished work.
- [Issue #43](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/43) keeps the Week 10 system test and demonstration preparation visible.
- The repository-level bug template standardises environment, user story, severity, reproduction, evidence, and retest information for new defects.

An Issue is closed only when its acceptance criteria are met or its result is documented. Known future work remains open or in future scope rather than being reported as delivered.

## Agile Iteration Evidence

FreshTrack used three iterations with prioritised user stories, estimates, tasks, status tracking, implementation, testing, review, and backlog adjustment.

| Iteration | Planned scope | Review and adjustment evidence | Delivered outcome |
|---|---|---|---|
| Iteration 1 | US01-US06 | [Issue #13: review and velocity](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/13) | Accounts, private pantry, food entry/list, and expiry risk |
| Iteration 2 | US07-US11 | [Issue #20: backlog from velocity](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/20), [Issue #22: completed vs unfinished](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/22) | Updates, use-soon, shopping, recipes, and food outcomes |
| Iteration 3 | US12-US15 | [Issue #29: retrospective and adjusted plan](https://github.com/Cailiangzhe/CP3407_PA9_Freshtrack/issues/29) | Dashboard, suggestions, responsive UI, MySQL, testing, and admin support |

### Iteration 2 Burn-down

![Iteration 2 burn-down graph](iteration-2-burndown.png)

The graph records **remaining estimated work**, not the velocity ratio. Its x-axis counts working days left from Day 6 to Day 0, and its y-axis shows remaining developer-days from the 10.0 developer-day Iteration 2 backlog. The actual line reaches zero on Day 0 after US07-US11 are completed. With 6 working days and 3 members, team capacity was 18 developer-days and the recorded velocity ratio was `10.0 / 18 = 0.56`.

### Iteration 3 Burn-down

![Iteration 3 burn-down graph](iteration-3-burndown.png)

The Iteration 3 graph uses the same remaining-work convention. Its x-axis counts working days left from Day 9 to Day 0, and its y-axis starts with the 11.0 developer-day US12-US15 backlog. US12, US13, and US14 reduce the remaining work on Work Days 3, 5, and 7. US15 began earlier as cross-layer MySQL, testing, and administrator-support work, but it is counted as complete only on Work Day 9 after its full acceptance conditions were met. With 9 working days and 3 members, team capacity was 27 developer-days and the recorded velocity ratio was `11.0 / 27 = 0.41`.

The team protected the release from late scope growth by retaining US16 shared-household mode and US17 external reminders as future scope. Feedback from each practical demonstration was converted into focused changes, including page separation, date controls, expiry guidance, interface refinement, recipe matching, responsive layouts, and deployment hardening.

## Definition of Done

A FreshTrack change is done when:

- its Issue and acceptance criteria describe the intended outcome;
- implementation remains within the selected iteration scope;
- relevant automated tests pass locally;
- no password, private `.env`, or sensitive source path is exposed;
- a purpose-named branch and meaningful commits preserve the change history;
- the Pull Request passes GitHub Actions and explains verification;
- documentation and user-visible behaviour agree;
- the Issue or known limitation is updated after retesting.

## Technical Writing Map

| Reader question | Authoritative page |
|---|---|
| What is FreshTrack and what was planned? | [README and backlog](../README.md) |
| How is the system designed? | [Design documentation](design.md) |
| How was the solution tested? | [Testing documentation](testing.md) |
| What was delivered and demonstrated? | [Delivered solution](delivered-solution.md) |
| How can the release be deployed? | [Deployment guide](deployment.md) |
| Which tools and libraries were selected? | [Development tools](development-tools.md) |
| How should future changes be contributed? | [Contributing guide](../CONTRIBUTING.md) |
| What is the complete technical narrative? | [Final project report](project-report.md) |
| Where is each assessment criterion evidenced? | [Rubric evidence index](rubric-evidence.md) |

These pages separate planning, design, testing, delivery, operations, and process evidence while using consistent terminology and cross-references.
