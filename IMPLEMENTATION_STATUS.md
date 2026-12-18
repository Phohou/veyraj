# Veyra
- Setup started in an empty repository. Node 24 and npm installed. No cloud credentials detected.
- Validating public endpoints. Employer boards require separate usage authorization.
- Phases 1–4 implemented in initial form. Local PostgreSQL, auth, 125 live feed records, 59 board IDs, review, matching, discovery, tracker, writing, chat, cron and notifications. Starting browser QA and hosted configuration checks.

## Release review · December 17, 2026

**Working local MVP. Initial hosted deployment completed.** The owner reported a successful Cloudflare Worker deployment, Supabase account creation and delivery of a signup confirmation email. Full production acceptance remains open, including recovery, isolation and scheduled processing.

| Phase | Implemented | Remaining limits |
| --- | --- | --- |
| 1 | Local accounts, Supabase integration, RLS, resume review, preferences, career profile, versions, export and deletion | Hosted verification, recovery and Google OAuth require account tests. Date parsing assumes common English layouts. |
| 2 | Shared feeds, board registry, scoring, search, manual checks, Jobicy batches, Greenhouse form checks | Bounded snapshots. Cross-source duplicates can remain. Some preferences are stored for review only. Company size and applicant counts usually unavailable. Eligibility classification is heuristic. |
| 3 | Tracker, CSV, board, calendar, contacts, targeted searches, consent-based provider adapters, indexed chat | Limited recruiter extraction and sender checks. Chat uses constrained intents and saved exchanges without streaming. OCR needs external runtime downloads and was not tested. |
| 4 | Daily picks, keyword alerts, status and deadline notifications, templates, analytics | Alerts do not retain every search filter. No email reminders or dedicated recruiter-change feed. UTC dates. Templates require editing. |
| 5 | Admin, quotas, source controls, security headers, tests, documentation, deployment dry run | Confirm hosted CPU, mail delivery, policies, logs and quotas before opening registration. Sources are disabled to preserve history. Usage counts calls, not billing units. |

## Executed checks

- TypeScript, ESLint, Vite production build, 15 Vitest checks and one multi-step Playwright workflow passed. PGlite tests exercised private reads, RPC access, deletion, quotas and duplicate alerts.
- Chrome tested PDF, DOCX and TXT parsing, editing, indexed chat, saving, an intercepted external apply link, Kanban drag, submission confirmation and cancellation, sign-out, persistence and deletion. Inspected all 13 navigation pages at desktop and mobile widths. Screenshots stay in ignored local storage.
- Live normalization returned 25 Jobicy, 100 Arbeitnow, 100 Greenhouse, 100 Lever and 100 Ashby records in bounded samples. Only the first two are enabled by default. Jobicy status returned active. Greenhouse returned 14 form questions for Figma requisition 6293029004 at test time.
- Wrangler packaged the Worker and static assets during the initial release review. Hosted deployment and email delivery were subsequently confirmed by the owner. External AI, USAJOBS and Adzuna account tests remain pending. Paid services are off by default.

Use [DEPLOYMENT.md](DEPLOYMENT.md) for the release checklist. Monitor egress and CPU first. Consult [SOURCES.md](SOURCES.md) before enabling additional feeds.

## Resume review update

The parser now recognizes alternate, letter-spaced and inline headings, preserves skills outside the matching vocabulary, and groups supporting bullets with internships and research. Review includes additional text, contact information, coursework, volunteering, languages, summary and graduation date. Expand the original text to compare fields. Returning to the upload step preserves edits until reanalysis. Existing profiles are unchanged until the user analyzes and saves again. Classification remains heuristic, especially for complex layouts.

