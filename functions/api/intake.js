// POST /api/intake
// Saves a website intake to NSC Clients in NSC's own database. One record per
// business, matched by email and business name; every intake is kept with
// its date. Settings: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (Secret).

import { clean, db, isoDate, json, list, redact, source } from '../../lib/nsc-server.js';

const MAX_BODY = 200000;

export async function onRequestPost({ request, env }) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return json(503, { ok: false, error: 'not_configured' });

  const origin = request.headers.get('origin') || '';
  if (origin && !/^https:\/\/([a-z0-9-]+\.)?norrilssignature\.com$|^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.pages\.dev$/i.test(origin)) {
    return json(403, { ok: false, error: 'origin' });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false, error: 'too_large' });
  let p;
  try { p = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'bad_json' }); }
  if (!p || typeof p !== 'object') return json(400, { ok: false, error: 'bad_json' });

  // Hidden field that people never see. Bots fill it in.
  if (clean(p.website_confirm)) return json(200, { ok: true });

  const f = p.fields && typeof p.fields === 'object' ? p.fields : {};
  const business = clean(f.bizname, 200);
  const email = clean(f.email, 200).toLowerCase();
  if (!business || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { ok: false, error: 'missing_required' });

  const src = source(p.src);
  const services = list(f.services, 60, 160);
  const targets = list(f.certTargets, 20, 60);
  const deadline = isoDate(f.certDeadline);
  const now = new Date().toISOString();
  const shared = {
    contact_name: clean(f.name, 200) || null,
    phone: clean(f.phone, 40) || null,
    entity_type: clean(f.etype, 60) || null,
    state_of_formation: clean(f.stateform, 100) || null,
    cert_status: clean(f.certStatus, 60) || null,
    referred_by: clean(f.referral, 300) || null,
    rush_requested: f.rush5 === 'Yes' || f.rush0 === 'Yes',
    last_intake_at: now,
    updated_at: now
  };
  if (deadline) shared.deadline = deadline;

  try {
    const found = await db(env, 'nsc_clients?select=id,business,services,cert_targets,intake_count&email=eq.' + encodeURIComponent(email) + '&limit=50');
    const match = (found || []).find((c) => c.business.trim().toLowerCase() === business.toLowerCase());

    let clientId;
    let created = false;
    if (match) {
      await db(env, 'nsc_clients?id=eq.' + match.id, {
        method: 'PATCH',
        prefer: 'return=minimal',
        body: {
          ...shared,
          services: [...new Set([...(match.services || []), ...services])],
          cert_targets: [...new Set([...(match.cert_targets || []), ...targets])],
          intake_count: (match.intake_count || 1) + 1
        }
      });
      clientId = match.id;
    } else {
      const rows = await db(env, 'nsc_clients', {
        method: 'POST',
        prefer: 'return=representation',
        body: {
          ...shared,
          business,
          email,
          services,
          cert_targets: targets,
          source: src,
          status: 'new_intake',
          intake_count: 1,
          first_intake_at: now
        }
      });
      clientId = rows[0].id;
      created = true;
    }

    await db(env, 'nsc_intakes', {
      method: 'POST',
      prefer: 'return=minimal',
      body: {
        client_id: clientId,
        source: src,
        summary: redact(clean(p.summary, 150000)) || '(No answers were included.)',
        payload: { src, fields: f }
      }
    });
    return json(200, { ok: true, created });
  } catch (err) {
    console.log('intake save failed', err.message);
    return json(502, { ok: false, error: 'save_failed' });
  }
}

export async function onRequest() {
  return json(405, { ok: false, error: 'method_not_allowed' });
}
