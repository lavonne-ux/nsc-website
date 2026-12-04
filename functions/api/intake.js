// Cloudflare Pages Function: POST /api/intake
// Saves a website intake to the NSC Clients database in Notion.
// One record per business: a repeat intake from the same email and business
// updates that record and adds the new answers to its page with the date.
//
// Settings needed in Cloudflare Pages (Settings > Variables and Secrets):
//   NOTION_TOKEN        Secret. The internal integration token from Notion.
//   NOTION_DATABASE_ID  The NSC Clients database ID.

const NOTION_VERSION = '2022-06-28';
const MAX_BODY = 200000;

const SOURCES = ['certflyer', 'sbdc', 'gwbc', 'urbanleague', 'malcolm', 'apex', 'website'];
const ENTITY_TYPES = ['Corporation', 'LLC', 'Nonprofit', 'Sole proprietor', 'Not yet formed'];
const CERT_STATUS = ['Not started', 'In progress', 'Returned by SBA', 'Declined before', 'Certified and renewing'];
const CERT_TARGETS = {
  'SBA 8(a)': 'SBA 8(a)', 'SBA WOSB': 'SBA WOSB', 'SBA EDWOSB': 'SBA EDWOSB', 'HUBZone': 'HUBZone',
  'VetCert (VOSB or SDVOSB)': 'VetCert', 'WBENC': 'WBENC', 'Recertification': 'Recertification', 'Not sure': 'Not sure'
};

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

function clean(v, max) {
  if (v == null) return '';
  return String(v).replace(/\u0000/g, '').trim().slice(0, max || 2000);
}

// The form tells clients not to enter these. Remove any that slip through.
function redact(text) {
  return text
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[removed]')
    .replace(/\b\d{12,19}\b/g, '[removed]');
}

// Notion select option names cannot contain commas.
function optionName(v) {
  return clean(v, 100).replace(/,\s*or\s+/g, ' / ').replace(/,\s*/g, ' / ');
}

function serviceName(v) {
  if (v === 'Not sure, recommend for me') return 'Not sure (recommend for me)';
  return optionName(v);
}

function isoDate(v) {
  const s = clean(v, 20);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

function rt(text) {
  const out = [];
  for (let i = 0; i < text.length && out.length < 90; i += 1900) {
    out.push({ type: 'text', text: { content: text.slice(i, i + 1900) } });
  }
  return out;
}

function paragraphBlocks(summary) {
  const blocks = [];
  const groups = summary.split(/\n\s*\n/);
  for (const g of groups) {
    if (!g.trim()) continue;
    for (let i = 0; i < g.length; i += 1900) {
      blocks.push({ object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: g.slice(i, i + 1900) } }] } });
    }
  }
  return blocks;
}

async function notion(env, path, method, body) {
  const res = await fetch('https://api.notion.com/v1/' + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + env.NOTION_TOKEN,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json'
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error('Notion ' + res.status + ': ' + (data.message || 'request failed'));
  return data;
}

async function appendBlocks(env, pageId, blocks) {
  for (let i = 0; i < blocks.length; i += 90) {
    await notion(env, 'blocks/' + pageId + '/children', 'PATCH', { children: blocks.slice(i, i + 90) });
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.NOTION_TOKEN || !env.NOTION_DATABASE_ID) return json(503, { ok: false, error: 'not_configured' });

  const origin = request.headers.get('origin') || '';
  if (origin && !/^https:\/\/([a-z0-9-]+\.)?norrilssignature\.com$|^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.pages\.dev$/i.test(origin)) {
    return json(403, { ok: false, error: 'origin' });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false, error: 'too_large' });
  let p;
  try { p = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'bad_json' }); }

  // Hidden field that people never see. Bots fill it in.
  if (clean(p.website_confirm)) return json(200, { ok: true });

  const f = p.fields || {};
  const business = clean(f.bizname, 200);
  const email = clean(f.email, 200).toLowerCase();
  if (!business || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { ok: false, error: 'missing_required' });

  const summary = redact(clean(p.summary, 150000));
  const today = new Date().toISOString().slice(0, 10);
  const src = SOURCES.includes(clean(p.src, 40).toLowerCase()) ? clean(p.src, 40).toLowerCase() : 'website';

  const services = (Array.isArray(f.services) ? f.services : []).slice(0, 60).map(serviceName).filter(Boolean);
  const targets = (Array.isArray(f.certTargets) ? f.certTargets : []).map((t) => CERT_TARGETS[t]).filter(Boolean);
  const entity = ENTITY_TYPES.includes(clean(f.etype)) ? clean(f.etype) : null;
  const certStatus = CERT_STATUS.includes(clean(f.certStatus)) ? clean(f.certStatus) : null;
  const deadline = isoDate(f.certDeadline);
  const rush = f.rush5 === 'Yes' || f.rush0 === 'Yes';

  const props = {
    'Contact': { rich_text: rt(clean(f.name, 200)) },
    'Email': { email },
    'Phone': { phone_number: clean(f.phone, 40) || null },
    'State of formation': { rich_text: rt(clean(f.stateform, 100)) },
    'Referred by': { rich_text: rt(clean(f.referral, 300)) },
    'Rush requested': { checkbox: rush },
    'Last intake': { date: { start: today } }
  };
  if (entity) props['Entity type'] = { select: { name: entity } };
  if (certStatus) props['Certification status'] = { select: { name: certStatus } };
  if (deadline) props['Deadline'] = { date: { start: deadline } };

  const heading = { object: 'block', type: 'heading_2', heading_2: { rich_text: [{ type: 'text', text: { content: 'Intake received ' + today + ' (source: ' + src + ')' } }] } };
  const blocks = [heading].concat(paragraphBlocks(summary));

  try {
    const found = await notion(env, 'databases/' + env.NOTION_DATABASE_ID + '/query', 'POST', {
      filter: { property: 'Email', email: { equals: email } }, page_size: 50
    });
    const match = (found.results || []).find((r) => {
      const t = ((r.properties.Business || {}).title || []).map((x) => x.plain_text).join('');
      return t.trim().toLowerCase() === business.toLowerCase();
    });

    if (match) {
      const old = match.properties;
      const oldServices = ((old['Services requested'] || {}).multi_select || []).map((o) => o.name);
      const oldTargets = ((old['Certification target'] || {}).multi_select || []).map((o) => o.name);
      props['Services requested'] = { multi_select: [...new Set(oldServices.concat(services))].map((name) => ({ name })) };
      props['Certification target'] = { multi_select: [...new Set(oldTargets.concat(targets))].map((name) => ({ name })) };
      props['Intake count'] = { number: ((old['Intake count'] || {}).number || 1) + 1 };
      await notion(env, 'pages/' + match.id, 'PATCH', { properties: props });
      await appendBlocks(env, match.id, blocks);
      return json(200, { ok: true, updated: true });
    }

    props['Business'] = { title: rt(business) };
    props['Status'] = { status: { name: 'New intake' } };
    props['Source'] = { select: { name: src } };
    props['First intake'] = { date: { start: today } };
    props['Intake count'] = { number: 1 };
    props['Services requested'] = { multi_select: services.map((name) => ({ name })) };
    props['Certification target'] = { multi_select: targets.map((name) => ({ name })) };
    const page = await notion(env, 'pages', 'POST', {
      parent: { database_id: env.NOTION_DATABASE_ID }, properties: props, children: blocks.slice(0, 90)
    });
    if (blocks.length > 90) await appendBlocks(env, page.id, blocks.slice(90));
    return json(200, { ok: true, created: true });
  } catch (err) {
    console.log('intake save failed', err.message);
    return json(502, { ok: false, error: 'save_failed' });
  }
}

export async function onRequest() {
  return json(405, { ok: false, error: 'method_not_allowed' });
}
