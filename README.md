# norrilssignature.com

Static website for Norrils Signature Consulting Inc., deployed on Cloudflare Pages.

- No build step. Cloudflare Pages settings: Framework preset "None", build command blank, build output directory "/".
- `_redirects` forwards the old WordPress URLs to the new pages.
- `_headers` sets basic security headers.

## NSC Clients (intake records and admin pages)

- `functions/api/intake.js` saves each intake to NSC's own Supabase database (project "NSC Opportunity Intelligence Dashboard"). One record per business, matched by email and business name; a repeat intake updates the record and keeps the new answers with the date.
- `/admin/` lists NSC Clients and `/admin/client/?id=` shows one record with its working fields (status, retainer paid, next step, notes) and every intake. The pages load data from `functions/api/admin/*`.
- `lib/nsc-server.js` holds the shared server code. `db/001_nsc_clients.sql` is the database script, already applied.
- `functions/api/health.js` is a light database check. `.github/workflows/keep-database-awake.yml` calls it twice a week so the free database is not paused for inactivity.

### Sign-in protection (Cloudflare Access)

Cloudflare Access must protect both `norrilssignature.com/admin` and `norrilssignature.com/api/admin`, allowing only NSC's own email address, with Google Workspace (two-step verification on) or a one-time emailed code. The admin functions also check the Access token themselves and refuse every request without a valid one.

### Settings in Cloudflare Pages (Settings > Variables and Secrets, Production)

- `SUPABASE_URL`: `https://ltrxcuydvawctqmxoqxv.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` (Secret): the service role key from the Supabase project's API settings.
- `ACCESS_TEAM_DOMAIN`: the Access team domain, for example `https://yourteam.cloudflareaccess.com`.
- `ACCESS_AUD`: the Application Audience (AUD) tag of the Access application.
- `ADMIN_EMAILS`: `lavonne@norrilssignature.com` (comma separated if more are added).

Until these exist, the intake shows an error and clients can still email their intake, and the admin pages show that setup is not finished.

Partner links add a source to the record: `/intake/?src=sbdc`, `gwbc`, `urbanleague`, `malcolm`, `apex`, or `certflyer`. Any other link is recorded as `website`.
