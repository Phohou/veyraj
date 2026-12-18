# Veyra

A multi-user job discovery and application tracker. This repository contains a working local application and a Cloudflare Worker deployment target. See [implementation status](IMPLEMENTATION_STATUS.md) for the tested boundary.

## Run locally

Use Node 24, npm and one development server per workspace.

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173, create a development account with a unique test password and upload a text-based PDF, DOCX or TXT resume. You can also paste text or choose the synthetic student profile. Review the fields, add job preferences and save. The first local account has administrator access. Local sessions last one day. Run the dev server on loopback only.

Vite runs Hono and a local PGlite PostgreSQL database in the ignored .local directory. Jobs sync at startup when due and every 20 minutes. Internet access is needed for new listings. If the first list is empty, inspect Admin, refresh an enabled source and reload. Existing data remains available after stopping and restarting Vite. Never commit or publicly serve .local. Development accounts are separate from Supabase accounts.

## Using Veyra

- **Discover Jobs** ranks indexed listings by opportunity. Select a title to see evidence and verification. Apply opens an external site. Use Save job to create an Interested record.
- **AI Job Search** supports common English queries, comparisons, profile analysis, evidence-based drafts and verification. For example, try “Find remote Python jobs” or “Check saved applications”. Unsupported wording can return incomplete matches. Use Discover filters for precise criteria.
- **Applications** supports direct edits, board moves, archived entries, date-based reminders and analytics. Import up to 75 rows at once. Use the exported CSV as the template. Required columns are company and title. Use ISO dates and HTTPS links. Verify changes before confirming submissions.
- **Recruiters** links to public searches, accepts user-provided LinkedIn URLs and offers a message risk check. No automated outreach.
- **Resume Studio** saves reviewed profile fields, versions and generated drafts. Uploaded files stay on-device. PDF extraction processes the first 20 pages. Text is capped at 50,000 characters. Review all results.
- **Settings** controls score weights, account export and deletion. The moon icon changes themes.

## Checks

```sh
npm run lint
npm test
npm run build
npm run e2e
npx wrangler deploy --dry-run
```

Playwright uses installed Chrome. Set PW_BROWSER to another installed Playwright channel if needed. The test creates and deletes a synthetic local account and saves screenshots under .local. Use an isolated workspace for QA. Vitest uses an in-memory PostgreSQL instance. The optional command `npm run seed` reads public board metadata and rebuilds boards.json. Review changes before shipping.

See [deployment](DEPLOYMENT.md), [architecture](ARCHITECTURE.md), [security](SECURITY.md), [costs](COSTS.md) and [source policy](SOURCES.md).

Before publishing this repository, include `.gitignore` and `.env.example`. Keep your real `.env`, local database, deployment credentials and test screenshots out of version control. Use the deployment guide to configure your own Supabase and Cloudflare accounts.
