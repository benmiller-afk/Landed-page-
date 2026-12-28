create table if not exists app_settings (
  name text primary key,
  value text not null,
  created_at timestamptz not null default now()
);

create table if not exists visits (
  id uuid primary key,
  created_at timestamptz not null default now(),
  page_slug text not null,
  path text not null,
  visitor_id text,
  channel text not null default '',
  campaign text not null default '',
  post text not null default ''
);

create index if not exists visits_created_at_idx on visits (created_at desc);
create index if not exists visits_page_slug_idx on visits (page_slug);
create index if not exists visits_campaign_idx on visits (campaign, post);

create table if not exists submissions (
  id uuid primary key,
  created_at timestamptz not null default now(),
  page_slug text not null,
  form_type text not null,
  full_name text not null,
  company text not null default '',
  email text not null,
  business_owner text not null default '',
  consultants text not null default '',
  revenue_band text not null default '',
  currency text not null default '',
  qualification text not null,
  channel text not null default '',
  campaign text not null default '',
  post text not null default '',
  visitor_id text,
  sheets_status text not null default 'skipped'
);

create index if not exists submissions_created_at_idx on submissions (created_at desc);
create index if not exists submissions_page_slug_idx on submissions (page_slug);
create index if not exists submissions_email_idx on submissions (email);
create index if not exists submissions_qualification_idx on submissions (qualification);

create table if not exists rate_events (
  id bigserial primary key,
  bucket text not null,
  created_at timestamptz not null default now()
);

create index if not exists rate_events_bucket_created_idx on rate_events (bucket, created_at desc);
