// GET /api/health
// A light database check. The weekly GitHub workflow calls it so the free
// NSC database is never paused for inactivity. Returns no client data.

import { db, json } from '../../lib/nsc-server.js';

export async function onRequestGet({ env }) {
  try {
    await db(env, 'nsc_clients?select=id&limit=1');
    return json(200, { ok: true });
  } catch (err) {
    return json(503, { ok: false });
  }
}
