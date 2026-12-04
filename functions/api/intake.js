// Cloudflare Pages Function: POST /api/intake
// Sends a website intake to the NSC Clients records in the admin portal
// (getzytrion.com/admin/nsc-clients). The portal keeps one record per
// business and every intake with its date.
//
// Setting needed in Cloudflare Pages (Settings > Variables and Secrets):
//   NSC_INTAKE_SECRET  Secret. The same value as NSC_INTAKE_SECRET in Vercel.

const PORTAL_INTAKE_URL = 'https://getzytrion.com/api/nsc/intake';
const MAX_BODY = 200000;

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.NSC_INTAKE_SECRET) return json(503, { ok: false, error: 'not_configured' });

  const origin = request.headers.get('origin') || '';
  if (origin && !/^https:\/\/([a-z0-9-]+\.)?norrilssignature\.com$|^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.pages\.dev$/i.test(origin)) {
    return json(403, { ok: false, error: 'origin' });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false, error: 'too_large' });
  let p;
  try { p = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'bad_json' }); }

  // Hidden field that people never see. Bots fill it in.
  if (p && typeof p.website_confirm === 'string' && p.website_confirm.trim()) return json(200, { ok: true });

  const body = JSON.stringify({ src: p && p.src, summary: p && p.summary, fields: (p && p.fields) || {} });
  try {
    const res = await fetch(env.PORTAL_INTAKE_URL || PORTAL_INTAKE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-nsc-intake-secret': env.NSC_INTAKE_SECRET },
      body
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) return json(200, { ok: true });
    if (res.status === 400) return json(400, { ok: false, error: data.error || 'missing_required' });
    console.log('portal intake failed', res.status, data.error || '');
    return json(502, { ok: false, error: 'save_failed' });
  } catch (err) {
    console.log('portal intake unreachable', err.message);
    return json(502, { ok: false, error: 'save_failed' });
  }
}

export async function onRequest() {
  return json(405, { ok: false, error: 'method_not_allowed' });
}
