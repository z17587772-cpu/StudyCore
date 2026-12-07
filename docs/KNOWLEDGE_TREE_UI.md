# Knowledge tree UI — M3-02

## Purpose
Connect the M3-01 Dexie v2 knowledge-tree model to the React Learning center. This is a local-first management UI, not a cloud-backed taxonomy service.

## Entry and navigation
- The manager is embedded in the Learning center and preserves the existing four-tab navigation.
- Subject switcher covers 数学、物理、化学、英语. The tree and candidate question list are scoped to the active subject.
- Chapter roots can be expanded/collapsed; knowledge points are selectable for detail and question linking.

## Editing
- Create chapter roots and knowledge points beneath a chapter.
- Edit title and optional description without changing stable IDs, subject, or node kind.
- Delete requests are delegated to the repository. Only unused leaves can be removed; a chapter with children or a point linked to a question remains protected.
- Empty states guide the learner to create the first chapter; errors and save confirmations are announced to assistive technology.

## Question relationships
- Selecting a knowledge point shows questions from the same subject.
- A checkbox adds/removes that point from Question.knowledgePointIds; one question may have multiple points.
- The checkbox uses optimistic local UI state with rollback if the IndexedDB repository write fails.
- Subject question reads are exposed through getQuestionsBySubject; the component does not issue raw Dexie queries.

## Accessibility and responsive behavior
- Subject controls expose aria-pressed; chapter controls expose aria-expanded; selected nodes expose aria-pressed.
- Form controls have labels, status/error feedback uses live regions, and visible focus outlines are retained.
- Layout is mobile-first and covered at 320px and 360px with horizontal-overflow assertions.

## Validation
- Vitest covers the repository's subject-scoped question query; M3-01 repository tests continue to cover node CRUD invariants and many-to-many links.
- Playwright covers create chapter/point, link a question, reload persistence, guarded deletion, and narrow mobile layout.
- Current validated head: 7102dec99727c25bc8e81a29e0b24eaa5f234114.
- CI run 47756092710: success, including 14/14 Playwright E2E tests.
- CodeQL run 47756092698: success.
- Android physical-device acceptance remains outstanding.

## Explicit boundaries
- No Supabase project, cloud sync activation, PostHog events, or new runtime dependencies.
- No unauthorized question imports or bulk migration of legacy free-text chapter fields.
- M3-02 remains a Draft PR stacked on PR #20; no upstream PR is merged by this task.
