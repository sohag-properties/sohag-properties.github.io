-- mig33: الحضور التلقائي بالنطاق — جلسات دخول/خروج + إعادة حساب اليوم + تقرير شهري

create table if not exists public.aman_crm_att_sessions(
  id bigserial primary key,
  user_id bigint not null,
  work_date date not null,
  enter_at timestamptz not null,
  exit_at timestamptz,
  enter_dist numeric,
  exit_dist numeric,
  auto boolean not null default true,
  note text
);
alter table public.aman_crm_att_sessions enable row level security;
create index if not exists aman_crm_att_sessions_user_day on public.aman_crm_att_sessions(user_id, work_date);
create index if not exists aman_crm_att_sessions_open on public.aman_crm_att_sessions(user_id) where exit_at is null;

create table if not exists public.aman_crm_att_state(
  user_id bigint primary key,
  last_inside boolean,
  last_at timestamptz,
  outside_since timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.aman_crm_att_state enable row level security;

-- مواعيد العمل (قابلة للتعديل من إعدادات الشركة)
insert into public.aman_crm_config(key,value) values ('work_start','09:00') on conflict (key) do nothing;
insert into public.aman_crm_config(key,value) values ('work_end','18:00') on conflict (key) do nothing;

-- إعادة حساب ملخص اليوم من الجلسات
create or replace function public.aman_crm_att_rollup(p_user bigint, p_day date)
returns void language plpgsql security definer set search_path to 'public' as $f$
declare first_in timestamptz; last_out timestamptz; total interval; fin numeric; fout numeric; has_open boolean;
begin
  select min(enter_at), max(exit_at), coalesce(sum(coalesce(exit_at, now()) - enter_at), interval '0'),
         bool_or(exit_at is null)
    into first_in, last_out, total, has_open
    from public.aman_crm_att_sessions where user_id=p_user and work_date=p_day;
  select enter_dist into fin from public.aman_crm_att_sessions where user_id=p_user and work_date=p_day order by enter_at limit 1;
  select exit_dist into fout from public.aman_crm_att_sessions where user_id=p_user and work_date=p_day and exit_at is not null order by exit_at desc limit 1;
  if first_in is null then
    delete from public.aman_crm_attendance where user_id=p_user and work_date=p_day;
    return;
  end if;
  insert into public.aman_crm_attendance(user_id,work_date,check_in,check_out,in_dist,out_dist)
  values (p_user,p_day,first_in,last_out,fin,fout)
  on conflict (user_id,work_date) do update
    set check_in=excluded.check_in, check_out=excluded.check_out, in_dist=excluded.in_dist, out_dist=excluded.out_dist;
end $f$;

-- تقييم قراءة موقع واحدة (قلب المنطق) — قابلة للاختبار بوقت محدد
create or replace function public.aman_crm_att_eval(p_user bigint, p_at timestamptz, p_lat numeric, p_lon numeric, p_dist numeric)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare g public.aman_crm_geo; st public.aman_crm_att_state; inside boolean; open_s public.aman_crm_att_sessions;
begin
  select * into g from public.aman_crm_geo order by id limit 1;
  inside := p_dist <= g.radius_m;

  select * into st from public.aman_crm_att_state where user_id=p_user;
  if st.user_id is null then
    insert into public.aman_crm_att_state(user_id,last_inside,last_at,outside_since)
    values (p_user, inside, p_at, case when inside then null else p_at end);
    select * into st from public.aman_crm_att_state where user_id=p_user;
  end if;

  select * into open_s from public.aman_crm_att_sessions
   where user_id=p_user and exit_at is null order by id desc limit 1;

  if inside then
    if open_s.id is null then
      insert into public.aman_crm_att_sessions(user_id,work_date,enter_at,enter_dist,auto)
      values (p_user, p_at::date, p_at, p_dist, true);
    end if;
    update public.aman_crm_att_state set last_inside=true, last_at=p_at, outside_since=null, updated_at=now() where user_id=p_user;
  else
    if st.outside_since is null then
      update public.aman_crm_att_state set outside_since=p_at, last_inside=false, last_at=p_at, updated_at=now() where user_id=p_user;
      st.outside_since := p_at;
    else
      update public.aman_crm_att_state set last_inside=false, last_at=p_at, updated_at=now() where user_id=p_user;
    end if;
    -- يقفل الجلسة بعد ١٠ دقايق خروج متصلة، وبيتسجل وقت أول خروج
    if open_s.id is not null and p_at - st.outside_since >= interval '10 minutes' then
      update public.aman_crm_att_sessions set exit_at=st.outside_since, exit_dist=p_dist where id=open_s.id;
    end if;
  end if;

  -- شيل الجلسات الأقصر من ٣ دقايق
  delete from public.aman_crm_att_sessions
   where user_id=p_user and exit_at is not null and exit_at - enter_at < interval '3 minutes';

  perform public.aman_crm_att_rollup(p_user, p_at::date);
  return jsonb_build_object('inside',inside,'dist',p_dist,'radius',g.radius_m);
end $f$;

-- نبضة الموقع من التطبيق: بتسجل النقطة وبتقيّم الدخول/الخروج
create or replace function public.aman_crm_att_ping(p_token text, p_lat numeric, p_lon numeric, p_acc numeric DEFAULT NULL)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; g public.aman_crm_geo; d numeric; lastat timestamptz; r jsonb;
begin
  me := public.aman_crm_auth(p_token);
  select * into g from public.aman_crm_geo order by id limit 1;
  if p_lat is null or p_lon is null then raise exception 'مفيش إحداثيات'; end if;
  d := round(public.aman_crm_dist(p_lat,p_lon,g.lat,g.lon));
  select max(at) into lastat from public.aman_crm_track where user_id=me.id;
  if lastat is not null and now()-lastat < interval '60 seconds' then
    return jsonb_build_object('ok',true,'skipped',true);
  end if;
  insert into public.aman_crm_track(user_id,lat,lon,acc,dist,kind) values (me.id,p_lat,p_lon,p_acc,d,'ping');
  r := public.aman_crm_att_eval(me.id, now(), p_lat, p_lon, d);
  return jsonb_build_object('ok',true) || r;
end $f$;

-- التسجيل اليدوي بقى بيدخل/بيخرج جلسة برضه
create or replace function public.aman_crm_att_punch(p_token text, p_kind text, p_lat numeric, p_lon numeric, p_acc numeric DEFAULT NULL)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; g public.aman_crm_geo; d numeric; open_s public.aman_crm_att_sessions;
begin
  me := public.aman_crm_auth(p_token);
  select * into g from public.aman_crm_geo order by id limit 1;
  if p_kind not in ('in','out') then raise exception 'نوع التسجيل غير معروف'; end if;
  if p_lat is null or p_lon is null then raise exception 'لازم تسمح للمتصفح يعرف مكانك الأول'; end if;
  d := round(public.aman_crm_dist(p_lat,p_lon,g.lat,g.lon));
  if d > g.radius_m then
    raise exception 'أنت برّه نطاق المكتب — المسافة % م والمسموح % م. سجّل وأنت جوّه المكتب.', d, g.radius_m;
  end if;
  select * into open_s from public.aman_crm_att_sessions where user_id=me.id and exit_at is null order by id desc limit 1;
  if p_kind='in' then
    if open_s.id is not null then raise exception 'حضرتك مسجّل حضور بالفعل'; end if;
    insert into public.aman_crm_att_sessions(user_id,work_date,enter_at,enter_dist,auto)
    values (me.id, now()::date, now(), d, false);
    insert into public.aman_crm_track(user_id,lat,lon,acc,dist,kind) values (me.id,p_lat,p_lon,p_acc,d,'check_in');
  else
    if open_s.id is null then raise exception 'مفيش حضور مفتوح النهارده'; end if;
    update public.aman_crm_att_sessions set exit_at=now(), exit_dist=d where id=open_s.id;
    insert into public.aman_crm_track(user_id,lat,lon,acc,dist,kind) values (me.id,p_lat,p_lon,p_acc,d,'check_out');
  end if;
  perform public.aman_crm_att_rollup(me.id, now()::date);
  return jsonb_build_object('ok',true,'msg',case when p_kind='in' then 'تم تسجيل الحضور — المسافة من المكتب '||d||' م'
                                                 else 'تم تسجيل الانصراف — المسافة من المكتب '||d||' م' end);
end $f$;

-- شاشة الموظف: جلسات اليوم + مواعيد العمل
create or replace function public.aman_crm_att_me(p_token text, p_lat numeric DEFAULT NULL, p_lon numeric DEFAULT NULL)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; g public.aman_crm_geo; d numeric; att public.aman_crm_attendance;
begin
  me := public.aman_crm_auth(p_token);
  select * into g from public.aman_crm_geo order by id limit 1;
  if p_lat is not null and p_lon is not null then d := round(public.aman_crm_dist(p_lat,p_lon,g.lat,g.lon)); end if;
  select * into att from public.aman_crm_attendance where user_id=me.id and work_date=current_date;
  return jsonb_build_object(
    'office', g.label, 'radius', g.radius_m, 'dist', d,
    'inside', case when d is null then null else d<=g.radius_m end,
    'work_start', coalesce((select value from public.aman_crm_config where key='work_start'),'09:00'),
    'work_end', coalesce((select value from public.aman_crm_config where key='work_end'),'18:00'),
    'today', case when att.id is null then null else jsonb_build_object(
       'in', to_char(att.check_in at time zone 'Africa/Cairo','HH24:MI'),
       'out', case when att.check_out is null then null else to_char(att.check_out at time zone 'Africa/Cairo','HH24:MI') end,
       'hours', case when att.check_in is not null then
          round((select coalesce(sum(extract(epoch from (coalesce(s.exit_at,now())-s.enter_at))),0)
                 from public.aman_crm_att_sessions s where s.user_id=me.id and s.work_date=current_date)/3600.0,2) end,
       'in_dist', att.in_dist, 'out_dist', att.out_dist) end,
    'sessions', coalesce((select jsonb_agg(jsonb_build_object(
        'in', to_char(s.enter_at at time zone 'Africa/Cairo','HH24:MI'),
        'out', case when s.exit_at is null then null else to_char(s.exit_at at time zone 'Africa/Cairo','HH24:MI') end,
        'auto', s.auto,
        'mins', round(coalesce(extract(epoch from (coalesce(s.exit_at,now())-s.enter_at))/60,0))) order by s.enter_at)
      from public.aman_crm_att_sessions s where s.user_id=me.id and s.work_date=current_date),'[]'::jsonb),
    'days', coalesce((select jsonb_agg(jsonb_build_object('d',to_char(a.work_date,'YYYY-MM-DD'),
        'in',to_char(a.check_in at time zone 'Africa/Cairo','HH24:MI'),
        'out',case when a.check_out is null then null else to_char(a.check_out at time zone 'Africa/Cairo','HH24:MI') end,
        'hours', round((select coalesce(sum(extract(epoch from (coalesce(s2.exit_at,a.check_out,now())-s2.enter_at))),0)
                        from public.aman_crm_att_sessions s2 where s2.user_id=me.id and s2.work_date=a.work_date)/3600.0,2))
      order by a.work_date desc) from public.aman_crm_attendance a where a.user_id=me.id and a.work_date>=current_date-7),'[]'::jsonb),
    'leaves', coalesce((select jsonb_agg(jsonb_build_object('id',l.id,'from',to_char(l.from_date,'YYYY-MM-DD'),
        'to',to_char(l.to_date,'YYYY-MM-DD'),'kind',l.kind,'reason',l.reason,'status',l.status) order by l.id desc)
      from public.aman_crm_leaves l where l.user_id=me.id),'[]'::jsonb));
end $f$;

-- تقرير المحاسب الشهري
create or replace function public.aman_crm_att_month(p_token text, p_year int, p_month int)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; ws text; we text; d0 date; d1 date; res jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  ws := coalesce((select value from public.aman_crm_config where key='work_start'),'09:00');
  we := coalesce((select value from public.aman_crm_config where key='work_end'),'18:00');
  d0 := make_date(p_year,p_month,1);
  d1 := (d0 + interval '1 month - 1 day')::date;
  select coalesce(jsonb_agg(row order by row->>'name'),'[]'::jsonb) into res from (
    select jsonb_build_object(
      'user_id', u.id, 'name', u.name, 'role', u.role,
      'days_present', coalesce(c.present,0),
      'days_absent', coalesce(c.absent,0),
      'days_review', coalesce(c.review,0),
      'days_leave', coalesce(c.leave_days,0),
      'hours', coalesce(c.hours,0),
      'late_min', coalesce(c.late_min,0),
      'early_min', coalesce(c.early_min,0),
      'days', coalesce(c.days,'[]'::jsonb)
    ) as row
    from public.aman_crm_users u
    left join lateral (
      select
        count(*) filter (where x.state='present') present,
        count(*) filter (where x.state='absent') absent,
        count(*) filter (where x.state='review') review,
        count(*) filter (where x.state='leave') leave_days,
        round(sum(x.mins)/60.0,2) hours,
        sum(x.late) late_min,
        sum(x.early) early_min,
        jsonb_agg(jsonb_build_object('d',to_char(x.day,'YYYY-MM-DD'),'state',x.state,
          'in',x.first_in,'out',x.last_out,'hours',round(x.mins/60.0,2),'late',x.late,'early',x.early) order by x.day) days
      from (
        select g.day,
          case
            when s.first_in is not null then 'present'
            when lv.id is not null then 'leave'
            when pg.any_ping then 'review'
            else 'absent'
          end as state,
          to_char(s.first_in at time zone 'Africa/Cairo','HH24:MI') first_in,
          to_char(s.last_out at time zone 'Africa/Cairo','HH24:MI') last_out,
          coalesce(s.mins,0) mins,
          greatest(0, round(extract(epoch from ((s.first_in at time zone 'Africa/Cairo')::time - ws::time))/60)) late,
          greatest(0, round(extract(epoch from (we::time - (s.last_out at time zone 'Africa/Cairo')::time))/60)) early
        from (
          select gs::date as day from generate_series(d0, least(d1, current_date), interval '1 day') gs
        ) g
        left join lateral (
          select min(ss.enter_at) first_in, max(ss.exit_at) last_out,
                 coalesce(sum(extract(epoch from (coalesce(ss.exit_at, now())-ss.enter_at)))/60.0, 0) mins
          from public.aman_crm_att_sessions ss
          where ss.user_id=u.id and ss.work_date=g.day
        ) s on true
        left join lateral (
          select l.id from public.aman_crm_leaves l
          where l.user_id=u.id and l.status='approved' and g.day between l.from_date and l.to_date limit 1
        ) lv on true
        left join lateral (
          select exists(select 1 from public.aman_crm_track t where t.user_id=u.id
                        and t.at >= g.day::timestamptz and t.at < (g.day+1)::timestamptz) any_ping
        ) pg on true
        where extract(dow from g.day) <> 5   -- الجمعة أجازة أسبوعية
      ) x
    ) c on true
    where u.status='approved' and u.role in ('admin','sales_manager','sales','accountant')
  ) q;
  return jsonb_build_object('from',to_char(d0,'YYYY-MM-DD'),'to',to_char(d1,'YYYY-MM-DD'),
                            'work_start',ws,'work_end',we,'users',res);
end $f$;

notify pgrst, 'reload schema';
