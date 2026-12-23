# OMNEEL TECH PRIVATE LIMITED on Vercel

This package contains the company website and a Node.js function. The Vite development server uses fictional data. Use a Vercel Preview deployment with separate staging secrets for integration testing.

## Before deployment

1. Delete the disclosed Atlas administration API key at the organization level. Rotate the disclosed database password. Review the Atlas activity feed. Never paste either credential into a support ticket, screenshot, repository or chat.
2. In Atlas create a dedicated database user with readWrite on omneel only. Restrict it to the intended cluster. Use a separate staging cluster or project. The app uses transactions for onboarding.
3. In Vercel, confirm the domain, team, linked repository, branch and project root. Preserve the existing production deployment for rollback. Put this source in a new review branch, with package.json, vercel.json and api/ at the configured root. Keep existing unrelated files. Use Node.js 24, Vite, npm ci, npm run build and dist. Do not use the review build or npm start on Vercel.
4. Add the Vercel function's outbound addresses to Atlas Network Access. Your phone IP only covers connections from that network. Use static egress where available or an approved backend network with fixed egress. Do not open Atlas to all addresses. Confirm your host can reach your mail provider over TLS on port 465.

## Project settings

Set the following server variables in Settings → Environment Variables. Use Secret for credentials. Keep Preview and Production separate. Never use a VITE_ prefix. Changes require a fresh deployment.

| Variable | Required value |
| --- | --- |
| MONGODB_URI | Atlas Drivers URI for your dedicated database user, with URI-encoded username and password. Keep the Atlas default authentication source. The server selects omneel explicitly. |
| OWNER_EMAIL | Your verified owner mailbox, which receives sign-in codes. Keep this stable. |
| OWNER_INITIAL_PASSWORD | Random initial password of at least 16 characters. Remove after successful provisioning and sign-in, then redeploy. |
| EMAIL_CODE_SECRET | Independent high-entropy secret of at least 32 characters. Generate with a password manager. |
| SMTP_HOST | SMTP server hostname supporting implicit TLS on port 465. |
| SMTP_USER | Mail provider login. |
| SMTP_PASSWORD | Dedicated SMTP credential. |
| MAIL_FROM | Verified sender email address. |

## Preflight and release

Run npm ci, node vercel-test.mjs, node auth-test.mjs, node workspace-test.mjs, node mail-test.mjs and npm run build. The local tests use fixtures and cannot verify your cloud account.

Deploy the branch to Preview. Check /api/site returns JSON with HTTP 200 and /api/me returns 401 when signed out. A 503 indicates a service or setup issue. Check configuration and connectivity privately. Open /login/ and sign in with the owner email and initial password, then enter the email code. Confirm the owner workspace opens. Verify member registration, employee onboarding, permission checks in a second browser, sponsor persistence after sign-out, password recovery and email delivery. Test deep links to /explore/ and /login/. Confirm logging does not contain secrets.

Before production, add shared edge rate limits to login, reset, registration and request endpoints. Process-local limits cannot cover all function instances. Verify backups and recovery, access policies and privacy notices. Use separate production secrets and database. Promote only after staging passes. Roll back the deployment on regressions. A code rollback does not reverse database writes.
