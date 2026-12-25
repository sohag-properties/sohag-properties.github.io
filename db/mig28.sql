-- mig28: الحضور والانصراف + الإجازات + تتبّع السيلز (المرحلة الأولى — متصفح)

create table if not exists public.aman_crm_geo(
  id bigserial primary key,
  label text not null default 'مقر الشركة',
  lat numeric not null,
  lon numeric not null,
  radius_m int not null default 150,
  created_at timestamptz not null default now()
);
alter table public.aman_crm_geo enable row level security;
insert into public.aman_crm_geo(label,lat,lon,radius_m)
select 'مقر شركة أمان — سوهاج الجديدة', 26.4391439, 31.6654633, 150
where not exists (select 1 from public.aman_crm_geo);

create table if not exists public.aman_crm_attendance(
  id bigserial primary key,
  user_id bigint not null,
  work_date date not null,
  check_in timestamptz,
  check_out timestamptz,
  in_lat numeric, in_lon numeric, in_acc numeric, in_dist numeric,
  out_lat numeric, out_lon numeric, out_acc numeric, out_dist numeric,
  note text,
  created_at timestamptz not null default now(),
  unique(user_id, work_date)
);
alter table public.aman_crm_attendance enable row level security;

create table if not exists public.aman_crm_leaves(
  id bigserial primary key,
  user_id bigint not null,
  from_date date not null,
  to_date date not null,
  kind text not null default 'annual',
  reason text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  decided_by bigint, decided_at timestamptz
);
alter table public.aman_crm_leaves enable row level security;

create table if not exists public.aman_crm_track(
  id bigserial primary key,
  user_id bigint not null,
  at timestamptz not null default now(),
  lat numeric not null,
  lon numeric not null,
  acc numeric,
  dist numeric,
  kind text not null default 'ping',
  ref_id bigint,
  note text
);
alter table public.aman_crm_track enable row level security;
create index if not exists aman_crm_track_user_at on public.aman_crm_track(user_id, at desc);

create or replace function public.aman_crm_dist(p_lat numeric, p_lon numeric, p_lat2 numeric, p_lon2 numeric)
returns numeric language sql immutable as $f$
  select 6371000*2*asin(sqrt(power(sin(radians(p_lat2-p_lat)/2),2)
    +cos(radians(p_lat))*cos(radians(p_lat2))*power(sin(radians(p_lon2-p_lon)/2),2)));
$f$;

-- تسجيل حضور/انصراف من جوّه النطاق
create or replace function public.aman_crm_att_punch(p_token text, p_kind text, p_lat numeric, p_lon numeric, p_acc numeric DEFAULT NULL)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; g public.aman_crm_geo; d numeric; rec public.aman_crm_attendance;
begin
  me := public.aman_crm_auth(p_token);
  select * into g from public.aman_crm_geo order by id limit 1;
  if p_kind not in ('in','out') then raise exception 'نوع التسجيل غير معروف'; end if;
  if p_lat is null or p_lon is null then raise exception 'لازم تسمح للمتصفح يعرف مكانك الأول'; end if;
  d := round(public.aman_crm_dist(p_lat,p_lon,g.lat,g.lon));
  if d > g.radius_m then
    raise exception 'أنت برّه نطاق المكتب — المسافة % م والمسموح % م. سجّل وأنت جوّه المكتب.', d, g.radius_m;
  end if;
  select * into rec from public.aman_crm_attendance where user_id=me.id and work_date=current_date;
  if p_kind='in' then
    if rec.check_in is not null then raise exception 'حضرتك مسجّل حضور النهارده الساعة %', to_char(rec.check_in at time zone 'Africa/Cairo','HH24:MI'); end if;
    insert into public.aman_crm_attendance(user_id,work_date,check_in,in_lat,in_lon,in_acc,in_dist)
    values (me.id,current_date,now(),p_lat,p_lon,p_acc,d)
    on conflict (user_id,work_date) do update set check_in=now(), in_lat=excluded.in_lat, in_lon=excluded.in_lon, in_acc=excluded.in_acc, in_dist=excluded.in_dist;
    insert into public.aman_crm_track(user_id,lat,lon,acc,dist,kind) values (me.id,p_lat,p_lon,p_acc,d,'check_in');
    return jsonb_build_object('ok',true,'msg','تم تسجيل الحضور — المسافة من المكتب '||d||' م');
  else
    if rec.check_in is null then raise exception 'مسجّلتش حضور النهارده'; end if;
    if rec.check_out is not null then raise exception 'حضرتك مسجّل انصراف النهارده الساعة %', to_char(rec.check_out at time zone 'Africa/Cairo','HH24:MI'); end if;
    update public.aman_crm_attendance set check_out=now(), out_lat=p_lat, out_lon=p_lon, out_acc=p_acc, out_dist=d
     where user_id=me.id and work_date=current_date;
    insert into public.aman_crm_track(user_id,lat,lon,acc,dist,kind) values (me.id,p_lat,p_lon,p_acc,d,'check_out');
    return jsonb_build_object('ok',true,'msg','تم تسجيل الانصراف — المسافة من المكتب '||d||' م');
  end if;
end $f$;

-- نقطة موقع أثناء فتح الصفحة
create or replace function public.aman_crm_att_ping(p_token text, p_lat numeric, p_lon numeric, p_acc numeric DEFAULT NULL)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; g public.aman_crm_geo; d numeric; lastat timestamptz;
begin
  me := public.aman_crm_auth(p_token);
  select * into g from public.aman_crm_geo order by id limit 1;
  if p_lat is null or p_lon is null then raise exception 'مفيش إحداثيات'; end if;
  select max(at) into lastat from public.aman_crm_track where user_id=me.id;
  if lastat is not null and now()-lastat < interval '90 seconds' then
    return jsonb_build_object('ok',true,'skipped',true);
  end if;
  d := round(public.aman_crm_dist(p_lat,p_lon,g.lat,g.lon));
  insert into public.aman_crm_track(user_id,lat,lon,acc,dist,kind) values (me.id,p_lat,p_lon,p_acc,d,'ping');
  return jsonb_build_object('ok',true,'dist',d);
end $f$;

-- شاشة الموظف: حالتي النهارده + آخر ٧ أيام + إجازاتي
create or replace function public.aman_crm_att_me(p_token text, p_lat numeric DEFAULT NULL, p_lon numeric DEFAULT NULL)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; g public.aman_crm_geo; rec public.aman_crm_attendance; d numeric;
begin
  me := public.aman_crm_auth(p_token);
  select * into g from public.aman_crm_geo order by id limit 1;
  if p_lat is not null and p_lon is not null then d := round(public.aman_crm_dist(p_lat,p_lon,g.lat,g.lon)); end if;
  select * into rec from public.aman_crm_attendance where user_id=me.id and work_date=current_date;
  return jsonb_build_object(
    'office',g.label,'radius',g.radius_m,'dist',d,'inside',case when d is null then null else d<=g.radius_m end,
    'today',case when rec.id is null then null else jsonb_build_object(
       'in',to_char(rec.check_in at time zone 'Africa/Cairo','HH24:MI'),
       'out',to_char(rec.check_out at time zone 'Africa/Cairo','HH24:MI'),
       'in_dist',rec.in_dist,'out_dist',rec.out_dist,
       'hours',case when rec.check_in is not null and rec.check_out is not null
         then round(extract(epoch from (rec.check_out-rec.check_in))/3600.0,1) end) end,
    'days',coalesce((select jsonb_agg(jsonb_build_object('d',to_char(a.work_date,'YYYY-MM-DD'),
        'in',to_char(a.check_in at time zone 'Africa/Cairo','HH24:MI'),
        'out',to_char(a.check_out at time zone 'Africa/Cairo','HH24:MI'),
        'hours',case when a.check_in is not null and a.check_out is not null
          then round(extract(epoch from (a.check_out-a.check_in))/3600.0,1) end) order by a.work_date desc)
      from public.aman_crm_attendance a where a.user_id=me.id and a.work_date>=current_date-7),'[]'::jsonb),
    'leaves',coalesce((select jsonb_agg(jsonb_build_object('id',l.id,'from',to_char(l.from_date,'YYYY-MM-DD'),
        'to',to_char(l.to_date,'YYYY-MM-DD'),'kind',l.kind,'reason',l.reason,'status',l.status) order by l.id desc)
      from public.aman_crm_leaves l where l.user_id=me.id),'[]'::jsonb));
end $f$;

-- لوحة المدير: حضور النهارده لكل الموظفين + آخر موقع لكل واحد + الإجازات المعلّقة
create or replace function public.aman_crm_att_board(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; g public.aman_crm_geo;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  select * into g from public.aman_crm_geo order by id limit 1;
  return jsonb_build_object('office',g.label,'radius',g.radius_m,
    'rows',coalesce((select jsonb_agg(x order by x->>'name') from (
      select jsonb_build_object('user_id',u.id,'name',u.name,'role',u.role,
        'in',to_char(a.check_in at time zone 'Africa/Cairo','HH24:MI'),
        'out',to_char(a.check_out at time zone 'Africa/Cairo','HH24:MI'),
        'in_dist',a.in_dist,
        'hours',case when a.check_in is not null and a.check_out is not null then round(extract(epoch from (a.check_out-a.check_in))/3600.0,1) end,
        'last_at',to_char(t.at at time zone 'Africa/Cairo','MM-DD HH24:MI'),'last_lat',t.lat,'last_lon',t.lon,'last_dist',t.dist
      ) as x
      from public.aman_crm_users u
      left join public.aman_crm_attendance a on a.user_id=u.id and a.work_date=current_date
      left join lateral (select tr.* from public.aman_crm_track tr where tr.user_id=u.id order by tr.at desc limit 1) t on true
      where u.status='approved' and u.role in ('admin','sales_manager','sales','accountant')
    ) s),'[]'::jsonb),
    'leaves',coalesce((select jsonb_agg(jsonb_build_object('id',l.id,'name',u.name,'from',to_char(l.from_date,'YYYY-MM-DD'),
        'to',to_char(l.to_date,'YYYY-MM-DD'),'kind',l.kind,'reason',l.reason,'status',l.status) order by l.id desc)
      from public.aman_crm_leaves l join public.aman_crm_users u on u.id=l.user_id where l.status='pending'),'[]'::jsonb),
    'report',coalesce((select jsonb_agg(jsonb_build_object('name',u.name,'days',c.days,'hours',c.hours,'late',c.late) order by u.name) from (
        select a.user_id, count(*) days, round(sum(case when a.check_in is not null and a.check_out is not null
          then extract(epoch from (a.check_out-a.check_in))/3600.0 else 0 end),1) hours,
          count(*) filter (where (a.check_in at time zone 'Africa/Cairo')::time > time '09:15') late
        from public.aman_crm_attendance a where a.work_date>=current_date-30 group by a.user_id) c
      join public.aman_crm_users u on u.id=c.user_id),'[]'::jsonb));
end $f$;

create or replace function public.aman_crm_leave_req(p_token text, p_from date, p_to date, p_kind text, p_reason text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; nid bigint;
begin
  me := public.aman_crm_auth(p_token);
  if p_from is null or p_to is null or p_to<p_from then raise exception 'حدد تاريخ الإجازة صح'; end if;
  insert into public.aman_crm_leaves(user_id,from_date,to_date,kind,reason,status)
  values (me.id,p_from,p_to,coalesce(nullif(p_kind,''),'annual'),p_reason,'pending') returning id into nid;
  insert into public.aman_crm_notifs(title,body,target,target_role)
  values ('طلب إجازة جديد','الاسم: '||me.name||' · من '||to_char(p_from,'YYYY-MM-DD')||' إلى '||to_char(p_to,'YYYY-MM-DD')
    ||coalesce(' · السبب: '||p_reason,'')||' · طلب #'||nid,'role','admin');
  insert into public.aman_crm_notifs(title,body,target,target_role)
  values ('طلب إجازة جديد','الاسم: '||me.name||' · من '||to_char(p_from,'YYYY-MM-DD')||' إلى '||to_char(p_to,'YYYY-MM-DD')||' · طلب #'||nid,'role','sales_manager');
  return jsonb_build_object('ok',true,'id',nid,'msg','تم إرسال طلب الإجازة للموافقة');
end $f$;

create or replace function public.aman_crm_leave_set(p_token text, p_id bigint, p_status text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; l public.aman_crm_leaves;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  if p_status not in ('approved','rejected') then raise exception 'حالة غير معروفة'; end if;
  select * into l from public.aman_crm_leaves where id=p_id;
  if l.id is null then raise exception 'الطلب غير موجود'; end if;
  update public.aman_crm_leaves set status=p_status, decided_by=me.id, decided_at=now() where id=p_id;
  insert into public.aman_crm_notifs(title,body,target,target_user)
  values (case when p_status='approved' then 'اتوافق على طلب الإجازة' else 'طلب الإجازة اترفض' end,
          case when p_status='approved' then 'الإجازة من '||to_char(l.from_date,'YYYY-MM-DD')||' إلى '||to_char(l.to_date,'YYYY-MM-DD')||' اتوافق عليها.'
               else 'الإجازة من '||to_char(l.from_date,'YYYY-MM-DD')||' إلى '||to_char(l.to_date,'YYYY-MM-DD')||' اترفضت — كلّم الإدارة.' end,
          'user', l.user_id);
  return jsonb_build_object('ok',true);
end $f$;

-- نقاط يوم موظف (خريطة المدير)
create or replace function public.aman_crm_track_day(p_token text, p_user_id bigint, p_day date DEFAULT NULL)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; dd date := coalesce(p_day, current_date);
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  return jsonb_build_object('day',dd,'user',(select name from public.aman_crm_users where id=p_user_id),
    'points',coalesce((select jsonb_agg(jsonb_build_object('at',to_char(t.at at time zone 'Africa/Cairo','HH24:MI'),
        'lat',t.lat,'lon',t.lon,'dist',t.dist,'kind',t.kind) order by t.at)
      from public.aman_crm_track t where t.user_id=p_user_id
      and t.at >= dd::timestamptz and t.at < (dd+1)::timestamptz),'[]'::jsonb));
end $f$;

notify pgrst, 'reload schema';
