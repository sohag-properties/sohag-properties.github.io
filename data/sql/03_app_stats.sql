-- 1211: عدّاد الزوار والتحميلات — مصدر بيانات حقيقي (تقديري)
-- الجدول بيسجل فتح واحد لكل جهاز في اليوم، وأول فتح لكل جهاز.
create table if not exists public.app_events (
  kind  text not null check (kind in ('open','first_open')),
  dev_id text not null,
  day   date not null default ((now() at time zone 'utc')::date),
  ts    timestamptz not null default now(),
  primary key (kind, dev_id, day)
);
alter table public.app_events enable row level security;

drop policy if exists "app_events_insert" on public.app_events;
create policy "app_events_insert" on public.app_events
  for insert to anon, authenticated with check (true);

create or replace function public.app_touch(p_dev text, p_kind text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if p_dev is null or length(p_dev) < 6 then return; end if;
  if p_kind not in ('open','first_open') then return; end if;
  insert into public.app_events(kind, dev_id) values (p_kind, p_dev)
  on conflict (kind, dev_id, day) do nothing;
end $$;

create or replace function public.app_stats()
returns jsonb language sql security definer stable set search_path = public, extensions as $$
  select jsonb_build_object(
    'visitors', (select count(distinct dev_id) from public.app_events),
    'installs', (select count(distinct dev_id) from public.app_events where kind = 'first_open'),
    'today',    (select count(distinct dev_id) from public.app_events where day = ((now() at time zone 'utc')::date)),
    'opens',    (select count(*) from public.app_events where kind = 'open')
  );
$$;

grant execute on function public.app_touch(text, text) to anon, authenticated;
grant execute on function public.app_stats() to anon, authenticated;
