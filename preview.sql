begin;
create schema if not exists bu_private;
revoke all on schema bu_private from public, anon, authenticated;
create table if not exists bu_private.access (
  slot int primary key check (slot=1),
  digest text not null check(length(digest)=64),
  admin_id uuid references auth.users(id) on delete set null
);
revoke all on bu_private.access from public,anon,authenticated;
create or replace function bu_private.trusted(is_admin boolean)
returns boolean language sql stable security definer set search_path='' as $$
  select exists (
    select 1 from bu_private.access a where a.slot=1
    and a.digest=encode(sha256(convert_to(nullif(current_setting('request.headers',true),'')::jsonb->>'x-bu-server','UTF8')),'hex')
    and (not is_admin or (auth.uid()=a.admin_id and exists(
      select 1 from auth.users u where u.id=a.admin_id and u.email_confirmed_at is not null
    )))
  )
$$;
revoke all on function bu_private.trusted(boolean) from public;
grant usage on schema bu_private to anon,authenticated;
grant execute on function bu_private.trusted(boolean) to anon,authenticated;
create or replace function public.bu_admin()
returns boolean language sql stable security invoker set search_path='' as $$
 select bu_private.trusted(true)
$$;
create or replace function public.bu_server_consume(p_bucket text,p_limit int)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not bu_private.trusted(false) then raise insufficient_privilege; end if;
 return public.bu_consume(p_bucket,p_limit);
end $$;
create or replace function public.bu_admin_pay(p_id uuid,p_expected int,p_amount int,p_ref text)
returns text language plpgsql security definer set search_path='' as $$
begin
 if not bu_private.trusted(true) then raise insufficient_privilege; end if;
 return public.bu_pay(p_id,p_expected,p_amount,p_ref);
end $$;
revoke execute on function public.bu_admin(),public.bu_admin_pay(uuid,int,int,text),public.bu_server_consume(text,int) from public,anon,authenticated;
grant execute on function public.bu_admin(),public.bu_admin_pay(uuid,int,int,text) to authenticated;
grant execute on function public.bu_server_consume(text,int) to anon;
grant select on public.bu_settings to anon;
grant insert(id,summary,price) on public.bu_orders to anon;
grant insert(event,item,source) on public.bu_metrics to anon;
grant select on public.bu_orders,public.bu_metrics,public.bu_settings to authenticated;
grant insert(summary,price) on public.bu_orders to authenticated;
grant update(status,notes,revisions) on public.bu_orders to authenticated;
grant insert,update on public.bu_settings to authenticated;
drop policy if exists bu_catalog on public.bu_settings;
create policy bu_catalog on public.bu_settings for select to anon using(id='plans' and (select bu_private.trusted(false)));
drop policy if exists bu_requests on public.bu_orders;
create policy bu_requests on public.bu_orders for insert to anon with check((select bu_private.trusted(false)));
drop policy if exists bu_events on public.bu_metrics;
create policy bu_events on public.bu_metrics for insert to anon with check((select bu_private.trusted(false)));
do $$ declare t text; begin
 foreach t in array array['bu_settings','bu_metrics','bu_orders'] loop
 execute format('drop policy if exists bu_operator on public.%I',t);
 execute format('create policy bu_operator on public.%I for all to authenticated using ((select bu_private.trusted(true))) with check ((select bu_private.trusted(true)))',t);
 end loop;
end $$;
commit;
