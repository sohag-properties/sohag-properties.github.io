-- =====================================================================
-- موديول المحاسب — أمان CRM — ٤/٦: التزامات علينا + المرتبات + الخصومات
-- =====================================================================

-- ---------- التزامات علينا ----------
create or replace function public.aman_acc_payable_save(
  p_token text, p_id bigint, p_title text, p_counterparty text, p_category text,
  p_amount numeric, p_due_date date, p_coverage_note text, p_note text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me public.aman_crm_users; p public.aman_acc_payables; before_j jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','accountant']);
  if coalesce(trim(p_title),'')='' then raise exception 'اكتب اسم الالتزام'; end if;
  if coalesce(p_amount,0) <= 0 then raise exception 'قيمة الالتزام لازم تكون أكبر من صفر'; end if;
  if p_due_date is null then raise exception 'اكتب تاريخ الاستحقاق'; end if;
  if p_id is null then
    insert into public.aman_acc_payables(title,counterparty,category,amount,due_date,coverage_note,note,created_by,updated_by)
    values (trim(p_title),nullif(trim(p_counterparty),''),nullif(trim(p_category),''),p_amount,p_due_date,
            p_coverage_note,p_note,me.id,me.id) returning * into p;
    perform public.aman_acc_audit_add(me,'payable',p.id,'create',null,to_jsonb(p),p_note);
    return jsonb_build_object('id',p.id,'msg','تم تسجيل الالتزام');
  end if;
  select * into p from public.aman_acc_payables where id=p_id;
  if p.id is null then raise exception 'الالتزام مش موجود'; end if;
  if p_amount < p.paid_amount then raise exception 'القيمة أقل من المسدَّد بالفعل — راجع الأرقام'; end if;
  before_j := to_jsonb(p);
  update public.aman_acc_payables set title=trim(p_title),counterparty=nullif(trim(p_counterparty),''),
    category=nullif(trim(p_category),''),amount=p_amount,due_date=p_due_date,
    coverage_note=p_coverage_note,note=p_note,updated_by=me.id,updated_at=now()
  where id=p_id returning * into p;
  perform public.aman_acc_audit_add(me,'payable',p.id,'update',before_j,to_jsonb(p),p_note);
  return jsonb_build_object('id',p.id,'msg','تم تحديث الالتزام');
end $function$;

create or replace function public.aman_acc_payable_pay(p_token text, p_id bigint, p_amount numeric, p_paid_at date, p_note text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me public.aman_crm_users; p public.aman_acc_payables; before_j jsonb; newpaid numeric;
begin
  me := public.aman_crm_auth(p_token, array['admin','accountant']);
  select * into p from public.aman_acc_payables where id=p_id;
  if p.id is null then raise exception 'الالتزام مش موجود'; end if;
  if coalesce(p_amount,0) <= 0 then raise exception 'مبلغ السداد لازم يكون أكبر من صفر'; end if;
  if p.paid_amount + p_amount > p.amount then raise exception 'السداد أكبر من المتبقي على الالتزام'; end if;
  before_j := to_jsonb(p);
  insert into public.aman_acc_payable_pays(payable_id,amount,paid_at,note,paid_by)
  values (p.id,p_amount,coalesce(p_paid_at,current_date),p_note,me.id);
  newpaid := p.paid_amount + p_amount;
  update public.aman_acc_payables set paid_amount=newpaid,
    status=case when newpaid >= amount then 'closed' else 'open' end,
    updated_by=me.id,updated_at=now() where id=p.id returning * into p;
  perform public.aman_acc_audit_add(me,'payable',p.id,'pay',before_j,to_jsonb(p),p_note);
  return jsonb_build_object('msg', case when p.status='closed' then 'تم سداد الالتزام بالكامل' else 'تم تسجيل السداد' end);
end $function$;

-- ---------- المرتبات: إضافة/تعديل مرتب موظف ----------
create or replace function public.aman_acc_salary_save(
  p_token text, p_user_id bigint, p_grade text, p_base numeric, p_effective_from date, p_active boolean, p_note text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me public.aman_crm_users; s public.aman_acc_salaries; before_j jsonb; u public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token, array['admin','accountant']);
  select * into u from public.aman_crm_users where id=p_user_id;
  if u.id is null then raise exception 'الموظف مش موجود'; end if;
  if coalesce(p_base,0) < 0 then raise exception 'المرتب مينفعش يكون بالسالب'; end if;
  select * into s from public.aman_acc_salaries where user_id=p_user_id;
  if s.id is null then
    insert into public.aman_acc_salaries(user_id,grade,base_salary,effective_from,active,note,created_by,updated_by)
    values (p_user_id,nullif(trim(p_grade),''),p_base,coalesce(p_effective_from,current_date),coalesce(p_active,true),p_note,me.id,me.id)
    returning * into s;
    perform public.aman_acc_audit_add(me,'salary',s.id,'create',null,to_jsonb(s),p_note);
    return jsonb_build_object('msg','تم حفظ مرتب '||u.name);
  end if;
  before_j := to_jsonb(s);
  update public.aman_acc_salaries set grade=nullif(trim(p_grade),''),base_salary=p_base,
    effective_from=coalesce(p_effective_from,s.effective_from),active=coalesce(p_active,s.active),
    note=p_note,updated_by=me.id,updated_at=now() where id=s.id returning * into s;
  perform public.aman_acc_audit_add(me,'salary',s.id,'update',before_j,to_jsonb(s),p_note);
  return jsonb_build_object('msg','تم تحديث مرتب '||u.name);
end $function$;

-- ---------- الخصومات: يقررها مدير المبيعات أو المدير وتوصل للمحاسب ----------
create or replace function public.aman_acc_deduction_save(
  p_token text, p_user_id bigint, p_period text, p_amount numeric, p_reason text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me public.aman_crm_users; u public.aman_crm_users; d public.aman_acc_deductions;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  if p_period is null or p_period !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then raise exception 'اكتب الشهر بصيغة 2026-12'; end if;
  select * into u from public.aman_crm_users where id=p_user_id;
  if u.id is null then raise exception 'الموظف مش موجود'; end if;
  if me.role='sales_manager' and u.role not in ('sales','broker') then
    raise exception 'مدير المبيعات يقرر خصومات السيلز والبروكر بس';
  end if;
  if coalesce(p_amount,0) <= 0 then raise exception 'قيمة الخصم لازم تكون أكبر من صفر'; end if;
  if coalesce(trim(p_reason),'')='' then raise exception 'اكتب سبب الخصم'; end if;
  insert into public.aman_acc_deductions(user_id,period,amount,reason,decided_by)
  values (p_user_id,p_period,p_amount,trim(p_reason),me.id) returning * into d;
  perform public.aman_acc_audit_add(me,'deduction',d.id,'create',null,to_jsonb(d),p_reason);
  insert into public.aman_crm_notifs(from_user,target,target_user,title,body)
  select me.id,'user',x.id,'خصم جديد على '||u.name,
         'خصم '||p_amount||' ج.م لشهر '||p_period||' — السبب: '||trim(p_reason)
  from public.aman_crm_users x where x.role='accountant' and x.status='approved';
  return jsonb_build_object('msg','تم تسجيل الخصم وتبليغ المحاسب');
end $function$;

create or replace function public.aman_acc_deduction_cancel(p_token text, p_id bigint, p_note text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me public.aman_crm_users; d public.aman_acc_deductions; before_j jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  select * into d from public.aman_acc_deductions where id=p_id;
  if d.id is null then raise exception 'الخصم مش موجود'; end if;
  if d.status<>'pending' then raise exception 'الخصم اتنفّذ أو اتلغى قبل كده — مينفعش يتلغى'; end if;
  if me.role='accountant' then raise exception 'إلغاء الخصم قرار المدير أو مدير المبيعات — المحاسب ينفّذ بس'; end if;
  before_j := to_jsonb(d);
  update public.aman_acc_deductions set status='cancelled' where id=p_id returning * into d;
  perform public.aman_acc_audit_add(me,'deduction',d.id,'cancel',before_j,to_jsonb(d),p_note);
  return jsonb_build_object('msg','تم إلغاء الخصم');
end $function$;

-- ---------- سجل التدقيق ----------
create or replace function public.aman_acc_audit_list(p_token text, p_limit integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token, array['admin','accountant']);
  return jsonb_build_object('items', coalesce((
    select jsonb_agg(jsonb_build_object('at',to_char(a.at at time zone 'Africa/Cairo','YYYY-MM-DD HH24:MI'),
      'user',a.user_name,'role',a.role,'entity',a.entity,'entity_id',a.entity_id,'action',a.action,
      'note',a.note,'before',a.before,'after',a.after) order by a.id desc)
    from (select * from public.aman_acc_audit order by id desc limit least(greatest(coalesce(p_limit,100),1),300)) a
  ),'[]'::jsonb));
end $function$;
