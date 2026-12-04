# norrilssignature.com

Static website for Norrils Signature Consulting Inc., deployed on Cloudflare Pages.

- No build step. Cloudflare Pages settings: Framework preset "None", build command blank, build output directory "/".
- `_redirects` forwards the old WordPress URLs to the new pages.
- `_headers` sets basic security headers.

## Intake records (Cloudflare Pages Function)

`functions/api/intake.js` receives the intake when a client selects "Send my intake to NSC" and sends it to the NSC Clients records in the admin portal (getzytrion.com/admin/nsc-clients). The portal keeps one record per business, matched by email and business name. A repeat intake updates that record and keeps the new answers with the date. Each new intake also sends a notice to lavonne@norrilssignature.com.

Setting in Cloudflare Pages, under Settings > Variables and Secrets, for Production:

- `NSC_INTAKE_SECRET` (Secret): the same value as `NSC_INTAKE_SECRET` in the Zytrion project in Vercel.

Until the setting exists in both places, the send button shows an error and clients can still email their intake.

Partner links add a source to the record: `/intake/?src=sbdc`, `gwbc`, `urbanleague`, `malcolm`, `apex`, or `certflyer`. Any other link is recorded as `website`.
