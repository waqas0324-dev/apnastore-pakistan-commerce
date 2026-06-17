---
name: testing-apnastore
description: Test the ApnaStore (Vite + React + Supabase) storefront and auth flows end-to-end. Use when verifying UI/auth changes locally in a browser.
---

# Testing ApnaStore

Vite + React + TypeScript storefront backed by Supabase (auth + Postgres). No local backend to run — the app talks directly to the hosted Supabase project via `.env`.

## Run locally
```bash
npm install            # or npm ci (lockfile must be in sync)
npm run dev            # serves on http://localhost:8080
```
Commands for verification:
- `npx tsc -p tsconfig.app.json --noEmit` — typecheck
- `npm run build` — production build
- `npm test` — vitest
- `npm run lint` — eslint (note: many pre-existing `no-explicit-any` warnings are expected/non-blocking; CI does NOT run lint)

CI (`.github/workflows/verify.yml`) runs `npm ci` then build + test. If `npm ci` fails with a lockfile mismatch, regenerate with `npm install` and commit `package-lock.json`.

## Auth / sign-up flow (`/auth`)
- Route is `/auth` with a `Sign In` / `Create Account` tab switcher (Radix Tabs).
- A successful `supabase.auth.signUp` sets `verificationSent=true`, which:
  - shows a success toast "Account created! Check your email to verify your account."
  - disables both tab triggers (they grey out, `disabled="true"`).
  - shows a "Check Your Email" panel in the Sign In tab content (only visible if Sign In tab is active).
- Email confirmation is enabled on the project, so signUp does NOT create a session and does NOT redirect to `/account`.

### Gotcha: password strength
Supabase rejects weak/pwned passwords with HTTP 422 `weak_password`. Use a random strong password for sign-up tests, e.g. `Zq7!vNp29wKx_Lm3`. Use a unique email each run (signup of an existing email may behave differently).

You can sanity-check Supabase reachability without the UI:
```bash
curl -s -X POST "$VITE_SUPABASE_URL/auth/v1/signup" \
  -H "apikey: $VITE_SUPABASE_PUBLISHABLE_KEY" -H "Content-Type: application/json" \
  -d '{"email":"test_'$(date +%s)'@gmail.com","password":"Zq7!vNp29wKx_Lm3"}'
```
(creds live in `.env` as `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`.)

## Storefront
- `/` home renders hero, categories, flash deals, best sellers, new arrivals — product data loads live from Supabase, so a blank product grid may indicate a backend/connectivity issue rather than a frontend bug.

## Devin Secrets Needed
- None for read-only/local testing — Supabase URL + publishable (anon) key are committed in `.env`. No admin/service-role credentials are available in this repo by default.
