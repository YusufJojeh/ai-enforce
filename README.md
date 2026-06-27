# AI Integrity Rule Engine

A full-stack enforcement platform that converts risk scores and risk signals into versioned, explainable, and auditable decisions: `allow`, `review`, or `block`.

The repository is structured as an npm workspace:

```text
apps/
  web/  React 19 + TanStack Start frontend
  api/  NestJS + Prisma backend
docker-compose.yml
render.yaml
```

## Architecture

The frontend calls a typed HTTP service layer using `VITE_API_URL`. The NestJS API loads the active immutable policy, evaluates all rules in priority order, selects the strictest matching effect, and atomically stores the decision, transition, and audit entry in PostgreSQL.

Versioned policies matter because every enforcement decision stores the policy version used at evaluation time. Operators can later explain why a decision was made without depending on whatever rules are active today.

Appeals and manual overrides are also transactional. Creating an appeal moves the decision into `appealed`, writes a `DecisionTransition`, and records an `APPEAL_CREATED` audit entry. Applying an override claims an open appeal with a conditional update, changes the decision to `overridden`, writes another transition, and records `OVERRIDE_APPLIED`, preventing two operators from successfully overriding the same appeal concurrently.

```mermaid
flowchart LR
  Web["React web app"] --> API["NestJS API"]
  API --> Engine["Rule engine"]
  Engine --> Policy["Versioned policy + rules"]
  API --> DB["PostgreSQL / Neon"]
  API --> SSE["SSE explanation stream"]
  DB --> Audit["Transitions + audit logs"]
```

Authentication, queues, Redis, and microservices are intentionally outside this MVP.

## Local development

Prerequisites:

- Node.js 20 or newer
- npm
- Docker Desktop or another Docker runtime

Install dependencies from the repository root:

```bash
npm install
```

Start PostgreSQL. The container listens on port `5432` internally and maps to host port `55432` by default to avoid collisions with existing local PostgreSQL installs:

```bash
docker compose up -d postgres
```

Configure the backend:

```bash
cp apps/api/.env.example apps/api/.env
npm run prisma:generate --workspace apps/api
npx prisma migrate deploy --schema apps/api/prisma/schema.prisma
npm run prisma:seed --workspace apps/api
npm run dev:api
```

Configure and start the frontend:

```bash
cp apps/web/.env.example apps/web/.env.local
npm run dev:web
```

For local verification, use:

- API: `http://localhost:4000`
- Frontend: Vite/TanStack dev server, commonly `http://127.0.0.1:8080`

The backend uses `process.env.PORT`. The frontend must always use `VITE_API_URL`; no backend host is hardcoded in application code.

## Environment variables

Backend (`apps/api/.env`):

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:55432/ai_integrity_rule_engine
CORS_ORIGIN=http://localhost:8080,http://127.0.0.1:8080,http://localhost:5173,http://localhost:3000,https://your-vercel-app.vercel.app
NODE_ENV=development
PORT=4000
```

`CORS_ORIGIN` accepts a comma-separated allowlist.

Frontend (`apps/web/.env.local`):

```env
VITE_API_URL=http://localhost:4000
```

Variables prefixed with `VITE_` are public browser configuration and must never contain secrets.

## API contract

| Method | Endpoint                            | Purpose                                     |
| ------ | ----------------------------------- | ------------------------------------------- |
| GET    | `/health`                           | Runtime health                              |
| GET    | `/policies`                         | Versioned policies and rules                |
| GET    | `/policies/active`                  | Active policy                               |
| GET    | `/policies/:id`                     | Policy detail                               |
| GET    | `/decisions`                        | Decisions with transitions and audit events |
| GET    | `/decisions/:id`                    | Decision detail                             |
| POST   | `/decisions/evaluate`               | Evaluate and persist a decision             |
| GET    | `/decisions/:id/explanation/stream` | EventSource-compatible SSE trace            |
| GET    | `/appeals`                          | Appeals                                     |
| POST   | `/appeals`                          | Create an appeal                            |
| POST   | `/appeals/:id/override`             | Apply a manual override                     |
| GET    | `/audit-logs`                       | Immutable audit trail                       |

Example evaluation:

```json
{
  "subjectId": "merchant_1024",
  "riskScore": 92,
  "signals": {
    "paymentDispute": false,
    "fraudKeyword": true,
    "suspiciousActivity": true
  }
}
```

Supported rule operators are `lt`, `lte`, `gt`, `gte`, `eq`, `and`, and `or`. Nested fields such as `signals.paymentDispute` are resolved safely. If more than one rule matches, the rule engine chooses the strictest effect using `block > review > allow`.

The SSE endpoint streams explanation events from stored decision data. It reports the original rule-engine evaluation, matched rules, current decision state, and audit availability in an EventSource-compatible `text/event-stream` response.

## Testing and quality

```bash
npm run lint
npm run build
npm run test
npm run test:e2e --workspace apps/api
```

Tests cover condition operators, nested paths, effect precedence, transactional decision creation, appeals, overrides, audit records, and the SSE response contract.

See [SECURITY_NOTES.md](SECURITY_NOTES.md) for dependency audit triage.

## Deploy PostgreSQL to Neon

1. Create a Neon project and database.
2. Copy the Neon `DATABASE_URL`.
3. Use the connection string as Render's `DATABASE_URL`.
4. Use SSL settings exactly as provided by Neon, commonly `sslmode=require`.
5. Run `npx prisma migrate deploy` during backend startup, as configured below.

Use a pooled Neon URL for normal runtime traffic when Neon recommends it. For migrations, follow Neon guidance if a direct connection is required by your selected pooling mode.

## Deploy the API to Render

The included `render.yaml` describes the service. Manual settings are:

- Root Directory: `apps/api`
- Build Command: `npm install && npx prisma generate && npm run build`
- Start Command: `npx prisma migrate deploy && node dist/main.js`
- Health Check Path: `/health`

Required environment variables:

```env
DATABASE_URL=<Neon DATABASE_URL>
CORS_ORIGIN=https://your-vercel-app.vercel.app
NODE_ENV=production
```

Render supplies `PORT`; the API reads it at runtime. The Render free backend may sleep while idle, so the first request after inactivity can be slow.

After the first deployment, seed the initial policy from a Render shell:

```bash
npm run prisma:seed
```

## Deploy the frontend to Vercel

Create a Vercel project with:

- Root Directory: `apps/web`
- Framework Preset: TanStack Start
- Build Command: `npm run build`
- Output: framework default (`.vercel/output`)

Set:

```env
VITE_API_URL=https://your-render-api.onrender.com
```

Then update Render's `CORS_ORIGIN` to the exact Vercel production URL. Redeploy the frontend whenever `VITE_API_URL` changes because Vite embeds it at build time.

## Portfolio summary

This project demonstrates more than a dashboard: it contains a deterministic JSON condition evaluator, versioned policy snapshots, strict effect precedence, atomic decision/appeal/override workflows, state-transition history, structured audit logs, PostgreSQL migrations and seed data, environment-based cross-origin boundaries, and an EventSource-compatible explanation stream.
