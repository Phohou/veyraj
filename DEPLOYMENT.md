# Deploy Veyra

Local database records and credentials are never uploaded. Use a fresh staging project first. Hosted configuration needs access to your own accounts.

1. Create a free [Supabase project](https://supabase.com/dashboard). Save the project URL, publishable key and a server-only secret key or legacy service-role key. Use the project's standard supabase.co hostname with the supplied CSP.
2. In Authentication, enable email/password and confirmation. Set up [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) with a verified sender before public signup. The built-in mail service limits delivery to team members. Test verification and password recovery with a separate mailbox. Optionally configure [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) with Supabase's callback URL and set GOOGLE to "true" in wrangler.jsonc.

   In Authentication → Emails → Templates, set the Confirm signup subject to `Confirm your Veyra email address` and paste the HTML source from [confirmation.html](supabase/templates/confirmation.html). Set the Reset password subject to `Reset your Veyra password` and paste [recovery.html](supabase/templates/recovery.html). Save both templates.
3. In SQL Editor run [001.sql](supabase/migrations/001.sql) once as the project owner. Use an empty public schema. Confirm RLS is enabled and that only service_role can execute public.fit through the Data API. Keep the public schema exposed for this RPC. The migration installs its own policies and grants. Do not run the local auth bootstrap on Supabase.
4. Create a [Cloudflare account](https://dash.cloudflare.com/), stay on Workers Free, choose a workers.dev subdomain, and run `npx wrangler login` from this directory. Pick a unique Worker name in wrangler.jsonc if necessary. The static site and API deploy together.
5. Review Workers AI terms for the included Meta model and enable account access. The AI binding in wrangler.jsonc is named AI. If unavailable, remove the ai entry to deploy with template fallback. Neither hosted signup nor job matching requires a paid AI key.
6. Create the Worker with `npm run deploy` on a staging address. Before sharing the URL, add the three required bindings using interactive prompts. The service key must remain server-side. The site cannot sign users in until all three are set.

```sh
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_PUBLISHABLE_KEY
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
```

7. In Supabase Authentication URL Configuration set the Site URL and allowlisted redirect origin to the exact HTTPS URL printed by Wrangler, including a root redirect. Redeploy with `npm run deploy` after changing code or wrangler.jsonc. Confirm /api/config returns the correct project URL and public key. Check login, logout, password reset, two-account isolation and deletion.
8. Verify the [cron trigger](https://developers.cloudflare.com/workers/configuration/cron-triggers/) in Workers settings. It runs every 20 minutes UTC and claims one due source with a database lease. The default per-source interval is six hours. Adjust the interval in Admin. Test a manual refresh and a scheduled run. Check the Worker dashboard for CPU exceptions. Small free-tier CPU budgets may require smaller feed batches or upstream processing.
9. Register, verify and copy your UUID from Authentication → Users. Run this statement with your actual UUID in SQL Editor. Reload Veyra.

```sql
insert into public.admins(id) values ('YOUR-USER-UUID'::uuid) on conflict do nothing;
```

10. Optional sources require their own credentials and terms review. Use Wrangler secret put for USAJOBS_KEY and USAJOBS_EMAIL. For licensed US Adzuna access set ADZUNA_APP_ID, ADZUNA_KEY and ADZUNA_LICENSED to true for the license flag only. Enable each configured source in Admin. See [source policy](SOURCES.md). For local Ollama, run Ollama with a downloaded chat model and set OLLAMA_MODEL in .env.local to the model name. Restart Vite.
11. Optional **paid** OpenAI requires both `npx wrangler secret put OPENAI_API_KEY` and changing OPENAI_DAILY_CALLS from "0" to a positive integer in wrangler.jsonc followed by deployment. Use an isolated project. Inspect [web search pricing](https://openai.com/api/pricing/) first. Users must explicitly select the paid provider. To disable, restore zero, redeploy and remove the secret. Call counts cannot guarantee a precise dollar ceiling.
12. Optionally add a [custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) in Worker settings. Update redirect URLs and OAuth origins. Verify HTTPS and security headers. Remove obsolete redirects.
13. Review Supabase storage, egress and auth limits, Worker request and CPU graphs, AI neurons, SMTP delivery and source failures. Follow [cost controls](COSTS.md). Test on a Workers Free account before inviting users. An emulator cannot establish CPU or provider compatibility.

For rollback, restore the prior Worker version from Cloudflare and use a compatible database backup. Make a backup before future schema migrations. Wrangler dry-run only packages the release.

### Moving an existing deployment to the Veyra Worker name

The Worker name in `wrangler.jsonc` is now `veyra`. Deploying with this name creates a new Worker if the previous deployment used a different name. Add the three required secrets to the new Worker and update Supabase's Site URL and redirect allowlist to the new address. Keep the existing Supabase project and migration, since the database schema is already installed. Verify signup, sign-in, recovery, API access and the cron trigger at the new URL. Disable the old Worker's cron trigger once the new deployment is working to avoid duplicate scheduled ingestion, and remove its obsolete redirect entries when it is retired.
