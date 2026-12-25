create table if not exists public.aman_crm_usage(
  user_id bigint not null,
  day date not null,
  seconds integer not null default 0,
  primary key (user_id, day)
);
alter table public.aman_crm_usage enable row level security;
revoke all on public.aman_crm_usage from anon, authenticated;

create or replace function public.aman_crm_heartbeat(p_token text, p_seconds integer)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; s int;
begin
  me := public.aman_crm_auth(p_token);
  s := greatest(0, least(coalesce(p_seconds,30), 120));
  insert into public.aman_crm_usage(user_id,day,seconds) values (me.id, current_date, s)
    on conflict (user_id,day) do update set seconds = public.aman_crm_usage.seconds + excluded.seconds;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.aman_crm_usage_report(p_token text, p_days integer)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; res jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin']);
  select coalesce(jsonb_agg(x order by x.week_seconds desc),'[]'::jsonb) into res from (
    select u.id, u.name, u.role,
      coalesce(sum(case when g.day=current_date then g.seconds else 0 end),0) as today_seconds,
      coalesce(sum(g.seconds),0) as week_seconds,
      coalesce(sum(case when g.day=current_date - 1 then g.seconds else 0 end),0) as yesterday_seconds
    from public.aman_crm_users u
    left join public.aman_crm_usage g on g.user_id=u.id and g.day > current_date - greatest(1,least(coalesce(p_days,7),60))
    where u.role in ('admin','sales') and u.status='approved'
    group by u.id,u.name,u.role
  ) x;
  return res;
end $$;

grant execute on function public.aman_crm_heartbeat(text,integer) to anon, authenticated;
grant execute on function public.aman_crm_usage_report(text,integer) to anon, authenticated;
