-- =====================================================================
-- موديول المحاسب — أمان CRM — ٥/٦: مسير المرتبات الشهري
-- التأخير بيتحسب من الحضور الفعلي (aman_crm_attendance) على work_start،
-- وبيتقفل بقرار المدير/مدير المبيعات لو موجود (aman_crm_late_dec).
-- الخصم التقديري اللي قرره المدير أو مدير المبيعات بيتنفّذ هنا آخر الشهر.
-- =====================================================================

create or replace function public.aman_acc_payroll_build(p_token text, p_period text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare
  me public.aman_crm_users; d0 date; d1 date; ws time; today date; att_from date;
  u record; s public.aman_acc_salaries; y public.aman_acc_payroll;
  base numeric; present int; workdays int; absent int; late_raw int; forgiven int; decided int;
  late_min int; late_ded numeric; ded numeric; rate numeric; adj numeric; built int := 0; skipped int := 0;
  has_dec boolean;
begin
  me := public.aman_crm_auth(p_token, array['admin','accountant']);
  if p_period is null or p_period !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then raise exception 'اكتب الشهر بصيغة 2026-12'; end if;
  d0 := (p_period||'-01')::date;
  d1 := (d0 + interval '1 month - 1 day')::date;
  today := (now() at time zone 'Africa/Cairo')::date;
  ws := coalesce((select value from public.aman_crm_config where key='work_start'),'09:00')::time;
  has_dec := to_regclass('public.aman_crm_late_dec') is not null;

  for u in select us.id, us.name from public.aman_crm_users us
            where us.status='approved' and us.role not in ('client') order by us.name loop
    select * into s from public.aman_acc_salaries where user_id=u.id and active;
    base := coalesce(s.base_salary,0);

    select count(*) into present from public.aman_crm_attendance a
      where a.user_id=u.id and a.work_date between d0 and d1 and a.check_in is not null;

    -- أيام العمل من بداية تشغيل الحضور (att_from) لحد النهارده، الجمعة إجازة
    att_from := coalesce((select value from public.aman_crm_config where key='att_from')::date, d0);
    select count(*) into workdays from generate_series(greatest(d0, att_from), least(d1, today), '1 day') g
      where extract(dow from g) <> 5;

    select coalesce(sum(greatest(0, round(extract(epoch from
             ((a.check_in at time zone 'Africa/Cairo')::time - ws))/60))),0)::int
      into late_raw
      from (select distinct on (a.work_date) a.check_in
              from public.aman_crm_attendance a
             where a.user_id=u.id and a.work_date between d0 and d1 and a.check_in is not null
             order by a.work_date, a.check_in) a;

    forgiven := 0; decided := 0;
    if has_dec then
      execute 'select coalesce(sum(case when d.decision=''forgive'' then d.late_min else 0 end),0)::int,
                      coalesce(sum(case when d.decision=''deduct'' then d.deduct_min else 0 end),0)::int
                 from public.aman_crm_late_dec d
                where d.user_id=$1 and d.work_date between $2 and $3'
        into forgiven, decided using u.id, d0, d1;
    end if;

    late_min := greatest(0, coalesce(late_raw,0) - coalesce(forgiven,0));
    if coalesce(decided,0) > 0 then late_min := decided; end if;

    -- سعر الدقيقة = المرتب ÷ ٣٠ يوم ÷ ٨ ساعات ÷ ٦٠ دقيقة
    rate := case when base > 0 then base / 30.0 / 8.0 / 60.0 else 0 end;
    late_ded := round(late_min * rate, 2);

    select coalesce(sum(d.amount),0) into ded from public.aman_acc_deductions d
      where d.user_id=u.id and d.period=p_period and d.status in ('pending','applied');

    absent := greatest(0, workdays - present);
    select * into y from public.aman_acc_payroll where user_id=u.id and period=p_period;
    if y.id is not null and y.status in ('approved','paid') then
      skipped := skipped + 1;
      continue;
    end if;
    adj := coalesce(y.adjustment,0);

    insert into public.aman_acc_payroll(user_id,period,base_salary,days_present,days_absent,late_min,
      late_deduction,deductions_total,adjustment,net,status,computed_at,computed_by,updated_at)
    values (u.id,p_period,base,present,absent,late_min,late_ded,ded,adj,
      base - late_ded - ded + adj,'draft',now(),me.id,now())
    on conflict (user_id,period) do update set
      base_salary=excluded.base_salary, days_present=excluded.days_present, days_absent=excluded.days_absent,
      late_min=excluded.late_min, late_deduction=excluded.late_deduction,
      deductions_total=excluded.deductions_total, net=excluded.net,
      computed_at=now(), computed_by=me.id, updated_at=now();
    built := built + 1;
  end loop;

  update public.aman_acc_deductions set status='applied', applied_at=now(), applied_by=me.id
    where period=p_period and status='pending';
  perform public.aman_acc_audit_add(me,'payroll',null,'build',null,
    jsonb_build_object('period',p_period,'rows',built,'skipped',skipped),null);
  return jsonb_build_object('msg','تم بناء مسير '||p_period||' — '||built||' موظف'
    ||case when skipped>0 then ' (اتخطّى '||skipped||' مسير معتمد أو مدفوع)' else '' end);
end $function$;

create or replace function public.aman_acc_payroll_adjust(p_token text, p_id bigint, p_adjustment numeric, p_note text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me public.aman_crm_users; y public.aman_acc_payroll; before_j jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','accountant']);
  select * into y from public.aman_acc_payroll where id=p_id;
  if y.id is null then raise exception 'المسير مش موجود'; end if;
  if y.status<>'draft' then raise exception 'المسير معتمد — مينفعش يتعدّل'; end if;
  if coalesce(trim(p_note),'')='' then raise exception 'اكتب سبب التعديل — بيتسجل في سجل التدقيق'; end if;
  before_j := to_jsonb(y);
  update public.aman_acc_payroll set adjustment=coalesce(p_adjustment,0),
    net=base_salary - late_deduction - deductions_total + coalesce(p_adjustment,0),
    note=p_note, updated_at=now() where id=p_id returning * into y;
  perform public.aman_acc_audit_add(me,'payroll',y.id,'adjust',before_j,to_jsonb(y),p_note);
  return jsonb_build_object('msg','تم تعديل المسير');
end $function$;

create or replace function public.aman_acc_payroll_set(p_token text, p_id bigint, p_status text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me public.aman_crm_users; y public.aman_acc_payroll; before_j jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','accountant']);
  select * into y from public.aman_acc_payroll where id=p_id;
  if y.id is null then raise exception 'المسير مش موجود'; end if;
  if p_status='approved' then
    if me.role<>'admin' then raise exception 'اعتماد المرتبات قرار المدير'; end if;
    if y.status<>'draft' then raise exception 'المسير مش في حالة مسودة'; end if;
    before_j := to_jsonb(y);
    update public.aman_acc_payroll set status='approved', approved_at=now(), approved_by=me.id, updated_at=now()
      where id=p_id returning * into y;
    perform public.aman_acc_audit_add(me,'payroll',y.id,'approve',before_j,to_jsonb(y),null);
    return jsonb_build_object('msg','تم اعتماد المسير');
  elsif p_status='paid' then
    if y.status<>'approved' then raise exception 'لازم المدير يعتمد المسير قبل الصرف'; end if;
    before_j := to_jsonb(y);
    update public.aman_acc_payroll set status='paid', paid_at=now(), paid_by=me.id, updated_at=now()
      where id=p_id returning * into y;
    perform public.aman_acc_audit_add(me,'payroll',y.id,'pay',before_j,to_jsonb(y),null);
    return jsonb_build_object('msg','تم تسجيل صرف المرتب');
  else
    raise exception 'حالة غير معروفة';
  end if;
end $function$;
