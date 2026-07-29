# Contributing to FreshTrack

FreshTrack changes should preserve user privacy, iteration scope, automated test coverage, and a readable Git history.

## 1. Start from an Issue

Before implementation:

1. Create or select a GitHub Issue.
2. State the user story, objective, acceptance criteria, and estimate.
3. Assign an owner and add the Issue to the current project board.
4. Set its status to `Todo` and move it to `In Progress` when work starts.
5. Record dependencies, known limitations, or test data that affect the task.

Use the repository bug form for defects. Do not include passwords, session cookies, private `.env` values, or personal pantry records in screenshots or logs.

## 2. Create a Purpose-named Branch

Create the branch from the latest `main`:

```powershell
git switch main
git pull --ff-only origin main
git switch -c feature/us00-short-description
```

Supported branch patterns:

- `feature/<story-or-workflow>` for user-facing behaviour;
- `fix/<problem>` for defects and security corrections;
- `test/<scope>` for test-first and acceptance work;
- `docs/<scope>` for technical documentation;
- `delivery/<scope>` for release and deployment work.

Keep one purpose per branch. Do not commit directly to `main` for planned feature work.

## 3. Develop and Test

Use a Red-Green-Refactor cycle when adding behaviour:

1. Add or identify a test that describes the expected result.
2. Confirm the test can expose the missing or incorrect behaviour.
3. Implement the smallest complete change.
4. Run focused tests while developing.
5. Run the full regression suite before opening a Pull Request.

```powershell
npm run test:all
```

For deployment changes, also run:

```powershell
docker compose --env-file .env.example config --quiet
```

Never commit `.env`, database passwords, generated test accounts, virtual environments, coverage output, or local database files.

## 4. Write Meaningful Commits

Use a short action-oriented subject:

```text
feat: implement US00 example workflow
fix: prevent cross-user record access
test: cover expiry boundary conditions
docs: explain database ownership design
refactor: separate recipe matching logic
```

Commit related code, tests, and documentation together when they represent one coherent change. Avoid a single final bulk commit for an entire iteration.

## 5. Open a Pull Request

Push the branch and open a Pull Request into `main`:

```powershell
git push -u origin feature/us00-short-description
```

Complete the repository Pull Request template. Link the Issue with `Closes #<number>` when the merge should close it. Include:

- the user story or engineering objective;
- a concise explanation of changed behaviour;
- test commands and results;
- screenshots for visible interface changes;
- database or deployment impact;
- known limitations and follow-up work.

## 6. Review, Merge, and Retest

The reviewer checks scope, ownership/privacy rules, validation, failure handling, tests, documentation, and visual behaviour. GitHub Actions must pass before merge.

After merge:

1. Retest the acceptance criteria from `main`.
2. Add the result to the Issue or bug report.
3. Move the project item to `Done` and close the Issue when complete.
4. Keep unfinished work open or return it to the backlog.
5. Delete the merged feature branch when it is no longer needed.

## Definition of Done

A change is complete only when its acceptance criteria pass, automated tests remain green, documentation matches behaviour, no secrets are committed, CI succeeds, and the linked Issue accurately reflects the final result.
