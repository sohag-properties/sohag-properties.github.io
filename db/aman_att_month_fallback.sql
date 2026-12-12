CREATE OR REPLACE FUNCTION public.aman_crm_att_month(p_token text, p_year integer, p_month integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
            when coalesce(s.first_in,a.check_in) is not null then 'present'
            when g.day < greatest(att_from, coalesce(usr.first_day, att_from)) then 'pre'
            when lv.id is not null then 'leave'
            when pg.any_ping then 'review'
            else 'absent'
          end as state,
          to_char(coalesce(s.first_in,a.check_in) at time zone 'Africa/Cairo','HH24:MI') first_in,
          to_char(case when s.first_in is not null then s.last_out else a.check_out end at time zone 'Africa/Cairo','HH24:MI') last_out,
          (case when s.first_in is not null then coalesce(s.mins,0) when a.check_in is not null and a.check_out is not null then greatest(0,extract(epoch from (a.check_out-a.check_in))/60.0) else 0 end) + coalesce(ms.mm,0) mins,
          coalesce(ms.mm,0) mission_min,
          greatest(0, round(extract(epoch from ((coalesce(s.first_in,a.check_in) at time zone 'Africa/Cairo')::time - ws::time))/60)) late,
          greatest(0, round(extract(epoch from (we::time - ((case when s.first_in is not null then s.last_out else a.check_out end) at time zone 'Africa/Cairo')::time))/60)) early,
          d.decision dec, coalesce(d.deduct_min,0) ded_min, db.name dec_by
        from (
          select gs::date as day from generate_series(d0, least(d1, (now() at time zone 'Africa/Cairo')::date), interval '1 day') gs
        ) g
        left join lateral (
          select min(ss.enter_at) first_in, max(ss.exit_at) last_out,
                 coalesce(sum(extract(epoch from (coalesce(ss.exit_at, now())-ss.enter_at)))/60.0, 0) mins
          from public.aman_crm_att_sessions ss
          where ss.user_id=u.id and ss.work_date=g.day
        ) s on true
        left join public.aman_crm_attendance a on a.user_id=u.id and a.work_date=g.day
        left join lateral (
          select coalesce(sum(extract(epoch from (m.end_at - m.start_at)))/60.0,0) mm
          from public.aman_crm_missions m
          where m.user_id=u.id and m.work_date=g.day and m.status='approved'
        ) ms on true
        left join lateral (select min(work_date) first_day from (select work_date from public.aman_crm_att_sessions where user_id=u.id union all select work_date from public.aman_crm_attendance where user_id=u.id and check_in is not null) dates) usr on true
        left join public.aman_crm_late_dec d on d.user_id=u.id and d.work_date=g.day
        left join public.aman_crm_users db on db.id=d.decided_by
        left join lateral (
          select l.id from public.aman_crm_leaves l
          where l.user_id=u.id and l.status='approved' and g.day between l.from_date and l.to_date limit 1
        ) lv on true
        left join lateral (
          select exists(select 1 from public.aman_crm_track t where t.user_id=u.id
                        and t.at >= (g.day::timestamp at time zone 'Africa/Cairo') and t.at < ((g.day+1)::timestamp at time zone 'Africa/Cairo')) any_ping
        ) pg on true
        where extract(dow from g.day) <> 5
      ) x
    ) c on true
    where u.status='approved' and u.role in ('admin','sales_manager','sales','accountant')
  ) q;
  return jsonb_build_object('from',to_char(d0,'YYYY-MM-DD'),'to',to_char(d1,'YYYY-MM-DD'),
                            'work_start',ws,'work_end',we,'users',res);
end $function$;
