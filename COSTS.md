# Monthly operating estimate

The target is **$0 per month** for a small pilot on Workers Free, Supabase Free, workers.dev, eligible free SMTP and no paid providers. This estimate assumes existing sender verification or a free sender option. A domain, SMTP plan, extra storage, AI and commercial feed licenses may add cost. No recurring subscription was activated.

| Resource | Published free allocation or constraint |
| --- | --- |
| [Cloudflare Workers](https://developers.cloudflare.com/workers/platform/limits/) | 100,000 requests/day, 10 ms CPU per invocation, 128 MB, 50 subrequests per request |
| [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) | 10,000 neurons per day across the account |
| [Supabase](https://supabase.com/pricing) | 500 MB database, 5 GB egress, 50,000 monthly active users. Inactive projects may pause |
| [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp) | Built-in email is restricted to team addresses. Configure a sender before opening registration |

The default schedule is 72 ticks/day, with one source claim per tick. Two default feeds target eight refreshes/day together. The browser may request ten pages per index refresh. A 1 MB response transferred 5,000 times consumes about 5 GB. Measure egress and actual response sizes before scaling.

AI defaults to four attempts per user per UTC day and 80 per provider across users. Admin can lower these to zero. Failed attempts consume quota. The OpenAI ceiling defaults to zero and also requires an API key. The database applies the lower global call limit. Cost depends on actual tokens and tools. Keep paid services disabled for a hard $0 target. On the free plan, exhaustion can interrupt service. Generated drafts fall back to local templates on provider failure.
