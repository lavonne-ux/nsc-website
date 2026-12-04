// Server helpers shared by the NSC Pages Functions. Bundled into the
// functions at deploy time. Holds no secrets: every key comes from the
// Cloudflare Pages settings (env).

export const STATUSES = [
  ['new_intake', 'New intake'],
  ['discovery_booked', 'Discovery booked'],
  ['discovery_paid', 'Discovery paid'],
  ['package_audit', 'Package Audit'],
  ['remediation', 'Remediation'],
  ['application_submitted', 'Application submitted'],
  ['certified', 'Certified'],
  ['engagement_active', 'Engagement active'],
  ['complete', 'Complete'],
  ['not_moving_forward', 'Not moving forward']
];
export const STATUS_VALUES = STATUSES.map((s) => s[0]);
export const OPEN_STATUSES = STATUS_VALUES.filter((s) => !['certified', 'complete', 'not_moving_forward'].includes(s));
export const SOURCES = ['certflyer', 'sbdc', 'gwbc', 'urbanleague', 'malcolm', 'apex', 'website'];

export function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

export function clean(v, max) {
  if (v == null) return '';
  return String(v).replace(/\u0000/g, '').trim().slice(0, max || 2000);
}

// The form tells clients not to enter these. Remove any that slip through.
export function redact(text) {
  return text.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[removed]').replace(/\b\d{12,19}\b/g, '[removed]');
}

export function isoDate(v) {
  const s = clean(v, 20);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

export function list(v, maxItems, maxLen) {
  return (Array.isArray(v) ? v : []).slice(0, maxItems).map((x) => clean(x, maxLen)).filter(Boolean);
}

export function source(v) {
  const s = clean(v, 40).toLowerCase();
  return SOURCES.includes(s) ? s : 'website';
}

export function isUuid(v) {
  return typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

// Calls the NSC database (Supabase REST) with the server key.
export async function db(env, path, { method = 'GET', body, prefer } = {}) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('not_configured');
  const headers = {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY,
    'Content-Type': 'application/json'
  };
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(env.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/' + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error('db ' + res.status + ': ' + ((data && data.message) || 'request failed'));
  return data;
}

// Cloudflare Access puts a signed token on every request that passed its
// sign-in. The admin functions check it themselves, so a gap in the Access
// settings can never open the records. Settings: ACCESS_TEAM_DOMAIN (for
// example https://nsc.cloudflareaccess.com) and ACCESS_AUD (the application's
// audience tag). ADMIN_EMAILS, if set, limits access to those addresses.
let certCache = { at: 0, keys: [] };

function b64urlToBytes(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function accessKeys(team, fetchFn) {
  if (Date.now() - certCache.at < 3600000 && certCache.keys.length) return certCache.keys;
  const res = await fetchFn(team + '/cdn-cgi/access/certs');
  if (!res.ok) throw new Error('certs ' + res.status);
  const data = await res.json();
  certCache = { at: Date.now(), keys: data.keys || [] };
  return certCache.keys;
}

export async function verifyAccess(request, env, fetchFn = fetch) {
  const team = clean(env.ACCESS_TEAM_DOMAIN, 200).replace(/\/$/, '');
  const aud = clean(env.ACCESS_AUD, 200);
  if (!team || !aud) return { ok: false, reason: 'not_configured' };
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return { ok: false, reason: 'no_token' };
  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, reason: 'bad_token' };
  let header, payload;
  try {
    header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
  } catch (e) {
    return { ok: false, reason: 'bad_token' };
  }
  if (header.alg !== 'RS256') return { ok: false, reason: 'bad_alg' };
  const keys = await accessKeys(team, fetchFn);
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) return { ok: false, reason: 'unknown_key' };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5', key, b64urlToBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1])
  );
  if (!valid) return { ok: false, reason: 'bad_signature' };
  const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!auds.includes(aud)) return { ok: false, reason: 'wrong_audience' };
  if (payload.iss !== team) return { ok: false, reason: 'wrong_issuer' };
  if (!payload.exp || payload.exp * 1000 < Date.now()) return { ok: false, reason: 'expired' };
  const allowed = clean(env.ADMIN_EMAILS, 1000).toLowerCase().split(/[,\s]+/).filter(Boolean);
  const email = clean(payload.email, 200).toLowerCase();
  if (allowed.length && !allowed.includes(email)) return { ok: false, reason: 'not_allowed' };
  return { ok: true, email };
}

export async function requireAdmin(request, env) {
  try {
    const r = await verifyAccess(request, env);
    if (!r.ok) return json(r.reason === 'not_configured' ? 503 : 401, { ok: false, error: r.reason });
    return null;
  } catch (e) {
    console.log('access check failed', e.message);
    return json(401, { ok: false, error: 'access_check_failed' });
  }
}
