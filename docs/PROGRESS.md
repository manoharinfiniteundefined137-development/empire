# Progress — 2026-12-18

Checkpoint: master 5df4d6f (user-reported commit). Copilot audit: typecheck/build pass; 23 HTTP tests pass independently; 9 DB tests pass alone; default suite 32 passes sequentially but includes DB tests. Persistent CRUD verified across restart. Coverage: statements 59.07%, branches 54.70%, functions 71.21%, lines 58.43%. Shutdown duplicate listeners removed. Migration 002 checksum mismatch remains. Current milestone 4C. No stabilization changes verified yet.

## Milestone 05.1 — Frontend foundation

- Next.js App Router application initialized.
- TypeScript and Tailwind CSS configured.
- Feature-oriented frontend architecture established.
- Dashboard route group introduced.
- Express health API integration implemented.
- Backend failure handling implemented.

Milestone 4C stabilization has been deferred.
Its unresolved tasks remain in TECHNICAL_DEBT.md.

## Milestone 05.2 — Enterprise Design System

- shadcn/ui initialized.
- Tailwind CSS semantic design tokens configured.
- Reusable UI component primitives installed.
- Light, dark and system themes implemented.
- ThemeProvider and AppProviders established.
- PageHeader, StatusBadge, EmptyState and LoadingState implemented.
- Existing dashboard and API status migrated to shared components.
- Design system playground implemented.
- Dialog, dropdown and toast interactions verified.
- Typecheck, ESLint and production build passed.

Pending:

- Milestone 05.3 enterprise application shell.
- Milestone 05.14 npm workspace configuration.
- Deferred Milestone 4C backend stabilization.

## Batch A — Milestones 05.3–05.6

- GitHub remote repository established.
- Enterprise application shell implemented.
- Responsive desktop and mobile navigation.
- Typed API client with runtime validation.
- Next.js same-origin API boundary.
- TanStack Query server-state management.
- PostgreSQL-backed project listing.
- Loading, error and recovery states.
- Frontend and backend verification completed.

Next: Batch B — Milestones 05.7–05.9.

## Milestone 05 - Batch A completed

Completed sections: 05.3-05.6.

- Responsive application shell and navigation.
- Typed HTTP client with runtime validation.
- Next.js server-side API boundary.
- TanStack Query infrastructure.
- Live PostgreSQL-backed project listing.
- Loading, error, empty and refresh states.

Verification:

- Frontend typecheck, ESLint and build passed.
- Backend typecheck, build and 23 HTTP tests passed.
- Browser responsiveness and API recovery verified.
- Database integration tests were not rerun.

GitHub PR #1 merged.
Verified main checkpoint: c566b7c.

Batch B implementation completed; see the verified status below.

## Batch B — Milestones 05.7–05.9 (2026-12-21)

- Added validated same-origin Next.js proxy handlers for project list, create,
  detail, update and delete operations, aligned with the existing Express
  contract. Added cancellation handling, safe error responses and bodyless
  `204` handling.
- Added typed CRUD API methods, project query-key factories, TanStack Query
  hooks and mutation invalidation without optimistic updates or retries.
- Added accessible create/edit forms, project details and delete confirmation
  dialogs, plus a server-paginated project table with URL-backed search,
  status, page and page-size state.
- Added skip-link and dialog focus restoration, including a safe list focus
  target after a row is deleted.
- Kept backend implementation, migrations, database schemas and database
  records unchanged. Browser CRUD checks used the loopback in-memory API mock,
  not PostgreSQL.

Verification:

- `npm run typecheck` passed from `apps/web`.
- `npx eslint .` passed with zero errors and one
  `react-hooks/incompatible-library` warning at TanStack Table's
  `useReactTable`.
- `npm run build` passed. Next.js still warns that it inferred the workspace
  root from the root lockfile while an additional `apps/web/package-lock.json`
  exists; npm workspace/root ownership was not changed.
- Backend typecheck and build passed; 23 normal HTTP tests passed sequentially.
  Database tests were not run.
- Proxy checks against a loopback in-memory Express-contract mock covered
  request validation, same-origin rejection, CRUD statuses, invalid upstream
  payloads, sanitized errors, timeout, cancellation and bodyless `204`.
- Browser checks covered project listing and edit/create interactions, search,
  status filtering, page navigation and browser history, invalid URL recovery,
  320px layout containment, mutation failure/value retention, duplicate-submit
  prevention, keyboard skip navigation, dialog focus restoration, and delete
  confirmation/focus after a row disappears.
- A browser session with the upstream API process stopped/restarted and
  list-level outage recovery was not completed; proxy timeout and upstream
  failure behavior were exercised with controlled responses instead.
- No PostgreSQL-backed persistent CRUD session was run. Use a uniquely named
  disposable project for any later manual persistence check.

Remaining limitations:

- The project mutation API has same-origin checks but no authentication or
  authorization. Keep the development servers bound to loopback and do not
  expose this API publicly.
- Milestone 4C backend stabilization remains deferred; Milestone 05.14 and the
  lockfile-root warning remain separate work.
