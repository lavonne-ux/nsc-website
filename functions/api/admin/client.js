// GET  /api/admin/client?id=<uuid>  One NSC client with every intake.
// POST /api/admin/client            Save status, retainer, next step, notes.
// Requires Cloudflare Access sign-in.

import { STATUS_VALUES, clean, db, isUuid, json, requireAdmin } from '../../../lib/nsc-server.js';

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get('id');
  if (!isUuid(id)) return json(404, { ok: false, error: 'not_found' });
  try {
    const rows = await db(env, 'nsc_clients?select=*&id=eq.' + id);
    if (!rows || !rows.length) return json(404, { ok: false, error: 'not_found' });
    const intakes = await db(env, 'nsc_intakes?select=id,source,summary,received_at&client_id=eq.' + id + '&order=received_at.desc');
    return json(200, { ok: true, client: rows[0], intakes: intakes || [] });
  } catch (err) {
    console.log('client load failed', err.message);
    return json(502, { ok: false, error: 'load_failed' });
  }
}

export async function onRequestPost({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  let b;
  try { b = await request.json(); } catch (e) { return json(400, { ok: false, error: 'bad_json' }); }
  if (!b || !isUuid(b.id)) return json(404, { ok: false, error: 'not_found' });
  if (!STATUS_VALUES.includes(b.status)) return json(400, { ok: false, error: 'unknown_status' });
  try {
    const rows = await db(env, 'nsc_clients?id=eq.' + b.id, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: {
        status: b.status,
        retainer_paid: b.retainerPaid === true,
        next_step: clean(b.nextStep, 1000) || null,
        notes: clean(b.notes, 10000) || null,
        updated_at: new Date().toISOString()
      }
    });
    if (!rows || !rows.length) return json(404, { ok: false, error: 'not_found' });
    return json(200, { ok: true });
  } catch (err) {
    console.log('client save failed', err.message);
    return json(502, { ok: false, error: 'save_failed' });
  }
}

export async function onRequest() {
  return json(405, { ok: false, error: 'method_not_allowed' });
}
