# Setup and deployment guide

## Local prerequisites

- Python 3.11+
- Node.js 18+
- Docker Desktop (for local PostgreSQL)

## Run locally

From the repository root:

```powershell
cd src
docker compose up -d

cd backend
Copy-Item ..\.env.example .env
# For the supplied Compose database, use:
# DATABASE_URL=postgresql+psycopg_async://supplyshield:supplyshield@localhost:5432/supplyshield
# DATABASE_SYNC_URL=postgresql+psycopg://supplyshield:supplyshield@localhost:5432/supplyshield
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt -r requirements-dev.txt
alembic upgrade head
python scripts\seed.py --reset
uvicorn app.main:app --reload --port 8000
```

In a second terminal:

```powershell
cd src\frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The API docs are at `http://localhost:8000/docs`.

The local Compose database uses the `supplyshield` user and password. Update both database URLs in `src/backend/.env` if you use different credentials. watsonx.ai is optional for the deterministic demo.

## Free hosted demo

The repository is a monorepo, so create two Vercel projects connected to this GitHub repository:

1. **API project** — set Root Directory to `src/backend`. Vercel detects the FastAPI application in `app/main.py`.
2. **Frontend project** — set Root Directory to `src/frontend`. Vercel detects Vite and builds `dist`.

Create a PostgreSQL database on Neon’s Free plan. Add these environment variables to the API project:

| Variable | Value |
|---|---|
| `APP_ENV` | `production` |
| `DEBUG` | `false` |
| `DATABASE_URL` | Neon pooled connection string using `postgresql+psycopg_async://` and `sslmode=require` |
| `DATABASE_SYNC_URL` | Neon direct connection string using `postgresql+psycopg://` for migrations and seeding |
| `CORS_ORIGINS` | The exact deployed frontend origin |
| `ADMIN_API_TOKEN` | A long random secret; keep it server-side |

Add `VITE_API_BASE_URL` to the frontend project, using the deployed API origin. Do not prefix the admin token with `VITE_`; Vite embeds those variables in public browser code.

Use Neon’s pooled connection string for the runtime API and its direct connection string for migrations. Keep the provider’s `sslmode=require` parameter when changing the SQLAlchemy driver prefix. Run migrations and seed the database once from a trusted local machine with the direct sync connection string:

```powershell
cd src\backend
$env:DATABASE_SYNC_URL = "YOUR_NEON_SYNC_CONNECTION_STRING"
alembic upgrade head
python scripts\seed.py --reset
```

After both projects deploy, set the frontend origin in the API project’s `CORS_ORIGINS` value and redeploy the API. Set `VITE_API_BASE_URL` to the API project URL and redeploy the frontend.

In the deployed Approvals page, enter the server-side admin token to approve or reject items. The token is held in the page’s memory and is not saved in browser storage.

## Free-tier limits

Vercel Hobby is for personal, non-commercial use. Neon’s free database has usage and storage quotas. Free tiers can change, so check both providers’ current limits before relying on them for long-term data. This setup is intended for a hackathon demo with seeded data, not production operations.

## Before sharing the demo

- Replace the demo-video placeholder with a real recording before submitting the hackathon entry.
- Replace the live-demo placeholder with the deployed frontend URL.
- Confirm the API health page at `/health` and database readiness at `/health/db`.
- Keep all database credentials and the admin token out of GitHub.
