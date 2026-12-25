-- =====================================================================
-- موديول المحاسب — أمان CRM — ٢/٤: القراءة + المبيعات + الأقساط
-- كل الدوال SECURITY DEFINER وبتتحقق من الدور. رسائل الأخطاء عربية.
-- =====================================================================

-- ---------- مسجّل التدقيق ----------
create or replace function public.aman_acc_audit_add(
  p_me public.aman_crm_users, p_entity text, p_entity_id bigint, p_action text,
  p_before jsonb, p_after jsonb, p_note text default null)
returns void language plpgsql security definer set search_path to 'public' as $function$
begin
  insert into public.aman_acc_audit(user_id,user_name,role,entity,entity_id,action,before,after,note)
  values (p_me.id, p_me.name, p_me.role, p_entity, p_entity_id, p_action, p_before, p_after, p_note);
end $function$;

-- ---------- كود البيعة ----------
create or replace function public.aman_acc_next_code()
returns text language plpgsql security definer set search_path to 'public' as $function$
declare n bigint;
begin
  select coalesce(max(id),0)+1 into n from public.aman_acc_sales;
  return 'S-'||lpad(n::text,4,'0');
end $function$;

-- ---------- قراءة شاشات المحاسبة ----------
create or replace function public.aman_acc_data(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare
  me public.aman_crm_users;
  today date := (now() at time zone 'Africa/Cairo')::date;
  per text := to_char(today,'YYYY-MM');
  j jsonb; v_sales jsonb; v_pend jsonb; v_due jsonb; v_pay jsonb; v_payroll jsonb;
  v_sal jsonb; v_ded jsonb; v_aud jsonb; v_emp jsonb; v_all jsonb;
  m_total numeric := 0; m_paid numeric := 0; m_remain numeric := 0; m_over numeric := 0;
  m_month numeric := 0; m_pend numeric := 0;
begin
  me := public.aman_crm_auth(p_token, array['admin','accountant','sales_manager']);

  -- مدير المبيعات: شاشة الخصومات بس (مفيش خزنة ولا مرتبات)
  if me.role = 'sales_manager' then
    select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'role',x.role) order by x.name),'[]'::jsonb)
      into v_emp from public.aman_crm_users x where x.status='approved' and x.role in ('sales','broker');
    select coalesce(jsonb_agg(jsonb_build_object(
        'id',d.id,'user_id',d.user_id,'name',u.name,'period',d.period,'amount',d.amount,
        'reason',d.reason,'status',d.status,'by',b.name,
        'at',to_char(d.decided_at at time zone 'Africa/Cairo','YYYY-MM-DD HH24:MI')) order by d.id desc),'[]'::jsonb)
      into v_ded from public.aman_acc_deductions d
      join public.aman_crm_users u on u.id=d.user_id
      left join public.aman_crm_users b on b.id=d.decided_by
      where d.decided_by=me.id or me.role='admin';
    return jsonb_build_object('scope','deductions','me',jsonb_build_object('id',me.id,'name',me.name,'role',me.role),
      'today',to_char(today,'YYYY-MM-DD'),'period',per,'employees',v_emp,'deductions',v_ded,
      'can',jsonb_build_object('decide',true,'confirm',false,'pay',false));
  end if;

  -- المبيعات
  select coalesce(jsonb_agg(x order by x->>'code' desc),'[]'::jsonb) into v_sales from (
    select jsonb_build_object(
      'id',s.id,'code',s.code,'kind',s.kind,'project',pr.name,'project_id',s.project_id,
      'unit',s.unit_label,'client_name',s.client_name,'client_phone',s.client_phone,'client_phone2',s.client_phone2,
      'total',s.total_value,'paid_upfront',s.paid_upfront,
      'paid_total',s.paid_upfront + coalesce((select sum(i.amount) from public.aman_acc_installments i where i.sale_id=s.id and i.status='paid'),0),
      'remaining',s.total_value - s.paid_upfront - coalesce((select sum(i.amount) from public.aman_acc_installments i where i.sale_id=s.id and i.status='paid'),0),
      'installments_total',s.installments_total,'passed',s.installments_passed,
      'period_months',s.period_months,'first_due',to_char(s.first_due,'YYYY-MM-DD'),
      'next_due',(select to_char(min(i.due_date),'YYYY-MM-DD') from public.aman_acc_installments i where i.sale_id=s.id and i.status<>'paid'),
      'next_amount',(select i.amount from public.aman_acc_installments i where i.sale_id=s.id and i.status<>'paid' order by i.due_date,i.seq limit 1),
      'overdue_n',(select count(*) from public.aman_acc_installments i where i.sale_id=s.id and i.status='due' and i.due_date<today),
      'pending_n',(select count(*) from public.aman_acc_installments i where i.sale_id=s.id and i.status='pending'),
      'status',s.status,'note',s.note,'sales',su.name,
      'at',to_char(s.created_at at time zone 'Africa/Cairo','YYYY-MM-DD')
    ) as x
    from public.aman_acc_sales s
    left join public.aman_crm_projects pr on pr.id=s.project_id
    left join public.aman_crm_users su on su.id=s.sales_id
  ) q;

  select coalesce(jsonb_agg(jsonb_build_object(
      'id',i.id,'sale_id',i.sale_id,'code',s.code,'client_name',s.client_name,'unit',s.unit_label,
      'seq',i.seq,'amount',i.amount,'due_date',to_char(i.due_date,'YYYY-MM-DD'),
      'status',i.status,'overdue',(i.status='due' and i.due_date<today),
      'received_at',to_char(i.received_at at time zone 'Africa/Cairo','YYYY-MM-DD HH24:MI'),
      'received_by',rb.name,'note',i.received_note) order by i.received_at),'[]'::jsonb)
    into v_pend
    from public.aman_acc_installments i
    join public.aman_acc_sales s on s.id=i.sale_id
    left join public.aman_crm_users rb on rb.id=i.received_by
    where i.status='pending';

  select coalesce(jsonb_agg(jsonb_build_object(
      'id',i.id,'sale_id',i.sale_id,'code',s.code,'client_name',s.client_name,'unit',s.unit_label,
      'seq',i.seq,'amount',i.amount,'due_date',to_char(i.due_date,'YYYY-MM-DD'),
      'status',i.status,'overdue',(i.due_date<today)) order by i.due_date),'[]'::jsonb)
    into v_due
    from public.aman_acc_installments i
    join public.aman_acc_sales s on s.id=i.sale_id
    where i.status='due' and i.due_date <= today + 30;

  select coalesce(jsonb_agg(jsonb_build_object(
      'id',i.id,'sale_id',i.sale_id,'seq',i.seq,'due_date',to_char(i.due_date,'YYYY-MM-DD'),
      'amount',i.amount,'status',i.status,'overdue',(i.status='due' and i.due_date<today),
      'received_by',rb.name,'note',i.received_note) order by i.sale_id, i.seq),'[]'::jsonb)
    into v_all
    from public.aman_acc_installments i
    left join public.aman_crm_users rb on rb.id=i.received_by;

  -- التزامات علينا
  select coalesce(jsonb_agg(x order by x->>'due_date'),'[]'::jsonb) into v_pay from (
    select jsonb_build_object('id',p.id,'title',p.title,'counterparty',p.counterparty,'category',p.category,
      'amount',p.amount,'paid',p.paid_amount,'remaining',p.amount-p.paid_amount,
      'due_date',to_char(p.due_date,'YYYY-MM-DD'),'coverage',p.coverage_note,'note',p.note,
      'status',p.status,'overdue',(p.status='open' and p.due_date<today),
      'days',(p.due_date - today)) as x
    from public.aman_acc_payables p) q;

  -- المرتبات والمسير
  select coalesce(jsonb_agg(jsonb_build_object('user_id',s.user_id,'name',u.name,'role',u.role,
      'grade',s.grade,'base',s.base_salary,'effective_from',to_char(s.effective_from,'YYYY-MM-DD'),
      'active',s.active) order by u.name),'[]'::jsonb) into v_sal
    from public.aman_acc_salaries s join public.aman_crm_users u on u.id=s.user_id;

  select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'role',x.role) order by x.name),'[]'::jsonb)
    into v_emp from public.aman_crm_users x where x.status='approved' and x.role<>'client';

  select coalesce(jsonb_agg(jsonb_build_object(
      'id',y.id,'user_id',y.user_id,'name',u.name,'period',y.period,'base',y.base_salary,
      'days_present',y.days_present,'days_absent',y.days_absent,'late_min',y.late_min,
      'late_deduction',y.late_deduction,'deductions_total',y.deductions_total,'adjustment',y.adjustment,
      'net',y.net,'status',y.status,'note',y.note) order by u.name),'[]'::jsonb)
    into v_payroll
    from public.aman_acc_payroll y join public.aman_crm_users u on u.id=y.user_id where y.period=per;

  select coalesce(jsonb_agg(jsonb_build_object(
      'id',d.id,'user_id',d.user_id,'name',u.name,'period',d.period,'amount',d.amount,
      'reason',d.reason,'status',d.status,'by',b.name,
      'at',to_char(d.decided_at at time zone 'Africa/Cairo','YYYY-MM-DD HH24:MI')) order by d.id desc),'[]'::jsonb)
    into v_ded from public.aman_acc_deductions d
    join public.aman_crm_users u on u.id=d.user_id
    left join public.aman_crm_users b on b.id=d.decided_by;

  select coalesce(jsonb_agg(jsonb_build_object(
      'at',to_char(a.at at time zone 'Africa/Cairo','YYYY-MM-DD HH24:MI'),'user',a.user_name,'role',a.role,
      'entity',a.entity,'entity_id',a.entity_id,'action',a.action,'note',a.note,
      'before',a.before,'after',a.after) order by a.id desc),'[]'::jsonb)
    into v_aud from (select * from public.aman_acc_audit order by id desc limit 60) a;

  select coalesce(sum(s.total_value),0) into m_total from public.aman_acc_sales s;
  select coalesce(sum(s.paid_upfront),0) into m_paid from public.aman_acc_sales s;
  select coalesce(sum(i.amount),0) into m_remain from public.aman_acc_installments i where i.status<>'paid';
  select coalesce(sum(i.amount),0) into m_over from public.aman_acc_installments i where i.status='due' and i.due_date<today;
  select coalesce(sum(i.amount),0) into m_month from public.aman_acc_installments i where i.status<>'paid' and i.due_date between today and (date_trunc('month',today)+interval '1 month - 1 day')::date;
  select coalesce(sum(i.amount),0) into m_pend from public.aman_acc_installments i where i.status='pending';

  return jsonb_build_object(
    'scope','full','me',jsonb_build_object('id',me.id,'name',me.name,'role',me.role),
    'today',to_char(today,'YYYY-MM-DD'),'period',per,
    'money',jsonb_build_object('total_value',m_total,'paid_upfront',m_paid,'remaining',m_remain,
      'overdue',m_over,'due_month',m_month,'pending',m_pend,
      'payables_total',coalesce((select sum(p.amount-p.paid_amount) from public.aman_acc_payables p where p.status='open'),0),
      'payables_due',coalesce((select sum(p.amount-p.paid_amount) from public.aman_acc_payables p where p.status='open' and p.due_date<=today),0),
      'payroll_net',coalesce((select sum(y.net) from public.aman_acc_payroll y where y.period=per),0),
      'payroll_unpaid',coalesce((select sum(y.net) from public.aman_acc_payroll y where y.period=per and y.status<>'paid'),0),
      'salaries_total',coalesce((select sum(s.base_salary) from public.aman_acc_salaries s where s.active),0)),
    'sales',v_sales,'installments_pending',v_pend,'due_soon',v_due,'all_installments',v_all,
    'payables',v_pay,'salaries',v_sal,'employees',v_emp,'payroll',v_payroll,'deductions',v_ded,'audit',v_aud,
    'can',jsonb_build_object('confirm',me.role='admin','pay',me.role in ('admin','accountant'),
      'payroll_approve',me.role='admin','decide',me.role in ('admin','sales_manager'))
  );
end $function$;
