# StudyCore — Claude project instructions

## Start every session here
1. Read README.md.
2. Read docs/PROJECT_STATUS.md and docs/plans/02-studycore-plan-v2.0.md.
3. Read docs/AI_COLLABORATION.md.
4. Fetch the current GitHub Issue and PR for the task before editing.
5. Verify the actual branch head and checks. Chat summaries and remembered SHAs may be stale.

## Source of truth
- GitHub is the canonical source for code, task scope, decisions, tests, and project status.
- Do not treat an open or Draft PR as merged or released.
- Keep V1.0 archived unchanged; V2.0 is the active execution plan.
- Notion may hold optional cross-assistant notes, but it is not a second source of truth for code or delivery status.

## Collaboration and branch safety
- One Issue, one owner, one feature branch per task.
- GPT and Claude must never edit the same branch or the same files at the same time.
- Before editing, announce the Issue, base branch, head SHA, planned files, and acceptance criteria in the GitHub Issue.
- Do not push directly to main.
- Do not merge Draft PRs or change their base/merge state without explicit authorization.
- For stacked work, create a new branch from the latest verified dependency branch and open a PR against that dependency branch. State the dependency clearly.
- If another assistant owns a branch, do not touch it; choose a separate Issue/branch or wait for a handoff.

## Current repository map — verify before use
- PR #5: feature/mobile-first-app-foundation → main.
- PR #14: feature/mistake-review-loop → PR #5 foundation branch.
- PR #16: feature/vitest-security-upgrade → PR #5 foundation branch (parallel branch).
- PR #17: feature/katex-mobile-rendering → PR #14 branch.
- PRs are Draft and unmerged unless GitHub now says otherwise. Always re-check current metadata.

## Current execution direction
- Mobile-first React + TypeScript + Vite.
- Local-first storage with Dexie / IndexedDB and PWA.
- KaTeX is locally bundled for offline math rendering.
- Next planned slice: M2-03 media/interactive SVG validation tracked by Issue #9. Verify the Issue title/scope and PR #17 dependency before implementation.
- Prefer a small, reusable SVG teaching demo before considering heavier Canvas or animation dependencies. Keep animation state separate from question content.
- Test calculations with Vitest and touch/mobile behavior with Playwright. Include reduced-motion, keyboard, screen-reader, and narrow-viewport considerations.
- Android physical-device acceptance must be performed on a real Android device; CI browser tests are not a substitute.

## Hard project boundaries
- Do not create a Supabase project; cloud work is paused by the user.
- Do not send PostHog analytics events; no telemetry without explicit approval.
- Do not expose secrets, API keys, or credentials in frontend code, commits, issues, or logs.
- Do not publicly deploy or publish previews without permission.
- Preserve original V1.0 planning material; do not overwrite it with V2.0.

## Engineering workflow
- Check installed package versions before using Context7; resolve the matching library/version and query its current documentation.
- Do not invent APIs. Prefer official/version-matched docs and verify behavior with tests.
- Run relevant commands from package.json, at minimum unit tests and production build; run Playwright for UI changes.
- Check npm audit after dependency changes. Never use npm audit fix --force as a shortcut.
- After every commit, inspect CI and CodeQL for that exact head SHA. A previous commit's green checks do not validate a newer commit.
- Update the relevant Issue/PR and docs/PROJECT_STATUS.md / V2.0 plan when scope or progress changes.

## Required handoff format
Post a concise GitHub update containing: Issue and PR; branch, base branch, and exact head SHA; files changed; tests run and actual results; known limitations/unverified items; next owner and next action.
Never claim a task is complete unless its acceptance criteria and required checks have passed.