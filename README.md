CVWO Forum Application
======================

Project Details
---------------
- Name: Adhiraj Gupta
- Matriculation Number: A0336871W
- Github link: https://github.com/adhirajgupta/CVWO.git
- Deployed on EC2 (frontend): http://3.21.232.212/
- (backend for verification): http://3.21.232.212/health


Overview
--------
- Full-stack forum prototype with a Go backend and a React + TypeScript (Vite) frontend.
- Postgres runs in Docker (convenience); app defaults assume localhost ports 8080 (API) and 5173 (web).
- Repo layout: `backend/` (Go API + Postgres schema), `cvwo-web-forum/` (Vite SPA), `models.sql` and `seed.sql` for optional data loading.

Prerequisites
-------------
- Docker + Docker Compose (for Postgres).
- Go 1.21+ (to run the API directly).
- Node 20+ and npm (to run the frontend).
- `psql` CLI if you want to apply schema/seed locally; otherwise the API bootstraps a basic `users` table automatically.

Quickstart
----------------------
1) Start Postgres in Docker  
```sh
cd backend
docker compose up -d
```
- Uses `postgres:16` on `localhost:5432` with DB `cvwo-app`, user `cvwo_assignment`, password `cvwo`. Data persists in the `pgdata` volume (`docker compose down -v` resets it).

2) Configure environment  
The provided `backend/.env` already matches the Docker defaults. Key vars:  
- `PORT` (default 8080)  
- Either `DATABASE_URL` or `DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD/DB_SSLMODE`  
- `CORS_ALLOWED_ORIGINS` (defaults to `http://localhost:5173,http://localhost:3000`)

3) Apply schema and optional seed data (recommended for UI testing)  
```sh
# in repo root or backend/
psql -h localhost -U cvwo_assignment -d cvwo-app -f backend/models.sql
psql -h localhost -U cvwo_assignment -d cvwo-app -f backend/seed.sql   # optional sample data
```
- If you skip this, the Go server still creates a minimal `users` table at startup.

4) Run the backend API  
```sh
cd backend
go run ./cmd/api
# API will listen on http://localhost:8080/ (binds 0.0.0.0; health at /health)
```

5) Run the frontend  
```sh
cd cvwo-web-forum
npm install
VITE_API_BASE_URL=http://localhost:8080 npm run dev -- --host --port 5173
```
- Visit http://localhost:5173. The app falls back to `http://localhost:8080` if `VITE_API_BASE_URL` is unset.

6) Stop services when done  
```sh
cd backend
docker compose down    # or `down -v` to drop data
```

Notes
-----------------
- Backend entrypoint: `backend/cmd/api/main.go`; basic routes include `/` and `/health`. CORS origins are controlled via `CORS_ALLOWED_ORIGINS`.
- Frontend entrypoint: `cvwo-web-forum/src/main.tsx`; API client base URL in `src/api/client.ts`.
- If ports clash, adjust `PORT` and pass `VITE_API_BASE_URL` to the frontend.


AI Usage Declaration
--------------------
- Code cleanup: used AI tools to remove debugging statements (e.g., `console.log`), normalize formatting, and reorganize React components (grouped props neatly, co-located `useState` hooks, clustered helper functions).
- Documentation support: used AI to draft and refine this README for clarity, structure, and presentation.
- Learning and research: used AI as a research aid for common Go best practices; created a personal cheat sheet covering Go syntax (variables, functions, language patterns).
- User story drafting: brainstormed in OneNote, then used AI to convert notes into structured text; manually edited/refined in Microsoft Word for the final user stories.
- Schema design (non-AI): used Eraser.io to visualize the PostgreSQL schema. 
- Debugging workflow: relied on logging to trace data flow and render counts; after debugging, used AI to strip logging and clean the codebase.

How to Run Locally
------------------
```sh
# from repo root
cd backend
# Option A: DATABASE_URL (preferred)
export DATABASE_URL=postgres://cvwo_assignment:cvwo@localhost:5432/cvwo-app?sslmode=disable
# Option B: individual vars
# export DB_HOST=localhost
# export DB_PORT=5432
# export DB_NAME=cvwo-app
# export DB_USER=cvwo_assignment
# export DB_PASSWORD=cvwo
export CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
go run ./cmd/api
```

How to Run on EC2 with Docker
-----------------------------
1) Start Postgres (Docker) on EC2 (adjust passwords as needed):
```sh
cd backend
docker compose up -d db
```
2) Run the API container (example):
```sh
docker run --rm -p 8080:8080 \
  -e PORT=8080 \
  -e DATABASE_URL=postgres://cvwo_assignment:cvwo@db:5432/cvwo-app?sslmode=disable \
  -e CORS_ALLOWED_ORIGINS=http://<EC2_PUBLIC_IP>:5173,http://localhost:5173 \
  --network backend_default \  # use the compose network so host `db` resolves
  your-backend-image:latest
```
3) Point the frontend (e.g., Vite dev) to `http://<EC2_PUBLIC_IP>:8080` via `VITE_API_BASE_URL`.
