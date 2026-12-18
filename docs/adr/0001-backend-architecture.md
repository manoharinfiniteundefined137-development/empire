# ADR 0001 — Layered Express backend
Status: implemented (retrospective). Use routes/controllers/services/repositories to separate HTTP, business and persistence concerns. TypeScript repository interface enables alternate implementations. Tradeoff: more files and dependency composition; benefit: testability and separation. Verify current code before changes.
