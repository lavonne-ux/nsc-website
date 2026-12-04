# norrilssignature.com

Static website for Norrils Signature Consulting Inc., deployed on Cloudflare Pages.

- No build step. Cloudflare Pages settings: Framework preset "None", build command blank, build output directory "/".
- `_redirects` forwards the old WordPress URLs to the new pages.
- `_headers` sets basic security headers.

## Intake records (Cloudflare Pages Function)

`functions/api/intake.js` receives the intake when a client selects "Send my intake to NSC" and saves it to the NSC Clients database in Notion. Each business has one record, matched by email and business name. A repeat intake updates that record and adds the new answers to its page with the date.

Settings in Cloudflare Pages, under Settings > Variables and Secrets, for Production:

- `NOTION_TOKEN` (Secret): the token of the Notion internal integration named "NSC Website Intake".
- `NOTION_DATABASE_ID`: `42c663388a4481939d47cb3297f2253e` (the NSC Clients database).

The NSC Clients database must be shared with the integration in Notion (database menu > Connections > add "NSC Website Intake"). Until both settings exist, the send button shows an error and clients can still email their intake.

Partner links add a source to the record: `/intake/?src=sbdc`, `gwbc`, `urbanleague`, `malcolm`, `apex`, or `certflyer`. Any other link is recorded as `website`.
