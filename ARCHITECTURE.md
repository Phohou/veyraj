# Architecture

## Request path

React, TypeScript, Vite, Tailwind, Inter, Lucide, a shadcn/ui skeleton and custom controls render a single-page workspace. TanStack Query loads private records and pages through up to 500 recent shared listings. Recharts renders activity. PDF.js, Mammoth, Tesseract and the tracker load on demand.

The Worker routes /api/* to Hono. Supabase validates bearer tokens through getUser. The Worker passes the authenticated UUID to a service-only PostgreSQL function. Local Vite mounts the same Hono routes using a PGlite implementation of the RPC and a separate session store. PostgreSQL owns ingestion leases, counters, job status, private records and notifications.

## Ingestion

One cron tick claims one eligible job_sources row with SKIP LOCKED. Six-hour refresh is configurable. Failure uses exponential backoff up to 48 hours. The worker fetches a bounded feed snapshot, strips markup, maps source fields, deduplicates URL and employer/title/location within a batch, and upserts canonical URL IDs. Each source contributes at most 100 entries per run. The shared index retains unseen records for 30 days and serves the latest eight days. A saved application keeps its own snapshot.

Jobicy supplies batch status. Greenhouse verification checks the exact board, ID, application fields and official URL. Other checks reject generic redirects, blocked pages, missing title evidence and closed copy. A successful HTTP response alone cannot confirm acceptance. Feed timestamps and application checks have distinct evidence text. Third-party listings can go stale.

## Ranking and automation

src/core.ts computes the eight configurable weights. Missing criteria leave the denominator. Experience dates are unioned by calendar month. Skills and years are literal text heuristics. Graduation, sponsorship, clearance, seniority and similar requirements trigger review. Opportunity also includes freshness, role alignment, compensation, competition signals, direct source and contact evidence. No predicted hiring probability is produced.

Scheduled SQL chooses a daily candidate from recent jobs by target-title tokens and skill overlap and generates keyword search alerts, reminders and listing-change notifications. Uniqueness by user and event ID makes retries idempotent. This lightweight SQL pass is separate from the detailed browser score. UTC dates apply.

## AI and privacy

The assistant interprets a constrained set of user intents in src/tools.ts. UI actions control writes. External text cannot invoke application tools. Templates work without a model. The server adapter supports Workers AI, development Ollama and explicitly enabled OpenAI Responses. Live search requires citations. Draft quality and external evidence still require human review.

## Scaling

Measure CPU and egress with real traffic first. Page private history separately, move matching and filters closer to the database, cache shared projections, partition ingestion by source and cursor, and use durable queues when larger boards exceed a tick. Add globally enforced edge limits and a separate security review before broad public access.
