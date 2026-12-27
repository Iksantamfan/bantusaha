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

-- Only the server can write payment receipts or consume public request quotas.
create table if not exists public.bu_limits (
  bucket text primary key, expires timestamptz not null, hits int not null
);
alter table public.bu_limits enable row level security;
revoke all on public.bu_limits from public, anon, authenticated;
grant select, insert, update, delete on public.bu_limits to service_role;
create index if not exists bu_limits_expires on public.bu_limits(expires);
create index if not exists bu_orders_latest on public.bu_orders(created_at desc);
create index if not exists bu_metrics_latest on public.bu_metrics(created_at desc);

create or replace function public.bu_consume(p_bucket text, p_limit int)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare n int;
begin
  delete from public.bu_limits where expires <= now();
  insert into public.bu_limits as l(bucket,expires,hits)
  values(p_bucket, now()+interval '10 minutes',1)
  on conflict(bucket) do update set hits=l.hits+1
  returning hits into n;
  return n<=p_limit;
end $$;

create or replace function public.bu_pay(p_id uuid,p_expected int,p_amount int,p_ref text)
returns text language plpgsql security invoker set search_path = '' as $$
declare r public.bu_orders%rowtype;
begin
  select * into r from public.bu_orders where id=p_id for update;
  if not found or nullif(trim(p_ref),'') is null then return 'invalid'; end if;
  if r.history @> jsonb_build_array(jsonb_build_object('ref',p_ref)) then
    if r.history @> jsonb_build_array(jsonb_build_object('ref',p_ref,'amount',p_amount))
    then return 'duplicate'; end if;
    return 'invalid';
  end if;
  if r.status='Batal' or r.paid is distinct from p_expected or r.price=r.paid
    or p_amount is distinct from (case when r.paid=0 then ceil(r.price/2.0)::int else r.price-r.paid end)
  then return 'conflict'; end if;
  update public.bu_orders set paid=paid+p_amount,
    history=history || jsonb_build_array(jsonb_build_object('ref',p_ref,'amount',p_amount,'date',now()))
    where id=p_id;
  return 'recorded';
end $$;
revoke execute on function public.bu_consume(text,int), public.bu_pay(uuid,int,int,text) from public,anon,authenticated;
grant execute on function public.bu_consume(text,int), public.bu_pay(uuid,int,int,text) to service_role;
