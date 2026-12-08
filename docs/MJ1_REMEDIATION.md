# MJ-1 remediation — knowledge tree subject-state isolation

Date: 2026-12-09

Base: Draft PR #26 head `987dea2f805f0064fa75bb50117a1d2fb1d5a524`

Branch: `feature/m3-fix-mj1-state-isolation`

## Finding addressed

The knowledge-tree manager handled a failed asynchronous read by displaying an error message, but retained the previously loaded `tree` and `questions` in component state. This allowed stale data from the previously selected subject to remain available to dependent UI (including the selected-node detail panel) after the next subject failed to load. The empty-state UI also needed to distinguish a genuine empty subject from a failed read.

## Changes

- Track which subject produced the currently loaded tree and question list.
- Render data only when it belongs to the currently selected subject and the load has completed successfully.
- On a current-request read failure, clear the tree, questions, and selected node, and invalidate the loaded-subject marker.
- Show a dedicated read-failure state with a retry action rather than the normal empty-subject state.
- Disable the add-chapter action until the selected subject has successfully loaded.
- Preserve request-ID and active-subject guards so stale asynchronous completions cannot overwrite the current subject.

## Regression coverage

A Playwright scenario:
1. Creates a chapter in Mathematics.
2. Inserts a malformed, orphaned Physics knowledge-point record into IndexedDB.
3. Switches to Physics and verifies the read-failure state appears.
4. Verifies the Mathematics chapter is not shown and creation is disabled.
5. Removes the malformed record, retries, and verifies the genuine empty Physics state appears.

## Validation

Validated code head: `a555f015e542567e4d6a1b617dabaf333fa773c0`

- Vitest: passed.
- TypeScript / Vite production build: passed.
- Playwright: 18/18 passed, including the cross-subject failure-isolation and recovery scenario.
- CodeQL: passed.

GitHub Actions:
- CI run [48109338786](https://github.com/z17587772-cpu/StudyCore/actions/runs/48109338786)
- CodeQL run [48109338951](https://github.com/z17587772-cpu/StudyCore/actions/runs/48109338951)

The first two CI attempts exposed test-selector/ARIA duplication and an error-vs-loading branch-order issue; both were corrected before this validated head. Android real-device acceptance remains separate and is not replaced by Playwright.
