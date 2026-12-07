# MJ-2 / MJ-3 remediation

Date: 2026-12-08

Base: `feature/m3-02-knowledge-tree-ui` at reviewed PR #22 head
Initial source commit: `a93a96fc4bc2d2e1c2ba69ac9165ddcc86f6de7d`

This work is isolated on `feature/m3-fix-mj2-mj3`; it does not modify PR #20 or PR #22 branches.

## MJ-2 — protect local learning history

Changes:
- Replace one-click deletion with an inline confirmation panel.
- Require a JSON backup download to be initiated and an explicit checkbox confirmation before enabling deletion.
- Include questions, attempts, mistakes (including learner reflections), study tasks, sync queue, knowledge tree, and UI preferences in the backup.
- Clear attempts and mistakes in one Dexie transaction.
- Reset attempts, correct count, unresolved mistake count, open mistake list, reflection drafts, and completed-task UI only after the transaction succeeds.
- Keep the existing data and visible state on failure.
- Keep the question bank, knowledge tree, and study tasks intact.

Tests:
- Database test verifies attempts and mistakes are cleared together while questions and study tasks remain.
- Playwright test verifies backup-first confirmation, successful clearing, and synchronized dashboard/mistake-book state.

Limitations:
- The browser reports that a download was initiated; it cannot prove the user retained the file. The confirmation checkbox explicitly asks the user to verify the file was saved.
- No import/restore UI is introduced in this remediation.

## MJ-3 — prevent unsupported question types from crashing practice

Changes:
- Explicitly mark only single-choice and true/false as supported by the current single-select practice UI.
- Multiple-choice, fill-blank, and question-group items display a clear unsupported-type message and cannot be submitted.
- Compute the grading result once during submission and store it; render no longer invokes the grading function.
- Add a top-level React error boundary as a final fallback for unexpected render errors.

Tests:
- Domain tests cover the supported/unsupported question type matrix.
- Playwright test inserts a fill-blank record into IndexedDB and verifies a safe fallback instead of a blank screen.

## Validation status

GitHub Actions validation passed on code head `7b778aaa9ddceea720470014fcf7468425e26f6b`:
- Vitest: 7 test files passed (including the new local-record and question-type tests).
- TypeScript / Vite production build: passed.
- Playwright: 17/17 passed, including backup-first deletion and unsupported fill-blank fallback.
- CodeQL: passed.

After adding the final assertion that the post-clear summary resets attempts, mistakes, and correct counts, the latest code head `34f977d0594122dabd5d1d3decb6815b85b58b12` was also fully revalidated: CI run `47938863679` and CodeQL run `47938863680` both succeeded. Android real-device acceptance remains separate and is not replaced by Playwright.
