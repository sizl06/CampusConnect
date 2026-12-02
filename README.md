# CampusConnect — Full Stack Bootcamp Project

A full-stack campus events platform following the supplied Day 3–10 handouts.

## Included
- React + Vite frontend: event discovery, search/category filters, event details, RSVP, login/register, My RSVPs, admin event management, placement predictor.
- Express API + PostgreSQL: CRUD, parameterized SQL, pagination, 30-second event cache, bcrypt password hashing, JWT auth, student/admin RBAC, rate limiting, Helmet, request logging.
- Automated API tests with Vitest + Supertest; Python ML tests with pytest.
- FastAPI ML microservice: synthetic-data placement model, model artifact/metadata, online + batch inference, prediction JSONL logging, model version, basic drift summary.
- Dockerfiles, Docker Compose, GitHub Actions CI, Render deployment blueprints and smoke test.

> The placement predictor uses synthetic teaching data only. It is a demonstration, not a real assessment of a student's employability and must never be used for admissions, hiring, or other consequential decisions.

## Requirements
- Node.js 20.12+ (Node 24 recommended)
- Python 3.10+
- Docker Desktop (for the one-command setup)

## Fastest start: Docker
From this folder:

```bash
cp .env.example .env                 # optional; change JWT_SECRET for local use
# macOS/Linux: edit .env and set a long random JWT_SECRET
docker compose up --build
```

Open **http://localhost:8080**. API: http://localhost:3002. ML docs: http://localhost:8000/docs.

The database is initialized from `campus-connect-api/db/schema.sql` and `seed.sql` on first startup. The named Docker volume keeps data after containers stop. To reset all local data: `docker compose down -v` (destructive).

## Local development (without Docker)
1. Start PostgreSQL and create a database named `campus_connect`.
2. In `campus-connect-api`, copy `.env.example` to `.env`, set `DATABASE_URL` and `JWT_SECRET`, then:
   ```bash
   npm install
   npm run db:setup
   npm run db:seed
   npm run dev
   ```
3. In `campus-connect`, create `.env` with `VITE_API_URL=http://localhost:3001` and `VITE_ML_URL=http://localhost:8000`, then:
   ```bash
   npm install
   npm run dev
   ```
4. In `ml-service`:
   ```bash
   python -m venv .venv
   # Windows: .venv\\Scripts\\activate ; macOS/Linux: source .venv/bin/activate
   pip install -r requirements-dev.txt
   python train.py
   uvicorn main:app --reload --port 8000
   ```

Frontend: http://localhost:5173. API: http://localhost:3001. ML: http://localhost:8000/docs.

## Create an admin
Public registration always creates a `student`; clients cannot choose their role. Register normally, then promote your account from the database:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

Log out and log in again so the new role is included in your JWT. With Docker:

```bash
docker compose exec db psql -U postgres -d campus_connect -c "UPDATE users SET role='admin' WHERE email='your-email@example.com';"
```

## Useful commands
```bash
# API
cd campus-connect-api && npm test
# ML
cd ml-service && pytest
# Docker
cd .. && docker compose ps && docker compose logs -f api
```

## Deployment overview (Day 10)
Deploy the API and ML service as Docker web services and React as a static site. Use a Neon `production` branch (never point production at development data). Configure:
- API: `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `PORT` (platform-provided)
- ML: `MODEL_VERSION=v1`, `PREDICTION_LOG=stdout`, `CORS_ORIGINS`
- React build: `VITE_API_URL`, `VITE_ML_URL`

The Vite `VITE_` values are public and baked into the frontend at build time; never put secrets there. Set the exact website origin in both backend CORS variables. See `docs/DEPLOYMENT.md` and `smoke-test.mjs`.

## Architecture
Browser → React static site → Express API → PostgreSQL; React also calls the FastAPI ML service. In Docker Compose the services are `db`, `api`, `ml`, and `web`.
