# MarketAI

MarketAI is the external commercial platform for MarketAI products and services: public website, product catalog, customer accounts, client portal, licensing, support and commercial operations.

## Stack

- React 19, Vite 8, TypeScript 7 and Tailwind CSS 4
- Node.js 22.18+ with Express
- MariaDB 10.11+ / InnoDB / utf8mb4
- JWT authentication and bcrypt password hashing

## Local development

1. Copy `.env.example` to `.env`.
2. Set unique local database passwords and a long random `JWT_SECRET`.
3. Start MariaDB with `docker compose up -d`.
4. Install dependencies with `npm install`.
5. Start the app with `npm run dev`.

For an existing MariaDB database, apply new scripts from `db/migrations/` once, in filename order. The current migrations are: `001_contact_inquiries.sql` creates the public commercial inquiry inbox table; `002_disable_implicit_plan_trials.sql` changes the default trial period for newly created plans to zero days (existing values are preserved); `003_restrict_license_subscription_delete.sql` prevents deleting a subscription while a license still references it, so the foreign-key action cannot silently convert a subscription-bound license into a standalone one; `004_user_account_status.sql` adds an explicit active/suspended state for client accounts. Fresh databases receive the inquiry table, zero-day trial default, license constraint and account status through `db/schema.sql`.

Useful checks:

- `npm run lint` — TypeScript verification.
- `npm run build` — production frontend build.
- `npm test` — executable Node.js regression tests for subscription/license entitlements.
- `npm run test:db` — applies the schema and migrations to MariaDB 10.11, verifies required tables and constraints, and checks migration repeatability.
- `npm run test:audit` — legacy audit script (currently contains simulations and is not a substitute for integration tests).

## Production

- Use Node.js 22.18 or newer.
- Set `NODE_ENV=production`.
- Configure every required variable from `.env.example`; production startup intentionally fails when required secrets or database settings are missing.
- Keep MariaDB bound to localhost/private networking; do not expose port 3306 publicly.
- Put the Express server behind HTTPS with a reverse proxy.
- Configure exact public origins in `ALLOWED_ORIGINS`.
- If Express sits behind a reverse proxy, set `TRUST_PROXY_HOPS` to the exact number of trusted proxy hops (usually `1` for a single Nginx proxy). Keep it at `0` when accessed directly; never use blanket proxy trust. This keeps IP-based rate limiting tied to the actual client address without accepting spoofed forwarding headers.

## Private software downloads

- Store APKs and other release files outside `public/` and `dist/`, for example `/var/lib/marketai/downloads`.
- Set `DOWNLOADS_DIR` to that private directory. `product_releases.file_path` must contain a relative path inside it (for example `conductores-pro/1.8.0.apk`), never a public URL or absolute path.
- The client portal streams downloads through an authenticated endpoint that checks an active, unexpired product license and, when linked, a current subscription. Do not expose this directory through the reverse proxy or static file server.
- The repository intentionally contains no APK. Publish only a verified release after checking its checksum and device compatibility. GitHub Actions verifies the database schema and migrations against a disposable MariaDB 10.11 service; it does not test production data or replace deployment acceptance tests.

Public registration creates an account only. It does not automatically grant a trial, subscription or license; those require a separate explicit commercial flow.

## Payment status

Mercado Pago preference creation and webhook processing are intentionally disabled. The previous implementation generated a fake checkout URL and could mark an order approved without provider verification. Do not enable payments until official credentials, signature verification, provider API status checks, idempotency and end-to-end tests are implemented after VPS deployment.

## Architecture boundary

MarketAI handles external commercial activity and customer-facing operations. NEXORA is a separate internal operating platform; they must not share production databases or credentials.

## Current development branch

`marketai/redesign-and-functional-audit` — redesign, functional audit and production preparation. The `main` branch remains untouched until review and verification.
