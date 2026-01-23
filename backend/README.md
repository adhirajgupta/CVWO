# CVWO Backend (Go)

Basic HTTP server scaffold with Postgres setup.

## Structure
- `cmd/server/main.go` - entrypoint wiring config and graceful shutdown.
- `internal/config` - environment-driven settings (`PORT`, `DATABASE_URL`).
- `internal/server` - HTTP server setup with health and root routes.
- `internal/storage` - Postgres connection and schema setup (creates `users` table).

## Running locally
1. Install Go (1.21+) if you have not already.
2. From `backend/`, initialize modules if needed: `go mod tidy`.
3. Start the server: `go run ./cmd/server`.
4. Health check: `curl http://localhost:8080/healthz`.

## Postgres ready notes
- Set `DATABASE_URL` (see `.env.example`) for the DSN you plan to use; the server will fail fast if it is missing or invalid.
- On startup, the server connects to Postgres (via `pgx`) and ensures a `users` table exists with `user_id SERIAL PRIMARY KEY`, unique `email`, and `password` columns.
- If you add more tables, expand `internal/storage` migrations; keep connection creation there and pass the handle into handlers so tests can swap implementations.

## Environment
Copy `.env.example` to `.env` and fill in values; `PORT` defaults to `8080` when unset.
