// GET /api/admin/clients?status=open|all|<status>
// Lists NSC Clients for the admin page. Requires Cloudflare Access sign-in.

import { OPEN_STATUSES, STATUS_VALUES, db, json, requireAdmin } from '../../../lib/nsc-server.js';

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  const status = new URL(request.url).searchParams.get('status') || 'open';
  let filter = '';
  if (status === 'open') filter = '&status=in.(' + OPEN_STATUSES.join(',') + ')';
  else if (STATUS_VALUES.includes(status)) filter = '&status=eq.' + status;

  try {
    const rows = await db(env,
      'nsc_clients?select=id,client_number,business,contact_name,email,status,services,deadline,source,retainer_paid,last_intake_at' +
      filter + '&order=last_intake_at.desc&limit=300');
    const newRows = await db(env, 'nsc_clients?select=id&status=eq.new_intake&limit=1000');
    return json(200, { ok: true, clients: rows || [], newCount: (newRows || []).length });
  } catch (err) {
    console.log('client list failed', err.message);
    return json(502, { ok: false, error: 'load_failed' });
  }
}

export async function onRequest() {
  return json(405, { ok: false, error: 'method_not_allowed' });
}
