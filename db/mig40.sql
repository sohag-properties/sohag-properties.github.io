-- mig40: عدّاد زوار مجهول (صفر بيانات شخصية) + تقرير الأرقام
create table if not exists public.aman_crm_visits (
  id   bigserial primary key,
  at   timestamptz not null default now(),
  sid  text not null,        -- معرّف عشوائي في متصفح الزائر — مش مربوط بأي بيانات
  ref  text,                 -- الصفحة اللي جيت منها
  page text
);
create index if not exists aman_crm_visits_at on public.aman_crm_visits(at);

create or replace function public.aman_crm_visit(p_sid text, p_ref text default null, p_page text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
begin
  if coalesce(btrim(p_sid),'') = '' then return jsonb_build_object('ok',false); end if;
  insert into public.aman_crm_visits(sid, ref, page)
  values (left(btrim(p_sid),64), left(coalesce(p_ref,''),200), left(coalesce(p_page,''),200));
  return jsonb_build_object('ok',true);
exception when others then return jsonb_build_object('ok',false);
end $f$;

create or replace function public.aman_crm_stats(p_token text, p_from date default null, p_to date default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; d0 date; d1 date; r jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  d1 := coalesce(p_to, (now() at time zone 'Africa/Cairo')::date);
  d0 := coalesce(p_from, d1 - 29);
  select jsonb_build_object(
    'from', to_char(d0,'YYYY-MM-DD'), 'to', to_char(d1,'YYYY-MM-DD'),
    'users', jsonb_build_object(
       'total', (select count(*) from public.aman_crm_users where status='approved'),
       'pending', (select count(*) from public.aman_crm_users where status='pending'),
       'new', (select count(*) from public.aman_crm_users where created_at::date between d0 and d1),
       'by_role', coalesce((select jsonb_object_agg(role, c) from (
            select role, count(*) c from public.aman_crm_users where status='approved' group by role) q),'{}'::jsonb)
    ),
    'clients', jsonb_build_object(
       'accounts', (select count(*) from public.aman_crm_users where role='client' and status='approved'),
       'linked', (select count(*) from public.aman_crm_clients where user_id is not null),
       'files', (select count(*) from public.aman_crm_clients),
       'new', (select count(*) from public.aman_crm_clients where created_at::date between d0 and d1)
    ),
    'visitors', jsonb_build_object(
       'visits', (select count(*) from public.aman_crm_visits where at::date between d0 and d1),
       'unique', (select count(distinct sid) from public.aman_crm_visits where at::date between d0 and d1),
       'today', (select count(distinct sid) from public.aman_crm_visits where at::date = (now() at time zone 'Africa/Cairo')::date),
       'days', coalesce((select jsonb_agg(jsonb_build_object('d',to_char(x.d,'YYYY-MM-DD'),'v',x.v,'u',x.u) order by x.d)
                from (select at::date d, count(*) v, count(distinct sid) u from public.aman_crm_visits
                      where at::date between d0 and d1 group by 1) x),'[]'::jsonb)
    )
  ) into r;
  return r;
end $f$;

notify pgrst, 'reload schema';
