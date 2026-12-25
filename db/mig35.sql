-- mig35: قرارات التأخير اليومية (سماح/خصم) + اعتماد المهام + احتساب المهام المعتمدة كوقت عمل
-- قرار المالك (٨:٥٧م): مفيش سماح ثابت. التأخير بيروح للمدير/مدير المبيعات كل يوم: سماح أو خصم.
-- القرار بيتسجل (مين قرر وامتى)، ومايتغيرش بعد كده إلا بصلاحية أعلى (المدير)، وكل تغيير بيتسجل في اللوج.
-- المهمة: طلب بيوصل للمدير، والمعتمد بس بيتحسب وقت عمل.

create table if not exists public.aman_crm_late_dec (
  user_id     bigint not null references public.aman_crm_users(id) on delete cascade,
  work_date   date   not null,
  late_min    int    not null default 0,
  decision    text   not null check (decision in ('forgive','deduct')),
  deduct_min  int    not null default 0,
  note        text,
  decided_by  bigint references public.aman_crm_users(id),
  decided_at  timestamptz not null default now(),
  changed_by  bigint references public.aman_crm_users(id),
  changed_at  timestamptz,
  change_count int   not null default 0,
  primary key (user_id, work_date)
);

create table if not exists public.aman_crm_late_log (
  id         bigserial primary key,
  user_id    bigint not null,
  work_date  date   not null,
  late_min   int,
  decision   text,
  deduct_min int,
  note       text,
  actor_id   bigint,
  actor_name text,
  action     text not null,       -- set | change
  at         timestamptz not null default now()
);
create index if not exists aman_crm_late_log_d on public.aman_crm_late_log(work_date, user_id);

create table if not exists public.aman_crm_missions (
  id          bigserial primary key,
  user_id     bigint not null references public.aman_crm_users(id) on delete cascade,
  work_date   date   not null,
  title       text   not null,
  place       text,
  start_at    timestamptz not null,
  end_at      timestamptz not null,
  status      text   not null default 'pending' check (status in ('pending','approved','rejected')),
  note        text,
  created_at  timestamptz not null default now(),
  decided_by  bigint references public.aman_crm_users(id),
  decided_at  timestamptz,
  decision_note text
);
create index if not exists aman_crm_missions_d on public.aman_crm_missions(work_date, status);
create index if not exists aman_crm_missions_u on public.aman_crm_missions(user_id, work_date);

-- ===================== شاشة تأخيرات اليوم =====================
create or replace function public.aman_crm_late_day(p_token text, p_date date default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; ws text; dd date; r jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  ws := coalesce((select value from public.aman_crm_config where key='work_start'),'09:00');
  dd := coalesce(p_date, (now() at time zone 'Africa/Cairo')::date);
  select coalesce(jsonb_agg(x order by x->>'name'),'[]'::jsonb) into r from (
    select jsonb_build_object(
      'user_id', u.id, 'name', u.name, 'role', u.role,
      'in',  to_char(min(s.enter_at) at time zone 'Africa/Cairo','HH24:MI'),
      'out', to_char(max(s.exit_at) at time zone 'Africa/Cairo','HH24:MI'),
      'late_min', greatest(0, round(coalesce(extract(epoch from ((min(s.enter_at) at time zone 'Africa/Cairo')::time - ws::time))/60,0))),
      'decision', d.decision,
      'deduct_min', coalesce(d.deduct_min,0),
      'note', d.note,
      'decided_by', db.name,
      'decided_at', to_char(d.decided_at at time zone 'Africa/Cairo','YYYY-MM-DD HH24:MI'),
      'changed_by', cb.name,
      'changed_at', to_char(d.changed_at at time zone 'Africa/Cairo','YYYY-MM-DD HH24:MI'),
      'locked', (d.decision is not null)
    ) as x
    from public.aman_crm_att_sessions s
    join public.aman_crm_users u on u.id = s.user_id
    left join public.aman_crm_late_dec d on d.user_id = s.user_id and d.work_date = dd
    left join public.aman_crm_users db on db.id = d.decided_by
    left join public.aman_crm_users cb on cb.id = d.changed_by
    where s.work_date = dd and u.status = 'approved'
    group by u.id, u.name, u.role, d.decision, d.deduct_min, d.note, db.name, d.decided_at, cb.name, d.changed_at
  ) q;
  return jsonb_build_object('date', to_char(dd,'YYYY-MM-DD'), 'work_start', ws, 'rows', r,
                            'can_decide', (me.role in ('admin','sales_manager')),
                            'is_admin', (me.role = 'admin'));
end $f$;

create or replace function public.aman_crm_late_decide(p_token text, p_user_id bigint, p_date date,
  p_decision text, p_deduct_min int default 0, p_note text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; ws text; lm int; ex public.aman_crm_late_dec; act text; dd date;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  if p_decision not in ('forgive','deduct') then raise exception 'قرار غير معروف'; end if;
  dd := coalesce(p_date, (now() at time zone 'Africa/Cairo')::date);
  ws := coalesce((select value from public.aman_crm_config where key='work_start'),'09:00');
  select greatest(0, round(coalesce(extract(epoch from ((min(s.enter_at) at time zone 'Africa/Cairo')::time - ws::time))/60,0)))
    into lm from public.aman_crm_att_sessions s where s.user_id = p_user_id and s.work_date = dd;
  lm := coalesce(lm, 0);
  select * into ex from public.aman_crm_late_dec where user_id = p_user_id and work_date = dd;
  if ex.user_id is not null and me.role <> 'admin' then
    raise exception 'القرار اتاخد خلاص (%) — التعديل محتاج صلاحية أعلى',
      case ex.decision when 'forgive' then 'سماح' else 'خصم' end;
  end if;
  if p_decision = 'deduct' then
    if coalesce(p_deduct_min,0) <= 0 then raise exception 'اكتب دقايق الخصم'; end if;
    if p_deduct_min > greatest(lm,1) then raise exception 'دقايق الخصم أكبر من التأخير (%)', lm; end if;
  end if;
  act := case when ex.user_id is null then 'set' else 'change' end;
  insert into public.aman_crm_late_dec(user_id,work_date,late_min,decision,deduct_min,note,decided_by,decided_at)
  values (p_user_id, dd, lm, p_decision, coalesce(p_deduct_min,0), p_note, me.id, now())
  on conflict (user_id, work_date) do update set
    late_min = excluded.late_min, decision = excluded.decision, deduct_min = excluded.deduct_min,
    note = excluded.note, changed_by = me.id, changed_at = now(),
    change_count = aman_crm_late_dec.change_count + 1;
  insert into public.aman_crm_late_log(user_id,work_date,late_min,decision,deduct_min,note,actor_id,actor_name,action)
  values (p_user_id, dd, lm, p_decision, coalesce(p_deduct_min,0), p_note, me.id, me.name, act);
  return jsonb_build_object('ok', true, 'msg',
    case when p_decision='forgive' then 'تم السماح عن التأخير' else 'تم تسجيل الخصم' end
    || case when act='change' then ' (تعديل قرار سابق)' else '' end);
end $f$;

create or replace function public.aman_crm_late_log_list(p_token text, p_date date default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; dd date; r jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  dd := coalesce(p_date, (now() at time zone 'Africa/Cairo')::date);
  select coalesce(jsonb_agg(jsonb_build_object('user',u.name,'late_min',l.late_min,'decision',l.decision,
      'deduct_min',l.deduct_min,'note',l.note,'actor',l.actor_name,'action',l.action,
      'at',to_char(l.at at time zone 'Africa/Cairo','HH24:MI')) order by l.at desc),'[]'::jsonb) into r
  from public.aman_crm_late_log l left join public.aman_crm_users u on u.id=l.user_id
  where l.work_date = dd;
  return jsonb_build_object('date',to_char(dd,'YYYY-MM-DD'),'rows',r);
end $f$;

-- ===================== المهام =====================
create or replace function public.aman_crm_mission_req(p_token text, p_title text, p_place text,
  p_start text, p_end text, p_note text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; d date; s_at timestamptz; e_at timestamptz;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','sales','accountant']);
  if coalesce(btrim(p_title),'') = '' then raise exception 'اكتب سبب المهمة'; end if;
  if coalesce(btrim(p_start),'') = '' or coalesce(btrim(p_end),'') = '' then raise exception 'لازم وقت بداية ونهاية'; end if;
  s_at := (btrim(p_start))::timestamp at time zone 'Africa/Cairo';
  e_at := (btrim(p_end))::timestamp at time zone 'Africa/Cairo';
  if e_at <= s_at then raise exception 'وقت النهاية لازم يكون بعد البداية'; end if;
  if e_at > now() + interval '30 days' then raise exception 'المهمة بعيدة جداً'; end if;
  d := (s_at at time zone 'Africa/Cairo')::date;
  insert into public.aman_crm_missions(user_id,work_date,title,place,start_at,end_at,note)
  values (me.id, d, btrim(p_title), nullif(btrim(coalesce(p_place,'')),''), s_at, e_at, p_note);
  return jsonb_build_object('ok',true,'msg','المهمة اتبعتت للمدير للموافقة');
end $f$;

create or replace function public.aman_crm_mission_mine(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; r jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','sales','accountant']);
  select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'d',to_char(m.work_date,'YYYY-MM-DD'),
      'title',m.title,'place',m.place,'from',to_char(m.start_at at time zone 'Africa/Cairo','HH24:MI'),
      'to',to_char(m.end_at at time zone 'Africa/Cairo','HH24:MI'),'status',m.status,
      'note',m.note,'dec_note',m.decision_note) order by m.start_at desc),'[]'::jsonb) into r
  from public.aman_crm_missions m
  where m.user_id = me.id and m.work_date >= (now() at time zone 'Africa/Cairo')::date - 30;
  return jsonb_build_object('rows', r);
end $f$;

create or replace function public.aman_crm_mission_pending(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; r jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'user',u.name,'d',to_char(m.work_date,'YYYY-MM-DD'),
      'title',m.title,'place',m.place,'from',to_char(m.start_at at time zone 'Africa/Cairo','HH24:MI'),
      'to',to_char(m.end_at at time zone 'Africa/Cairo','HH24:MI'),'mins',round(extract(epoch from (m.end_at-m.start_at))/60),
      'note',m.note) order by m.start_at),'[]'::jsonb) into r
  from public.aman_crm_missions m join public.aman_crm_users u on u.id=m.user_id
  where m.status='pending';
  return jsonb_build_object('rows', r, 'can_decide', (me.role in ('admin','sales_manager')));
end $f$;

create or replace function public.aman_crm_mission_decide(p_token text, p_id bigint, p_approve boolean, p_note text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; m public.aman_crm_missions;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  select * into m from public.aman_crm_missions where id = p_id;
  if m.id is null then raise exception 'المهمة مش موجودة'; end if;
  if m.status <> 'pending' then raise exception 'المهمة اتقرر فيها خلاص'; end if;
  update public.aman_crm_missions set status = case when p_approve then 'approved' else 'rejected' end,
    decided_by = me.id, decided_at = now(), decision_note = p_note where id = p_id;
  return jsonb_build_object('ok',true,'msg', case when p_approve then 'تم اعتماد المهمة' else 'تم رفض المهمة' end);
end $f$;

-- ===================== تقرير الشهر: القرارات + وقت المهام المعتمدة =====================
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
      'mission_min', coalesce(c.mission_min,0),
      'late_min', coalesce(c.late_min,0),
      'late_forgiven', coalesce(c.late_forgiven,0),
      'late_deducted', coalesce(c.late_deducted,0),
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
        sum(x.mission_min) mission_min,
        sum(x.late) late_min,
        sum(case when x.dec='forgive' then x.late else 0 end) late_forgiven,
        sum(case when x.dec='deduct' then x.ded_min else 0 end) late_deducted,
        sum(x.early) early_min,
        jsonb_agg(jsonb_build_object('d',to_char(x.day,'YYYY-MM-DD'),'state',x.state,
          'in',x.first_in,'out',x.last_out,'hours',round(x.mins/60.0,2),'late',x.late,'early',x.early,
          'dec',x.dec,'ded_min',x.ded_min,'dec_by',x.dec_by,'mission_min',x.mission_min) order by x.day) days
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
          coalesce(s.mins,0) + coalesce(ms.mm,0) mins,
          coalesce(ms.mm,0) mission_min,
          greatest(0, round(extract(epoch from ((s.first_in at time zone 'Africa/Cairo')::time - ws::time))/60)) late,
          greatest(0, round(extract(epoch from (we::time - (s.last_out at time zone 'Africa/Cairo')::time))/60)) early,
          d.decision dec, coalesce(d.deduct_min,0) ded_min, db.name dec_by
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
          select coalesce(sum(extract(epoch from (m.end_at - m.start_at)))/60.0,0) mm
          from public.aman_crm_missions m
          where m.user_id=u.id and m.work_date=g.day and m.status='approved'
        ) ms on true
        left join public.aman_crm_late_dec d on d.user_id=u.id and d.work_date=g.day
        left join public.aman_crm_users db on db.id=d.decided_by
        left join lateral (
          select l.id from public.aman_crm_leaves l
          where l.user_id=u.id and l.status='approved' and g.day between l.from_date and l.to_date limit 1
        ) lv on true
        left join lateral (
          select exists(select 1 from public.aman_crm_track t where t.user_id=u.id
                        and t.at >= g.day::timestamptz and t.at < (g.day+1)::timestamptz) any_ping
        ) pg on true
        where extract(dow from g.day) <> 5
      ) x
    ) c on true
    where u.status='approved' and u.role in ('admin','sales_manager','sales','accountant')
  ) q;
  return jsonb_build_object('from',to_char(d0,'YYYY-MM-DD'),'to',to_char(d1,'YYYY-MM-DD'),
                            'work_start',ws,'work_end',we,'users',res);
end $f$;

notify pgrst, 'reload schema';
