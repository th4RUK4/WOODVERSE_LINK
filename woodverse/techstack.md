# Tech stack

WoodVerse is an npm-workspaces monorepo with three runtime services and a PostgreSQL database.

| Service | Path | Runtime | Local URL |
| --- | --- | --- | --- |
| Frontend | `frontend/` | React 18, Vite 6, Tailwind CSS 3 | http://localhost:5173 |
| API | `backend/api/` | Node.js, Express 4, Socket.IO 4 | http://localhost:4000 |
| AI service | `backend/ai-service/` | Python 3.10+, FastAPI, Uvicorn | http://localhost:8000 |
| Database | `database/` | PostgreSQL 14+ (`pg` on the API, `psycopg` on AI) | — |

Root scripts (`npm run dev`, `npm test`) start or test the workspaces together via `concurrently`.

## Frontend

- React 18 and React Router 7 for the storefront plus vendor, supplier, and admin portals.
- Vite 6 for dev and production builds. Tailwind CSS 3 and PostCSS for styling. Lucide for icons.
- `socket.io-client` for live updates.
- Vitest, Testing Library, and jsdom for unit tests.
- Deployed as a Vite app (Vercel config is in `frontend/vercel.json`). The API base URL is `VITE_API_URL`.

## API

- Express 4 with Helmet, CORS, `express-rate-limit`, and `cookie-parser`.
- Auth uses `jsonwebtoken` and `bcryptjs`. Sessions are access and refresh tokens in HttpOnly cookies.
- PostgreSQL through `pg`. Schema and seed live in `database/`. Migrations run with `npm run migrate` in `backend/api`.
- Multer for uploads. Socket.IO for notifications.
- Domain order intake lives in `backend/api/src/modules/order-intake/` (`place`, `get`, `getById`), with pricing and fulfillment kept off the HTTP layer. See `docs/adr/0001-order-intake-module.md`.
- Mounted routes: health, auth, catalog, users, vendors, products, orders, quotations, messages, AI proxy, uploads, notifications.
- Tests use Vitest. Checkout has a shell end-to-end script (`npm run test:checkout:e2e`).
- Deploy target is Railway (`backend/api/railway.json`, Nixpacks).

## AI service

- FastAPI 0.115 and Uvicorn. The Node API is the only authorized caller, via `x-api-key` (`AI_SERVICE_API_KEY`).
- Intent classification uses scikit-learn on examples in `src/data/intents.json` (order tracking, delivery, product search, payment, stock versus manufacture, production, chat, returns, account, vendor/supplier, general help).
- Catalog, production, and vendor answers query PostgreSQL with parameterized SQL (`psycopg`, `psycopg-pool`).
- Tests: pytest (`npm run test:ai`) and `tests/e2e.sh`.
- Deploy target is Railway (`backend/ai-service/railway.json`).

## Data and hosting

- PostgreSQL is the system of record. Local development uses a direct `DATABASE_URL`. Hosted deploys use Supabase (pooler URL, `DB_SSL=true`). See `DEPLOYMENT_GUIDE.md`.
- Object storage for uploads is planned as Supabase Storage or a compatible store. The API currently accepts uploads through Multer.

## Not in the running stack

`README.md` and several docs list OpenCV and MiDaS / DPT. They are not in `backend/ai-service/requirements.txt`, and the README marks OpenCV as disabled until those endpoints exist. Do not treat them as installed dependencies.

## Prerequisites

- Node.js 18+ and npm 9+
- Python 3.10+
- PostgreSQL 14+
