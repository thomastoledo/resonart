# Resonart

Resonart is a small but robust V1 SaaS for visual artists who want to understand how their work is perceived, without turning that perception into public scores or social performance. The product centers on one-work-at-a-time public sessions, private artist analytics, a traceable credit ledger, and a production-style authentication flow.

## Product scope

- No public likes
- No public comments
- No rating system
- No social feed
- No marketplace behavior
- Each public interaction is either a `SKIP` or a completed `FEEDBACK`
- Credits are consumed only when the interaction is successfully persisted
- Campaigns suspend cleanly when credits reach zero

## Stack

- Frontend: React, TypeScript, Vite, React Router, Zustand, TanStack Query
- Backend: Node.js, TypeScript, Express
- Database: PostgreSQL + Prisma
- Billing: Stripe Checkout + verified webhook
- Local dev: Docker Compose
- Local email: MailHog or a dev email logger

## Monorepo layout

```text
.
├── backend
│   ├── prisma
│   └── src
├── frontend
│   └── src
├── docker-compose.yml
└── README.md
```

Backend domains:

- `auth`
- `artists`
- `artworks`
- `public-campaign`
- `feedback`
- `billing`
- `dashboard`
- `infrastructure`

Frontend organization:

- `app`
- `pages`
- `components`
- `features`
- `api`
- `hooks`
- `store`
- `lib`
- `types`

## Core architecture decisions

### Authentication

- Passwords are hashed with Argon2id
- Access tokens are short-lived JWTs
- Refresh tokens are opaque, rotated on every refresh, hashed in PostgreSQL, and revoked on logout
- The frontend keeps the access token in memory only
- The refresh token lives in an `httpOnly` signed cookie
- Because the access token is not persisted in `localStorage`, exposure to XSS is reduced

### Email verification

- Registration creates the account, sends a verification email, and opens a restricted session
- Dashboard routes remain blocked until the email is verified
- Verification tokens are long random opaque values, stored hashed in the database
- Tokens expire
- Initial free credits are granted only when verification succeeds
- Email delivery is abstracted behind an `EmailService` interface

### Public anonymous session

- Public sessions are represented by `PublicSession`
- The browser receives a signed `httpOnly` cookie scoped by campaign slug
- The backend stores only a hash of the public session token
- Already-seen works are excluded within the same public session

### Credit ledger

- The source of truth is `CreditLedgerEntry`
- The balance is the sum of ledger amounts
- Free grant, purchases, consumption, and adjustments are separate entry types
- Interaction writes and credit consumption are kept in the same database transaction
- A failed interaction cannot consume a credit

### Stripe

- Checkout sessions are created on the backend
- Credits are never granted from the frontend success redirect
- The webhook is verified with the Stripe signing secret
- Processed Stripe event ids are persisted for idempotence
- Purchases are linked to ledger entries through `sourceReference`

## Security choices

- `helmet` enabled
- Configurable strict CORS
- Rate limiting on sensitive auth, billing, and public interaction routes
- Zod validation for every external payload
- Signed cookies for refresh/public session tokens
- No sensitive details returned in auth error messages
- No password hashes or secrets logged
- Centralized error handling with safe production responses
- Ownership checks on all private resources
- No raw SQL interpolation in application logic
- Frontend renders feedback as plain text only, with no `dangerouslySetInnerHTML`

### CSRF note

This V1 uses an in-memory access token for authenticated API calls plus a signed `httpOnly` refresh cookie. The access token is sent explicitly in the `Authorization` header, while the refresh cookie is protected by `SameSite=Lax` and strict CORS. That keeps the design simple while avoiding the higher XSS exposure of storing long-lived auth tokens in browser storage.

## Local development

### 1. Prepare env files

Copy these examples before you start:

- `cp .env.example .env`
- `cp backend/.env.example backend/.env`
- `cp frontend/.env.example frontend/.env`

If you use Docker Compose only, the root `.env` is the important one for secrets. The backend and frontend `.env` files are useful when you run the apps directly on your machine.

### 2. Start local services

```bash
docker compose up -d postgres mailhog
```

Optional full-stack containerized dev:

```bash
docker compose up --build
```

MailHog UI runs on `http://localhost:8025`.

### 3. Install dependencies

From the repository root:

```bash
npm install
```

### 4. Generate Prisma client and migrate

```bash
npm run prisma:generate --workspace backend
npm run prisma:deploy --workspace backend
```

### 5. Seed demo data

```bash
npm run seed --workspace backend
```

Demo credentials:

- Email: `demo@resonart.local`
- Password: `resonart-demo-password`
- Public slug: `atelier-demo`

### 6. Run both apps locally

Backend:

```bash
npm run dev --workspace backend
```

Frontend:

```bash
npm run dev --workspace frontend
```

Frontend: `http://localhost:5173`

Backend healthcheck: `http://localhost:4000/api/health`

## Stripe local setup

Resonart includes a real Stripe Checkout integration, but you still need your own test keys.

1. Put your Stripe test secret key in `.env` and `backend/.env`
2. Start the backend
3. Forward Stripe events to the local webhook:

```bash
stripe listen --forward-to localhost:4000/api/billing/webhook
```

4. Copy the emitted webhook secret into `.env` and `backend/.env`
5. Buy the pack from the Billing page

Handled webhook events:

- `checkout.session.completed`
- `checkout.session.expired`

## API summary

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `POST /api/auth/resend-verification`
- `GET /api/auth/verify-email`

### Artworks

- `GET /api/artworks`
- `POST /api/artworks`
- `PATCH /api/artworks/:id`
- `GET /api/artworks/:id`

### Public campaign

- `POST /api/public/session`
- `GET /api/public/campaign/:slug/next-artwork`
- `POST /api/public/campaign/:slug/interactions`

### Dashboard

- `GET /api/dashboard/summary`
- `GET /api/dashboard/artworks`
- `GET /api/dashboard/artworks/:id`

### Billing

- `GET /api/billing/credits`
- `POST /api/billing/checkout-session`
- `POST /api/billing/webhook`
- `GET /api/billing/history`

## Testing

Backend tests cover:

- Credit balance calculation
- Consumption gating and ledger writes
- Next artwork selection behavior
- Stripe webhook idempotence
- Email token expiration
- Refresh token rotation

Frontend tests cover:

- Route protection for unauthenticated and unverified artists
- Public campaign skip / resonance flow

Run them with:

```bash
npm run test:backend
npm run test:frontend
```

## Demo flow

1. Log in with the seeded artist
2. Open `/dashboard`
3. Add or edit works from `/artworks`
4. Visit `/c/atelier-demo`
5. Submit a few skips and text feedbacks
6. Return to the dashboard and artwork analytics pages
7. Open `/billing` to inspect the ledger-derived balance and Stripe purchase history

## Notes on local email

By default the backend example uses SMTP via MailHog:

- SMTP host: `localhost`
- SMTP port: `1025`
- Mail UI: `http://localhost:8025`

If you prefer a simpler local mode, set `MAIL_PROVIDER=dev` and verification links will be logged by the backend instead of sent through SMTP.

## Architecture explanation

The backend is intentionally small and modular. Controllers stay thin, services own business rules, repositories isolate Prisma access, and the `infrastructure` layer carries cross-cutting concerns such as env validation, cookies, tokens, email, logging, middleware, and error handling.

The frontend keeps auth simple and safer by storing only the short-lived access token in memory while letting the backend manage refresh tokens through `httpOnly` cookies. TanStack Query handles server data and invalidation, while Zustand keeps the lightweight session state.

The public experience is deliberately contemplative. There is one artwork at a time, the wording avoids commercial review language, and analytics stay private to the artist. A skip is treated as a valid data point, not as a failure.

## Next steps V2

- Add secure object storage and signed uploads for artworks
- Add artist profile settings and editable public slug
- Add richer dashboard segmentation by work series or date range
- Add session-level analytics such as completion rate and median depth
- Add webhook event replay tooling and admin adjustment flows
- Add transactional email providers such as Resend, Postmark, or SES
- Add session revocation UI and device management for artists
- Add background jobs for email delivery retries and cleanup of expired tokens
