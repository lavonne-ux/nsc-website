
(function () {
  var form = document.getElementById('platform-form');
  if (!form) return;
  var KEY = 'nsc-platform-intake-v1';
  var YN = ['Yes', 'No'];
  var YNU = ['Yes', 'No', 'Unsure'];

  var INDUSTRIES = ['Lead Generation', 'Consulting', 'The Arts', 'Transportation', 'Real Estate', 'Technology', 'Other industry'];
  var INDUSTRY_KEYS = ['ind-leadgen', 'ind-consulting', 'ind-arts', 'ind-transport', 'ind-realestate', 'ind-tech', 'ind-other'];

  var STEPS = [
    { title: 'Contact', heading: 'Part A: Primary contact', hint: 'All clients complete this part.', fields: [
      { id: 'name', label: 'Full legal name', req: true },
      { id: 'title', label: 'Title or role in the business' },
      { id: 'email', label: 'Email address', type: 'email', req: true },
      { id: 'phone', label: 'Phone number', type: 'tel', req: true },
      { id: 'pref', label: 'Preferred contact method', type: 'radio', options: ['Call', 'Text', 'Email'] },
      { id: 'times', label: 'Best days and times to reach you' },
      { id: 'mail', label: 'Mailing address', type: 'textarea', req: true, full: true, help: 'Street, city, state, and ZIP.' },
      { id: 'referral', label: 'How did you hear about NSC?', full: true, help: 'Name the referral, if any.' }
    ] },
    { title: 'Business', heading: 'Part A: Business and brand', fields: [
      { id: 'bizname', label: 'Legal business name', req: true },
      { id: 'dba', label: 'DBA or trade name, if any' },
      { id: 'etype', label: 'Entity type', type: 'select', req: true, options: ['Corporation', 'LLC', 'Nonprofit', 'Sole proprietor', 'Not yet formed'] },
      { id: 'stateform', label: 'State of formation', req: true },
      { id: 'industry', label: 'Industry', type: 'radio', req: true, full: true, options: INDUSTRIES, keys: INDUSTRY_KEYS, help: 'Your answer opens the questions written for your industry in Step 4.' },
      { id: 'what', label: 'What the business does, in one sentence', type: 'textarea', req: true, full: true },
      { id: 'web', label: 'Website or social media' },
      { id: 'employees', label: 'Number of employees and contractors' },
      { id: 'years', label: 'Years in operation' },
      { sub: 'Brand' },
      { id: 'logo', label: 'Do you have a logo file?', type: 'radio', options: ['Yes, transparent PNG or SVG', 'Yes, other format', 'No'], full: true, help: 'NSC will ask you to send the file with your documents.' },
      { id: 'colors', label: 'Brand colors (hex codes, such as #123722)', full: true, help: 'Leave blank if you do not have them yet.' },
      { id: 'domain', label: 'Domain name the platform will use, if you have one' },
      { id: 'domainowner', label: 'Whose account holds the domain?', type: 'select', options: ['Mine (the business)', 'A web designer or former vendor', 'Not purchased yet', 'Unsure'] }
    ] },
    { title: 'Platform', heading: 'Part A: What the platform needs to do', hint: 'These questions apply to every industry.', fields: [
      { id: 'goal', label: 'What should the platform do for the business?', type: 'textarea', req: true, full: true, help: 'Example: capture leads, book and bill clients, dispatch drivers, or sell work online.' },
      { id: 'manual', label: 'What is done by hand today that you want the platform to handle?', type: 'textarea', full: true, help: 'Paper forms, spreadsheets, texts, or follow-up calls.' },
      { id: 'users', label: 'Who will use the platform?', type: 'checks', full: true, options: ['Owners and staff', 'Customers or clients', 'Field team, reps, or drivers', 'Partners, vendors, or business clients', 'Investors or members', 'The public'] },
      { id: 'usercount', label: 'About how many people will use it in the first year?' },
      { id: 'tools', label: 'Tools you use now', type: 'textarea', full: true, help: 'CRM, website builder, booking app, accounting software, spreadsheets.' },
      { id: 'integrations', label: 'What should the platform connect to?', type: 'checks', full: true, options: ['Email', 'Text messaging', 'Calendar or booking', 'CRM', 'QuickBooks or other accounting', 'Google Workspace', 'Microsoft 365', 'Social media', 'Other'] },
      { id: 'payments', label: 'Will the platform take payments?', type: 'radio', full: true, options: ['Yes, one-time payments', 'Yes, recurring payments', 'Both', 'No', 'Unsure'] },
      { id: 'data', label: 'What kinds of information will the platform collect?', type: 'checks', full: true, options: ['Names and contact details', 'Payment details (handled by the payment processor)', 'Health or medical information', 'Information about children under 13', 'Financial account or credit information', 'Location or GPS data', 'None of these'] },
      { id: 'brandshown', label: 'Will the platform name or show other companies\' brands, such as partners or prize providers?', type: 'radio', options: YNU, full: true }
    ] },
    { title: 'Industry', heading: 'Part B: Industry questions', hint: 'Only the module for the industry you chose in Step 2 appears here.', modules: [
      { key: 'ind-leadgen', heading: 'Module: Lead Generation', fields: [
        { sub: 'Team and volume' },
        { id: 'lgreps', label: 'Number of reps on the street team' },
        { id: 'lgweekly', label: 'Leads collected per week now, and your goal' },
        { id: 'lgwhere', label: 'Where do reps collect leads?', type: 'checks', full: true, options: ['Events', 'Storefronts and shopping centers', 'Door to door', 'Partner locations', 'Online'] },
        { id: 'lgareas', label: 'Cities or areas the team covers', type: 'textarea', full: true },
        { id: 'lgcapture', label: 'How are leads captured today?', type: 'select', options: ['Paper', 'Tablet or phone form', 'Spreadsheet', 'An app', 'Not started'] },
        { id: 'lgreppay', label: 'How are reps paid?', type: 'select', options: ['Hourly', 'Per lead', 'Per verified lead', 'Salary', 'Mixed'] },
        { sub: 'Businesses you serve' },
        { id: 'lgcats', label: 'Types of businesses that buy your leads', type: 'checks', full: true, options: ['Restaurants', 'Hotels', 'Travel', 'Home services', 'Automotive', 'Health and wellness', 'Real estate', 'Other'] },
        { id: 'lgclients', label: 'Number of business clients now' },
        { id: 'lgdeliver', label: 'How do businesses want to receive leads?', type: 'checks', full: true, options: ['Text', 'Email', 'Feed into their CRM', 'Login to a business portal'] },
        { id: 'lgexclusive', label: 'Does each lead go to one business or to several?', type: 'radio', options: ['One business', 'Several businesses', 'It depends'], full: true },
        { id: 'lgpaid', label: 'How do businesses pay you?', type: 'checks', full: true, options: ['Per lead', 'Monthly flat fee', 'Exclusive leads at a higher price', 'Revenue share', 'Not set yet'] },
        { sub: 'The survey' },
        { id: 'lgqcount', label: 'Number of survey questions' },
        { id: 'lgqformat', label: 'Question format', type: 'select', options: ['Yes or no', 'Multiple choice', 'Mixed'] },
        { id: 'lgquestions', label: 'List each question and the type of business a "yes" should go to', type: 'textarea', full: true, help: 'Example: Do you dine out twice a month or more? Yes goes to restaurants.' },
        { sub: 'Prize drawing' },
        { id: 'lgprize', label: 'Does entering include a chance to win a prize?', type: 'radio', options: YN },
        { id: 'lgprizewhat', label: 'Describe the prize', type: 'textarea', full: true, help: 'Cruise line, trip length, number of travelers, and what is included.' },
        { id: 'lgprizevalue', label: 'Total retail value of all prizes' },
        { id: 'lgdrawdate', label: 'Drawing date' },
        { id: 'lgprizefund', label: 'Who pays for the prize?' },
        { sub: 'Compliance' },
        { id: 'lgattorney', label: 'Do you have an attorney for the official rules and consent language?', type: 'radio', options: YNU, full: true },
        { id: 'lgtexting', label: 'Have you run text message campaigns before?', type: 'radio', options: YNU },
        { id: 'lgverify', label: 'Do you want phone numbers verified with a text code?', type: 'radio', options: YNU },
        { id: 'lgleaderboard', label: 'Do you want a rep leaderboard and payout report?', type: 'radio', options: YNU, full: true }
      ] },
      { key: 'ind-consulting', heading: 'Module: Consulting', fields: [
        { sub: 'Services and pricing' },
        { id: 'csservices', label: 'Services you offer', type: 'textarea', full: true },
        { id: 'cspricing', label: 'How you price your work', type: 'checks', full: true, options: ['Hourly', 'Flat fee per project', 'Monthly retainer', 'Packages', 'Paid assessments or diagnostics'] },
        { id: 'csvolume', label: 'New clients per month, now and your goal' },
        { sub: 'Client journey' },
        { id: 'csjourney', label: 'Walk through how a client finds you, books, pays, and receives the work', type: 'textarea', full: true },
        { id: 'csassess', label: 'Do you use questionnaires, scorecards, or diagnostics you want automated?', type: 'radio', options: YNU, full: true },
        { id: 'csassessdesc', label: 'Describe them', type: 'textarea', full: true },
        { id: 'csportal', label: 'What should clients be able to do in a portal?', type: 'checks', full: true, options: ['Book sessions', 'Pay invoices', 'Upload and download documents', 'Sign agreements', 'Track project progress', 'Message you', 'Take courses or trainings'] },
        { id: 'csdeliver', label: 'What do you deliver?', type: 'checks', full: true, options: ['Written reports', 'Documents or templates', 'Live sessions', 'Recorded training', 'Ongoing support'] },
        { sub: 'Team and safeguards' },
        { id: 'csteam', label: 'Team members or subcontractors who need access, and their roles', type: 'textarea', full: true },
        { id: 'csregulated', label: 'Does any of your advice fall under a license, such as legal, tax, financial, or medical?', type: 'radio', options: YNU, full: true },
        { id: 'csip', label: 'Do your client agreements say who owns the frameworks and materials you deliver?', type: 'radio', options: YNU, full: true }
      ] },
      { key: 'ind-arts', heading: 'Module: The Arts', fields: [
        { sub: 'Your work' },
        { id: 'arform', label: 'Your art form', type: 'checks', full: true, options: ['Visual art', 'Music', 'Performing arts', 'Film or video', 'Photography', 'Makeup or beauty artistry', 'Crafts and design', 'Teaching'] },
        { id: 'arsell', label: 'What you sell or book', type: 'checks', full: true, options: ['Original works', 'Prints or merchandise', 'Commissions', 'Event tickets', 'Classes or workshops', 'Bookings and appearances', 'Licensing of your work', 'Memberships or subscriptions'] },
        { id: 'araudience', label: 'Who buys from you?', type: 'checks', full: true, options: ['Fans and the public', 'Collectors', 'Students', 'Venues and event planners', 'Brands and businesses', 'Schools and community programs'] },
        { sub: 'Platform needs' },
        { id: 'arportfolio', label: 'About how many pieces or projects belong in your portfolio?' },
        { id: 'armedia', label: 'Media you need to show', type: 'checks', full: true, options: ['Photos', 'Video', 'Audio', 'Documents or press kits'] },
        { id: 'arbooking', label: 'Do clients need to book dates, sessions, or appearances?', type: 'radio', options: YNU, full: true },
        { id: 'arship', label: 'Do you ship physical items?', type: 'radio', options: YNU },
        { id: 'arinventory', label: 'Number of products or editions you sell' },
        { sub: 'Rights and funding' },
        { id: 'arrights', label: 'Do you license your work or need usage terms for buyers?', type: 'radio', options: YNU, full: true },
        { id: 'arcopyright', label: 'Are any of your works registered with the U.S. Copyright Office?', type: 'radio', options: YNU, full: true },
        { id: 'argrants', label: 'Do you apply for arts grants, or plan a nonprofit program?', type: 'radio', options: YNU, full: true },
        { id: 'artools', label: 'Selling or booking tools you use now', type: 'textarea', full: true, help: 'Etsy, Shopify, Square, Eventbrite, Patreon, or others.' }
      ] },
      { key: 'ind-transport', heading: 'Module: Transportation', fields: [
        { sub: 'Operation' },
        { id: 'trtype', label: 'Type of service', type: 'checks', full: true, options: ['Freight or trucking', 'Pilot car or escort', 'Courier or last mile', 'Medical or lab courier', 'Passenger, rideshare, or medical transport', 'Moving', 'Towing', 'Port or TWIC work'] },
        { id: 'trfleet', label: 'Number of vehicles' },
        { id: 'trdrivers', label: 'Number of drivers, and whether they are employees or contractors' },
        { id: 'trarea', label: 'Service area', type: 'textarea', full: true },
        { id: 'trinterstate', label: 'Do you cross state lines?', type: 'radio', options: YNU },
        { id: 'trdot', label: 'Do you have USDOT or MC authority?', type: 'radio', options: ['Yes', 'No', 'Not required', 'Unsure'] },
        { sub: 'Jobs and dispatch' },
        { id: 'trjobs', label: 'How do jobs come in today?', type: 'checks', full: true, options: ['Phone or text', 'Email', 'Load boards', 'Brokers', 'Direct contracts', 'Website or app'] },
        { id: 'trfeatures', label: 'What should the platform handle?', type: 'checks', full: true, options: ['Dispatch board', 'Driver app', 'GPS tracking', 'Proof of delivery with photo or signature', 'Customer tracking links', 'Quotes and invoicing', 'Driver pay reports', 'Chain of custody records'] },
        { id: 'trpricing', label: 'How you price jobs', type: 'checks', full: true, options: ['Per mile', 'Per load', 'Per hour', 'Flat rate by zone', 'Contract rate'] },
        { id: 'trfactoring', label: 'Do you use a factoring company?', type: 'radio', options: YNU },
        { sub: 'Compliance tracking' },
        { id: 'trdocs', label: 'Documents the platform should track with expiration reminders', type: 'checks', full: true, options: ['Driver licenses and CDLs', 'Medical cards', 'Insurance certificates', 'Vehicle inspections', 'TWIC cards', 'HIPAA or bloodborne pathogen training', 'Permits'] },
        { id: 'trhipaa', label: 'Do you carry patient specimens or patient information?', type: 'radio', options: YNU, full: true }
      ] },
      { key: 'ind-realestate', heading: 'Module: Real Estate', fields: [
        { sub: 'Your business' },
        { id: 'reactivity', label: 'What you do', type: 'checks', full: true, options: ['Long-term rentals', 'Short-term rentals', 'Fix and flip', 'Wholesaling', 'Development', 'Property management for others', 'Brokerage or agent work', 'Commercial property'] },
        { id: 'recount', label: 'Number of properties owned or managed' },
        { id: 'remarkets', label: 'Markets or cities you work in' },
        { id: 'reentities', label: 'Which entities hold the properties?', type: 'textarea', full: true },
        { sub: 'Deals' },
        { id: 'resources', label: 'Where your deals come from', type: 'checks', full: true, options: ['MLS', 'Off-market lists', 'Direct mail', 'Skip tracing and calls', 'Wholesalers', 'Auctions'] },
        { id: 'reanalyze', label: 'What should the platform analyze?', type: 'checks', full: true, options: ['Purchase and rehab costs', 'Rent or short-term revenue estimates', 'Cash flow and return', 'Comparable sales', 'Owner outreach'] },
        { id: 'remls', label: 'Do you or a partner have MLS or IDX data access?', type: 'radio', options: YNU, full: true },
        { id: 'relicensed', label: 'Is a licensed agent or broker part of the business?', type: 'radio', options: YNU, full: true },
        { sub: 'Tenants, guests, and investors' },
        { id: 'retenant', label: 'Tenant or guest features needed', type: 'checks', full: true, options: ['Applications', 'Screening', 'Online rent payment', 'Maintenance requests', 'Guest messaging', 'Owner statements'] },
        { id: 'reinvestor', label: 'Do you raise money from investors for deals?', type: 'radio', options: YNU, full: true, help: 'Raising money from investors can involve securities law. NSC coordinates with your attorney.' },
        { id: 'retools', label: 'Software you use now', type: 'textarea', full: true, help: 'Property management, CRM, deal analyzer, or spreadsheets.' }
      ] },
      { key: 'ind-tech', heading: 'Module: Technology', fields: [
        { sub: 'Product' },
        { id: 'tktype', label: 'What you are building', type: 'checks', full: true, options: ['Software as a service', 'Mobile app', 'Marketplace', 'AI product', 'IT or managed services', 'Hardware or connected devices', 'Internal tool'] },
        { id: 'tkstage', label: 'Stage', type: 'select', options: ['Idea', 'Prototype', 'First version live', 'Paying customers', 'Scaling'] },
        { id: 'tkfeatures', label: 'Features the first release must have', type: 'textarea', full: true },
        { id: 'tkroles', label: 'User roles', type: 'textarea', full: true, help: 'Example: admin, customer, vendor.' },
        { id: 'tkpricing', label: 'How you charge for the product', type: 'select', options: ['Subscription', 'Usage based', 'One-time purchase', 'Free with paid upgrades', 'Not set yet'] },
        { sub: 'Code and accounts' },
        { id: 'tkcode', label: 'Is there existing code?', type: 'radio', options: YNU },
        { id: 'tkstack', label: 'If so, who built it and with what tools?', type: 'textarea', full: true },
        { id: 'tkaccounts', label: 'Accounts the business already owns', type: 'checks', full: true, options: ['GitHub', 'Vercel', 'AWS', 'Google Cloud', 'Supabase', 'Stripe', 'Apple or Google developer account', 'None yet'] },
        { sub: 'Governance' },
        { id: 'tkai', label: 'Does the product use AI models?', type: 'radio', options: YNU },
        { id: 'tkcompliance', label: 'Standards customers or investors will ask about', type: 'checks', full: true, options: ['SOC 2', 'HIPAA', 'PCI DSS', 'State privacy laws such as CCPA', 'GDPR', 'Unsure'] },
        { id: 'tkip', label: 'Has everyone who wrote code or designs signed an agreement assigning that work to the company?', type: 'radio', options: YNU, full: true },
        { id: 'tkfunding', label: 'Funding stage', type: 'select', options: ['Self-funded', 'Friends and family', 'Grant', 'Pre-seed or seed', 'Later stage'] }
      ] },
      { key: 'ind-other', heading: 'Module: Other Industry', note: 'NSC is building industry modules one at a time. Answer these, and NSC will cover the rest in your Discovery Assessment.', fields: [
        { id: 'otindustry', label: 'Your industry', full: true },
        { id: 'otcustomers', label: 'Who your customers are and how they buy from you', type: 'textarea', full: true },
        { id: 'otrules', label: 'Licenses, permits, or regulations your industry follows', type: 'textarea', full: true },
        { id: 'otexample', label: 'A platform or app in your industry you like, and why', type: 'textarea', full: true }
      ] }
    ] },
    { title: 'Scope', heading: 'Part C: Scope, timeline, and support', fields: [
      { id: 'tier', label: 'Build scope you are considering', type: 'radio', full: true, options: ['Launch: the core flow working end to end', 'Full: the core flow plus portals, dashboards, and billing', 'Not sure, recommend for me'] },
      { id: 'musthave', label: 'Must-haves for launch', type: 'textarea', full: true },
      { id: 'later', label: 'Features that can wait for a later phase', type: 'textarea', full: true },
      { id: 'launch', label: 'Target launch date', type: 'date' },
      { id: 'deadline', label: 'What depends on that date?', type: 'textarea', full: true, help: 'An event, a contract, a campaign, or a funding milestone.' },
      { id: 'support', label: 'Do you want NSC to maintain the platform after launch (Platform Support Plan)?', type: 'radio', options: YNU, full: true },
      { id: 'contentowner', label: 'Who on your team will update content after launch?' },
      { id: 'rush5', label: 'Do you need the build in under five business days?', type: 'radio', options: YN, full: true }
    ] },
    { title: 'Sign', heading: 'Document checklist and acknowledgment', fields: [
      { id: 'docsall', label: 'Documents you have and can send', type: 'checks', full: true, options: ['Logo files (transparent PNG or SVG)', 'Brand guide or color codes', 'Current forms, surveys, or spreadsheets the platform will replace', 'Price list or rate sheet', 'Screenshots of tools you use now', 'Contracts with the customers or partners the platform serves', 'Licenses, permits, or compliance documents'] },
      { note: 'Keep your documents until NSC sends your secure upload link. Do not email passwords, Social Security numbers, or full account numbers.' },
      { ack: true },
      { id: 'sig', label: 'Signature (type your full name)', req: true },
      { id: 'printed', label: 'Printed name', req: true },
      { id: 'sigtitle', label: 'Title' },
      { id: 'sigcompany', label: 'Company' },
      { id: 'sigdate', label: 'Date', type: 'date', req: true }
    ] },
    { title: 'Review', review: true }
  ];

  var ACK = [
    'The information in this form is accurate and complete to the best of my knowledge.',
    'Every platform engagement begins with the Discovery Assessment. The Platform Build is quoted in writing after Discovery, and new scope is quoted separately in writing.',
    'Payment is due with each invoice, and no work begins before payment. The Discovery Assessment invoice carries the Administrative Fee. For the Platform Build, the Administrative Fee is charged once, at the start of the build, as the setup fee. The Platform Support Plan carries its own monthly Administrative Fee.',
    'The business owns the hosting, database, domain, and payment accounts the platform runs on. Software subscriptions, messaging fees, and other third-party costs are paid by the business or passed through at cost.',
    'The platform pages, survey, routing rules, and guides NSC builds specifically for the business belong to the business once all fees for them are paid in full. NSC’s and Zytrion’s methods, frameworks, templates, and tools remain their property, as set out in Section 9 of the written engagement proposal.',
    'Legal review of consent language, official rules, contracts, or industry regulations is performed by a licensed attorney, billed at the attorney’s rate plus 10%.',
    'Fees for delivered work are non-refundable, fees for work not yet started are credited toward future NSC services for 12 months, and a chargeback made in error or in bad faith after delivery or approval is a material breach.',
    'I have read and agree to the NSC Terms of Use (norrilssignature.com/terms) and Privacy Policy (norrilssignature.com/privacy), version effective November 12, 2026.'
  ];

  var nav = document.getElementById('steps-nav');
  var body = document.getElementById('intake-body');
  var next = document.getElementById('intake-next');
  var back = document.getElementById('intake-back');
  var status = document.getElementById('intake-saved');
  var stepEls = [], tabEls = [], current = 0, last = STEPS.length - 1;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function control(f) {
    var id = 'in-' + f.id;
    var wrap, input;
    if (f.type === 'radio' || f.type === 'checks') {
      wrap = el('fieldset', 'field' + (f.full ? ' full' : ''));
      var lg = el('legend', null, f.label); if (f.req) lg.appendChild(el('span', 'req', ' required'));
      wrap.appendChild(lg);
      var ch = el('div', 'choices');
      if (f.req) ch.setAttribute('data-required', '1');
      f.options.forEach(function (o, i) {
        var l = el('label');
        var inp = document.createElement('input');
        inp.type = f.type === 'radio' ? 'radio' : 'checkbox';
        inp.name = f.label; inp.value = o; inp.id = id + '-' + i;
        if (f.keys) inp.setAttribute('data-key', f.keys[i]);
        l.appendChild(inp); l.appendChild(document.createTextNode(' ' + o));
        ch.appendChild(l);
      });
      wrap.appendChild(ch);
    } else {
      wrap = el('div', 'field' + (f.full || f.type === 'textarea' ? ' full' : ''));
      var lb = el('label', null, f.label); lb.htmlFor = id;
      if (f.req) lb.appendChild(el('span', 'req', ' required'));
      wrap.appendChild(lb);
      if (f.type === 'textarea') input = document.createElement('textarea');
      else if (f.type === 'select') {
        input = document.createElement('select');
        var o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Select one'; input.appendChild(o0);
        f.options.forEach(function (o) { var op = document.createElement('option'); op.textContent = o; input.appendChild(op); });
      } else { input = document.createElement('input'); input.type = f.type || 'text'; }
      input.id = id; input.name = f.label; if (f.req) input.required = true;
      if (f.id === 'name') input.autocomplete = 'name';
      if (f.type === 'email') input.autocomplete = 'email';
      if (f.type === 'tel') input.autocomplete = 'tel';
      wrap.appendChild(input);
    }
    if (f.help) wrap.appendChild(el('span', 'help', f.help));
    return wrap;
  }

  function renderFields(fields, container) {
    var grid = el('div', 'fields');
    fields.forEach(function (f) {
      if (f.sub) { grid.appendChild(el('h4', 'sub-head', f.sub)); return; }
      if (f.note) { grid.appendChild(el('p', 'field full form-note', f.note)); return; }
      if (f.ack) {
        var a = el('div', 'field full ack');
        a.appendChild(el('p', 'ack-lead', 'By signing below, I confirm that:'));
        var ol = el('ol', 'ack-list');
        ACK.forEach(function (t) { ol.appendChild(el('li', null, t)); });
        a.appendChild(ol);
        a.appendChild(el('p', 'ack-notice', 'Norrils Signature Consulting Inc. is not a law firm, a CPA firm, or a lender. NSC provides administrative document preparation, filing support, business support, and systems architecture only, and does not give legal advice. Legal services are provided only by a licensed attorney under a separate engagement.'));
        var ch = el('div', 'choices'); ch.setAttribute('data-required', '1');
        var l = el('label'); var inp = document.createElement('input'); inp.type = 'checkbox'; inp.id = 'in-ack'; inp.name = 'Acknowledgment'; inp.value = 'Agreed to all eight statements, including the Terms of Use and Privacy Policy effective November 12, 2026';
        l.appendChild(inp); l.appendChild(document.createTextNode(' I agree to the statements above.'));
        ch.appendChild(l); a.appendChild(ch);
        grid.appendChild(a); return;
      }
      grid.appendChild(control(f));
    });
    container.appendChild(grid);
  }

  STEPS.forEach(function (s, i) {
    var tab = el('button'); tab.type = 'button'; tab.setAttribute('role', 'listitem');
    tab.appendChild(el('span', 'num', pad(i + 1))); tab.appendChild(document.createTextNode(s.title));
    nav.appendChild(tab); tabEls.push(tab);
    var step = el('div', 'step'); step.hidden = i !== 0; step.setAttribute('data-title', s.title);
    if (!s.review) {
      step.appendChild(el('h3', null, s.heading));
      if (s.hint) step.appendChild(el('p', 'hint', s.hint));
    }
    if (s.fields) renderFields(s.fields, step);
    if (s.modules) {
      s.modules.forEach(function (m) {
        var mod = el('div', 'module'); mod.setAttribute('data-show-if', m.key);
        mod.appendChild(el('h3', 'module-head', m.heading));
        if (m.note) mod.appendChild(el('p', 'hint', m.note));
        renderFields(m.fields, mod);
        step.appendChild(mod);
      });
      step.appendChild(el('p', 'hint no-modules', 'Choose your industry in Step 2 to see the questions for your industry.'));
    }
    if (s.review) {
      step.appendChild(el('h3', null, 'Review and send'));
      step.appendChild(el('p', 'hint', 'Check your answers, then send them to NSC. You can edit any step from the tabs above.'));
      var rv = el('div', 'review');
      var pre = el('pre'); pre.id = 'intake-summary'; pre.tabIndex = 0; rv.appendChild(pre);
      var send = el('div', 'send');
      var a = el('a', 'btn', 'Email my intake to NSC'); a.id = 'intake-email'; a.href = 'mailto:services@norrilssignature.com';
      var c = el('button', 'btn btn-ghost', 'Copy my answers'); c.type = 'button'; c.id = 'intake-copy';
      send.appendChild(a); send.appendChild(c); rv.appendChild(send);
      rv.appendChild(el('p', 'send-note', 'Your email app opens with your answers filled in. If it does not open, copy your answers and email them to services@norrilssignature.com with the subject "Platform Intake."'));
      step.appendChild(rv);
    }
    body.appendChild(step); stepEls.push(step);
  });

  function checkedKeys() {
    var keys = {};
    form.querySelectorAll('input[data-key]:checked').forEach(function (i) { keys[i.getAttribute('data-key')] = true; });
    return keys;
  }
  function applyVisibility() {
    var keys = checkedKeys();
    var anyModule = false;
    form.querySelectorAll('[data-show-if]').forEach(function (n) {
      var on = !!keys[n.getAttribute('data-show-if')];
      n.hidden = !on;
      if (on && n.classList.contains('module')) anyModule = true;
    });
    var nm = form.querySelector('.no-modules'); if (nm) nm.hidden = anyModule;
  }
  function visible(node) {
    while (node && node !== form) {
      if (node.classList && node.classList.contains('step')) return true;
      if (node.hidden) return false;
      node = node.parentNode;
    }
    return true;
  }

  function save() {
    var data = {};
    form.querySelectorAll('input, select, textarea').forEach(function (e) {
      if (!e.id) return;
      data[e.id] = (e.type === 'checkbox' || e.type === 'radio') ? e.checked : e.value;
    });
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (err) {}
  }
  function load() {
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (err) {}
    if (!raw) return;
    try {
      var data = JSON.parse(raw);
      Object.keys(data).forEach(function (id) {
        var e = document.getElementById(id); if (!e) return;
        if (e.type === 'checkbox' || e.type === 'radio') e.checked = !!data[id]; else e.value = data[id];
      });
    } catch (err) {}
  }

  function clearErrors(step) {
    step.querySelectorAll('.field.invalid').forEach(function (f) { f.classList.remove('invalid'); });
    step.querySelectorAll('.err').forEach(function (e) { e.remove(); });
  }
  function flag(field, msg) { field.classList.add('invalid'); field.appendChild(el('span', 'err', msg)); }
  function validate(i) {
    var step = stepEls[i]; clearErrors(step);
    var firstBad = null;
    step.querySelectorAll('input[required], select[required], textarea[required]').forEach(function (e) {
      if (!visible(e)) return;
      var f = e.closest('.field'); var v = e.value.trim();
      var bad = !v;
      if (!bad && e.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      if (bad) { flag(f, e.type === 'email' && v ? 'Enter a valid email address.' : 'This field is required.'); if (!firstBad) firstBad = e; }
    });
    step.querySelectorAll('[data-required]').forEach(function (g) {
      if (!visible(g)) return;
      if (!g.querySelector('input:checked')) { var f = g.closest('.field'); flag(f, g.querySelector('input[type="radio"]') ? 'Please choose one to continue.' : 'Please check this box to continue.'); if (!firstBad) firstBad = g.querySelector('input'); }
    });
    if (firstBad) { firstBad.focus(); return false; }
    return true;
  }

  function valueOf(node, name) {
    var inputs = node.querySelectorAll('[name="' + name.replace(/"/g, '\\"') + '"]');
    if (!inputs.length) return '';
    var first = inputs[0];
    if (first.type === 'radio' || first.type === 'checkbox') {
      return Array.prototype.slice.call(inputs).filter(function (x) { return x.checked; }).map(function (x) { return x.value; }).join(', ');
    }
    if (first.type === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(first.value)) { var p = first.value.split('-'); return p[1] + '/' + p[2] + '/' + p[0]; }
    return first.value.trim();
  }
  function industryName() {
    var c = form.querySelector('input[data-key]:checked');
    return c ? c.value : '';
  }
  function buildSummary() {
    var lines = ['NSC PLATFORM INTAKE FORM', 'Industry: ' + (industryName() || 'Not selected'), 'Submitted ' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), ''];
    stepEls.slice(0, last).forEach(function (step, i) {
      var groups = [];
      var cur = { title: STEPS[i].heading, rows: [] };
      groups.push(cur);
      var seen = {};
      step.querySelectorAll('h3.module-head, input, select, textarea').forEach(function (n) {
        if (!visible(n)) return;
        if (n.tagName === 'H3') { cur = { title: n.textContent, rows: [] }; groups.push(cur); return; }
        var name = n.name; if (!name || seen[name]) return; seen[name] = true;
        var v = valueOf(n.closest('.fields') || step, name);
        if (v) cur.rows.push(name + (/[?.]$/.test(name) ? ' ' : ': ') + v);
      });
      groups.forEach(function (g) {
        if (!g.rows.length) return;
        lines.push(g.title.toUpperCase()); lines.push(g.rows.join('\n')); lines.push('');
      });
    });
    return lines.join('\n').trim();
  }

  function show(i) {
    current = i;
    applyVisibility();
    stepEls.forEach(function (s, n) { s.hidden = n !== i; });
    tabEls.forEach(function (t, n) { if (n === i) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current'); });
    back.hidden = i === 0;
    next.hidden = i === last;
    next.textContent = i === last - 1 ? 'Review my answers' : 'Continue';
    status.textContent = 'Step ' + (i + 1) + ' of ' + STEPS.length + (i > 0 ? ' · Saved on this device' : '');
    if (i === last) {
      var text = buildSummary();
      var pre = document.getElementById('intake-summary'); pre.textContent = text;
      var bodyText = text.length > 1700 ? text.slice(0, 1700) + '\n\n[Answers continue. Paste the copied answers here.]' : text;
      var biz = (document.getElementById('in-bizname').value || 'New client').trim();
      var ind = industryName();
      document.getElementById('intake-email').href = 'mailto:services@norrilssignature.com?subject=' + encodeURIComponent('Platform Intake: ' + biz + (ind ? ' (' + ind + ')' : '')) + '&body=' + encodeURIComponent(bodyText);
    }
  }
  function go(i) { show(i); if (form.scrollIntoView) form.scrollIntoView({ block: 'start' }); }

  next.addEventListener('click', function () {
    if (!validate(current)) return;
    tabEls[current].classList.add('done'); save(); go(current + 1);
  });
  back.addEventListener('click', function () { go(current - 1); });
  tabEls.forEach(function (t, n) {
    t.addEventListener('click', function () {
      for (var k = current; k < n; k++) { if (!validate(k)) { show(k); return; } tabEls[k].classList.add('done'); }
      save(); go(n);
    });
  });
  form.addEventListener('input', save);
  form.addEventListener('change', function () { applyVisibility(); save(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  var copyBtn = document.getElementById('intake-copy');
  function copyText() {
    var pre = document.getElementById('intake-summary');
    var reset = function (t) { copyBtn.textContent = t; setTimeout(function () { copyBtn.textContent = 'Copy my answers'; }, 2000); };
    var fallback = function () { var r = document.createRange(); r.selectNodeContents(pre); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); reset('Selected, press copy'); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pre.textContent).then(function () { reset('Copied'); }, fallback);
      else fallback();
    } catch (err) { fallback(); }
  }
  copyBtn.addEventListener('click', copyText);
  document.getElementById('intake-email').addEventListener('click', function () {
    if (document.getElementById('intake-summary').textContent.length > 1700) copyText();
  });

  load();
  show(0);
})();
