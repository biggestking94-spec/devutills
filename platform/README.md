# Devutills Platform Foundation

This folder contains the first SaaS backend foundation. The existing static tools UI remains unchanged.

## Included

- Cloudflare Worker API with health and public plan-catalog endpoints.
- Supabase SQL schema for profiles, plans, subscriptions, projects, and usage events.
- Row Level Security (RLS) policies for user-owned records.
- A deployment configuration for the Worker.

## Current API

- `GET /api/health` — service health and version.
- `GET /api/plans` — Free, Pro, and Premium plan catalog.
- Other routes return 404. Authentication, account management, project APIs, and billing are not active yet.

Paid plans are deliberately marked inactive and have no price until a payment provider and eligible business account are confirmed. The API does not create subscriptions or claim that a user has paid access.

## Deploy the API

1. Create a Cloudflare account and install Wrangler locally: `npm install -D wrangler`.
2. From this directory, run `npx wrangler login`.
3. Set the exact public website origin in the Worker environment as `APP_ORIGIN` (for example, `https://your-domain.example`). Do not include a trailing slash.
4. Deploy with `npx wrangler deploy`.
5. Test `/api/health` and `/api/plans` on the Worker URL.

For local development, run `npx wrangler dev`.

## Set up Supabase

1. Create a Supabase project.
2. Open SQL Editor and run `database/schema.sql`.
3. Configure Supabase Auth redirect URLs for the final domain.
4. Keep the service-role key server-side only. Never place it in frontend JavaScript, GitHub, or a public environment variable.

## Security and production checklist

- Add authenticated server routes and verify user JWTs before reading or changing private data.
- Add verified payment webhooks before enabling paid plans.
- Never trust a price, plan, entitlement, or payment status sent by the browser.
- Add rate limits, audit logging, backups, monitoring, and abuse controls before public launch.
- Confirm the payment provider supports the business's actual country of registration and the account holder's eligibility.

## Environment variables

The Worker currently needs only `APP_ORIGIN` for strict browser-origin checks. Add secrets later through Cloudflare's secret manager / Wrangler secrets, not in source files.

This is a foundation, not a finished production SaaS billing system.
