# AFTER

AFTER is a React/Vite frontend with a FastAPI backend for exploring personal temporal models and explicitly labelled simulated future paths.

## Local development (Windows PowerShell)

Use `npm.cmd` if PowerShell blocks `npm.ps1` under the current execution policy.

```powershell
cd backend
.\venv\Scripts\python.exe -m uvicorn src.main:app --host 127.0.0.1 --port 8000
```

In another terminal:

```powershell
cd frontend
npm.cmd run dev
```

The frontend runs on `http://127.0.0.1:5173` and proxies `/api` requests to the backend. The health endpoint is `http://127.0.0.1:8000/health`.

## Verification

```powershell
cd frontend
npm.cmd run lint
npm.cmd run build
```

The frontend is JavaScript-first; it has no configured TypeScript compilation project. ESLint and the Vite production build are its static checks.

## Configuration

Copy the relevant example before setting local values:

- `backend/.env.example`
- `frontend/.env.example`

SQLite is the backend default for local development. `DATABASE_URL` is honored for external databases; Docker Compose configures PostgreSQL and Redis. Do not commit `.env` files or production credentials.

## Docker

From the repository root, set `POSTGRES_PASSWORD` and `SECRET_KEY`, then run:

```powershell
docker compose -f backend/docker-compose.yml up --build
```

Docker requires a running Docker Desktop daemon.
