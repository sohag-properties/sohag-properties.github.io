begin;
create table if not exists public.aman_crm_presence(
  user_id bigint primary key references public.aman_crm_users(id) on delete cascade,
  last_pulse timestamptz not null default now(),
  platform text
);
alter table public.aman_crm_presence enable row level security;
revoke all on public.aman_crm_presence from anon,authenticated;

create or replace function public.aman_crm_presence_pulse(p_token text, p_platform text default 'web')
returns jsonb language plpgsql security definer set search_path=public as $$
declare me public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token);
  if me.id is null then raise exception 'الجلسة مش صالحة' using errcode='42501'; end if;
  if me.status is distinct from 'approved' then raise exception 'الحساب مش نشط' using errcode='42501'; end if;
  insert into public.aman_crm_presence(user_id,last_pulse,platform)
  values (me.id, now(), nullif(btrim(coalesce(p_platform,'')),''))
  on conflict (user_id) do update set last_pulse=now(), platform=excluded.platform;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.aman_crm_employees(p_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare me public.aman_crm_users; res jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  select coalesce(jsonb_agg(x order by x.name),'[]'::jsonb) into res from (
    select u.id, u.name, u.role, u.status, u.phone, u.office, coalesce(u.is_gm,false) as is_gm,
      coalesce(p.last_pulse, (select max(s.last_seen) from public.aman_crm_sessions s where s.user_id=u.id)) as last_seen,
      coalesce(p.last_pulse > now()-interval '3 minutes', false) as online,
      a.check_in, a.check_out, a.in_lat, a.in_lon, a.in_dist,
      (select jsonb_build_object('at',t.at,'lat',t.lat,'lon',t.lon,'dist',t.dist,'kind',t.kind)
         from public.aman_crm_track t where t.user_id=u.id order by t.at desc limit 1) as last_pos,
      (select count(*) from public.aman_crm_clients c where c.owner_id=u.id) as clients_n,
      (select count(distinct m.to_user) from public.aman_crm_msgs m where m.from_user=u.id and m.created_at >= current_date) as msgs_today,
      (select count(*) from public.aman_crm_appts ap where ap.sales_id=u.id and ap.at >= current_date) as appts_today
    from public.aman_crm_users u
    left join public.aman_crm_presence p on p.user_id=u.id
    left join public.aman_crm_attendance a on a.user_id=u.id and a.work_date=current_date
    where u.status in ('approved','pending')
      and u.role in ('admin','general_manager','sales_manager','sales','accountant')
  ) x;
  return jsonb_build_object('items',res);
end $$;

create or replace function public.aman_crm_devices_list(p_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare me public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token, array['admin','general_manager','sales_manager']);
  return jsonb_build_object('items', coalesce((select jsonb_agg(jsonb_build_object(
     'id',d.id,'name',u.name,'username',u.username,'role',u.role,'platform',d.platform,'app',d.app,'model',d.model,
     'first_seen',to_char(d.created_at at time zone 'Africa/Cairo','DD/MM/YYYY')||' · '||to_char(d.created_at at time zone 'Africa/Cairo','HH24:MI'),
     'last_seen',to_char(coalesce(p.last_pulse,d.last_seen) at time zone 'Africa/Cairo','DD/MM/YYYY')||' · '||to_char(coalesce(p.last_pulse,d.last_seen) at time zone 'Africa/Cairo','HH24:MI'),
     'online', coalesce(p.last_pulse > now()-interval '3 minutes', false)) order by coalesce(p.last_pulse,d.last_seen) desc)
   from public.aman_crm_devices d join public.aman_crm_users u on u.id=d.user_id
   left join public.aman_crm_presence p on p.user_id=d.user_id
   where u.role in ('sales','admin','general_manager','sales_manager')),'[]'::jsonb));
end $$;

revoke all on function public.aman_crm_presence_pulse(text,text) from public;
grant execute on function public.aman_crm_presence_pulse(text,text) to anon,authenticated;
commit;
