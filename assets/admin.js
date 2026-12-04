/* NSC Clients admin pages. Data comes from /api/admin/*, which only answers
   after Cloudflare Access sign-in. Everything is written with textContent,
   never as HTML, so nothing a client typed can run on the page. */
(function () {
  var STATUSES = [
    ['new_intake', 'New intake'], ['discovery_booked', 'Discovery booked'], ['discovery_paid', 'Discovery paid'],
    ['package_audit', 'Package Audit'], ['remediation', 'Remediation'], ['application_submitted', 'Application submitted'],
    ['certified', 'Certified'], ['engagement_active', 'Engagement active'], ['complete', 'Complete'],
    ['not_moving_forward', 'Not moving forward']
  ];
  var CLOSED = ['certified', 'complete', 'not_moving_forward'];

  function label(v) { for (var i = 0; i < STATUSES.length; i++) if (STATUSES[i][0] === v) return STATUSES[i][1]; return v; }
  function ref(n) { return 'NSC-CL-' + String(n || 0).padStart(4, '0'); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fmt(iso) {
    if (!iso) return '';
    var d = new Date(iso.length === 10 ? iso + 'T12:00:00Z' : iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  }
  function badge(status) {
    var b = el('span', 'badge' + (status === 'new_intake' ? ' new' : CLOSED.indexOf(status) >= 0 ? ' closed' : ''), label(status));
    return b;
  }
  function load(url, opts) {
    return fetch(url, Object.assign({ credentials: 'same-origin', headers: { 'Content-Type': 'application/json' } }, opts || {}))
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { d._status = r.status; return d; }); });
  }
  function problem(d) {
    if (d._status === 401) return 'Your sign-in has expired or is missing. Reload the page to sign in again.';
    if (d._status === 503) return 'NSC Clients is not set up yet. The Cloudflare settings still need to be added.';
    return 'Could not load NSC Clients right now. Please try again.';
  }

  function list() {
    var chips = document.getElementById('chips');
    var listEl = document.getElementById('list');
    var msg = document.getElementById('msg');
    var summary = document.getElementById('summary');
    var current = new URLSearchParams(location.search).get('status') || 'open';
    var filters = [['open', 'Open work']].concat(STATUSES).concat([['all', 'All']]);
    filters.forEach(function (f) {
      var c = el('button', 'chip', f[1]); c.type = 'button';
      c.setAttribute('aria-pressed', f[0] === current ? 'true' : 'false');
      c.addEventListener('click', function () {
        var u = new URL(location.href);
        if (f[0] === 'open') u.searchParams.delete('status'); else u.searchParams.set('status', f[0]);
        location.href = u.toString();
      });
      chips.appendChild(c);
    });
    load('/api/admin/clients?status=' + encodeURIComponent(current)).then(function (d) {
      if (!d.ok) { summary.textContent = ''; msg.textContent = problem(d); return; }
      summary.textContent = 'Norrils Signature Consulting client records. ' + d.newCount + (d.newCount === 1 ? ' new intake' : ' new intakes') + ' waiting. Intakes from norrilssignature.com/intake land here.';
      if (!d.clients.length) { msg.textContent = 'No clients here yet.'; return; }
      d.clients.forEach(function (c) {
        var li = el('li');
        var a = el('a', 'client-card'); a.href = '/admin/client/?id=' + encodeURIComponent(c.id);
        var row = el('div', 'row');
        row.appendChild(el('span', 'ref', ref(c.client_number) + ', Source: ' + c.source + (c.retainer_paid ? ', Retainer paid' : '')));
        row.appendChild(badge(c.status));
        a.appendChild(row);
        a.appendChild(el('p', 'name', c.business));
        a.appendChild(el('p', 'meta', (c.contact_name ? c.contact_name + ', ' : '') + c.email + (c.deadline ? ', Deadline ' + fmt(c.deadline) : '') + ', Last intake ' + fmt(c.last_intake_at)));
        if (c.services && c.services.length) a.appendChild(el('p', 'svc', c.services.join('; ')));
        li.appendChild(a);
        listEl.appendChild(li);
      });
    }).catch(function () { msg.textContent = 'Could not load NSC Clients right now. Please try again.'; });
  }

  function record() {
    var id = new URLSearchParams(location.search).get('id') || '';
    var msg = document.getElementById('msg');
    load('/api/admin/client?id=' + encodeURIComponent(id)).then(function (d) {
      if (!d.ok) { document.getElementById('business').textContent = 'Client record'; msg.textContent = d._status === 404 ? 'This client record was not found.' : problem(d); return; }
      var c = d.client;
      document.title = c.business + ' | NSC Clients';
      document.getElementById('business').textContent = c.business;
      document.getElementById('ref').textContent = ref(c.client_number) + ', ' + label(c.status);

      var facts = document.getElementById('facts');
      function fact(name, value) { if (!value) return; var d = el('div'); d.appendChild(el('dt', null, name)); d.appendChild(el('dd', null, value)); facts.appendChild(d); }
      fact('Contact', c.contact_name);
      fact('Email', c.email);
      fact('Phone', c.phone);
      fact('Entity type', c.entity_type);
      fact('State of formation', c.state_of_formation);
      fact('Services requested', (c.services || []).join('; '));
      fact('Certification sought', (c.cert_targets || []).join(', '));
      fact('Where the application stands', c.cert_status);
      fact('Deadline', c.deadline ? fmt(c.deadline) : '');
      fact('Source', c.source);
      fact('Referred by', c.referred_by);
      fact('Rush requested', c.rush_requested ? 'Yes' : '');
      fact('First intake', fmt(c.first_intake_at));
      fact('Intakes received', String(c.intake_count));
      facts.hidden = false;

      var state = { status: c.status };
      var chips = document.getElementById('status-chips');
      STATUSES.forEach(function (s) {
        var b = el('button', 'chip', s[1]); b.type = 'button';
        b.setAttribute('aria-pressed', s[0] === state.status ? 'true' : 'false');
        b.addEventListener('click', function () {
          state.status = s[0];
          Array.prototype.forEach.call(chips.children, function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
        });
        chips.appendChild(b);
      });
      document.getElementById('retainer').checked = !!c.retainer_paid;
      document.getElementById('next').value = c.next_step || '';
      document.getElementById('notes').value = c.notes || '';
      var form = document.getElementById('work');
      form.hidden = false;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var saveBtn = document.getElementById('save');
        var saved = document.getElementById('saved');
        saveBtn.disabled = true; saved.textContent = 'Saving...';
        load('/api/admin/client', { method: 'POST', body: JSON.stringify({
          id: c.id, status: state.status,
          retainerPaid: document.getElementById('retainer').checked,
          nextStep: document.getElementById('next').value,
          notes: document.getElementById('notes').value
        }) }).then(function (r) {
          saveBtn.disabled = false;
          saved.textContent = r.ok ? 'Saved.' : (r._status === 401 ? 'Your sign-in has expired. Reload the page, then save again.' : 'Could not save. Please try again.');
          if (r.ok) document.getElementById('ref').textContent = ref(c.client_number) + ', ' + label(state.status);
        }).catch(function () { saveBtn.disabled = false; saved.textContent = 'Could not save. Please try again.'; });
      });

      var box = document.getElementById('intakes');
      if (!d.intakes.length) box.appendChild(el('p', 'admin-note', 'No intakes saved.'));
      d.intakes.forEach(function (i, n) {
        var det = el('details', 'intake'); if (n === 0) det.open = true;
        det.appendChild(el('summary', null, 'Received ' + fmt(i.received_at) + (i.source ? ', Source: ' + i.source : '')));
        det.appendChild(el('pre', null, i.summary));
        box.appendChild(det);
      });
      document.getElementById('intakes-wrap').hidden = false;
    }).catch(function () { msg.textContent = 'Could not load this client right now. Please try again.'; });
  }

  window.NSCAdmin = { list: list, record: record };
})();
