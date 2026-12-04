-- NSC Clients: Norrils Signature Consulting client records, in NSC's own
-- Supabase project. Applied to the live database on December 4, 2026.
-- Access: server only. The website's Pages Functions read and write with the
-- service role key; visitors and signed-in Supabase users get nothing.

create table if not exists public.nsc_clients (
  id uuid primary key default gen_random_uuid(),
  client_number bigint generated always as identity,
  business text not null check (length(trim(business)) between 1 and 200),
  contact_name text check (contact_name is null or length(contact_name) <= 200),
  email text not null check (length(email) between 3 and 200),
  phone text check (phone is null or length(phone) <= 40),
  entity_type text check (entity_type is null or length(entity_type) <= 60),
  state_of_formation text check (state_of_formation is null or length(state_of_formation) <= 100),
  services text[] not null default '{}',
  cert_targets text[] not null default '{}',
  cert_status text check (cert_status is null or length(cert_status) <= 60),
  deadline date,
  source text not null default 'website' check (length(source) <= 40),
  referred_by text check (referred_by is null or length(referred_by) <= 300),
  rush_requested boolean not null default false,
  status text not null default 'new_intake' check (status in (
    'new_intake', 'discovery_booked', 'discovery_paid', 'package_audit', 'remediation',
    'application_submitted', 'certified', 'engagement_active', 'complete', 'not_moving_forward'
  )),
  retainer_paid boolean not null default false,
  next_step text check (next_step is null or length(next_step) <= 1000),
  notes text check (notes is null or length(notes) <= 10000),
  intake_count integer not null default 1,
  first_intake_at timestamptz not null default now(),
  last_intake_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists nsc_clients_business_email_key on public.nsc_clients (lower(email), lower(business));
create index if not exists nsc_clients_status_idx on public.nsc_clients (status, last_intake_at desc);

create table if not exists public.nsc_intakes (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.nsc_clients (id) on delete cascade,
  source text check (source is null or length(source) <= 40),
  summary text not null check (length(summary) <= 150000),
  payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now()
);

create index if not exists nsc_intakes_client_idx on public.nsc_intakes (client_id, received_at desc);

alter table public.nsc_clients enable row level security;
alter table public.nsc_intakes enable row level security;
create policy "nsc_clients_server_only" on public.nsc_clients for all to anon, authenticated using (false) with check (false);
create policy "nsc_intakes_server_only" on public.nsc_intakes for all to anon, authenticated using (false) with check (false);

revoke all on public.nsc_clients from anon, authenticated;
revoke all on public.nsc_intakes from anon, authenticated;
grant all on public.nsc_clients to service_role;
grant all on public.nsc_intakes to service_role;
