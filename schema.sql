create table if not exists public.bu_orders (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz default now(),
 summary text not null, price integer not null check(price>=500000),
 status text not null default 'Permintaan', paid integer not null default 0,
 notes text default '', revisions integer default 0, history jsonb default '[]',
 check(paid between 0 and price)
);
create table if not exists public.bu_metrics (
 id bigint generated always as identity primary key, created_at timestamptz default now(), event text, item text, source text
);
create table if not exists public.bu_settings (id text primary key, value jsonb not null);
alter table public.bu_settings enable row level security;
alter table public.bu_orders enable row level security;
alter table public.bu_metrics enable row level security;
revoke all on public.bu_settings,public.bu_orders,public.bu_metrics from anon,authenticated;
grant all on public.bu_settings,public.bu_orders,public.bu_metrics to service_role;
