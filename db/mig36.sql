-- mig36: الأيام اللي قبل بداية التتبع تتحسب «قبل التتبع» مش غياب
insert into public.aman_crm_config(key,value) values ('att_from','2026-12-08')
on conflict (key) do nothing;

-- ===================== تقرير الشهر: القرارات + وقت المهام المعتمدة =====================
create or replace function public.aman_crm_att_month(p_token text, p_year int, p_month int)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; ws text; we text; d0 date; d1 date; res jsonb; att_from date;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  ws := coalesce((select value from public.aman_crm_config where key='work_start'),'09:00');
  we := coalesce((select value from public.aman_crm_config where key='work_end'),'18:00');
  d0 := make_date(p_year,p_month,1);
  d1 := (d0 + interval '1 month - 1 day')::date;
  att_from := coalesce((select value from public.aman_crm_config where key='att_from')::date, d0);
  select coalesce(jsonb_agg(row order by row->>'name'),'[]'::jsonb) into res from (
    select jsonb_build_object(
      'user_id', u.id, 'name', u.name, 'role', u.role,
      'start_day', to_char(c.start_day,'YYYY-MM-DD'),
      'days_present', coalesce(c.present,0),
      'days_pre', coalesce(c.pre,0),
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
        count(*) filter (where x.state='pre') pre,
        min(x.day) filter (where x.state<>'pre') start_day,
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
            when g.day < greatest(att_from, coalesce(usr.first_day, att_from)) then 'pre'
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
        left join lateral (select min(ss2.work_date) first_day from public.aman_crm_att_sessions ss2 where ss2.user_id=u.id) usr on true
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
