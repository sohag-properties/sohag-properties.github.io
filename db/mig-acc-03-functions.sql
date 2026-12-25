-- =====================================================================
-- موديول المحاسب — أمان CRM — ٣/٤: حفظ البيعة وتوليد الأقساط + تأكيد الاستلام
-- =====================================================================

-- ---------- حفظ بيعة جديدة / رصيد افتتاحي / تعديل بيانات البيعة ----------
create or replace function public.aman_acc_sale_save(
  p_token text, p_id bigint, p_kind text, p_project_id bigint, p_unit text,
  p_client_id bigint, p_client_name text, p_phone text, p_phone2 text,
  p_total numeric, p_paid_upfront numeric, p_installments_total integer,
  p_installments_passed integer, p_period_months integer, p_first_due date,
  p_sales_id bigint, p_note text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare
  me public.aman_crm_users; s public.aman_acc_sales;
  remaining numeric; n int; amt numeric; last_amt numeric; i int; d date; code text;
  before_j jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','accountant']);
  p_kind := coalesce(nullif(trim(p_kind),''),'new');
  if p_kind not in ('new','opening') then raise exception 'نوع البيعة غير معروف'; end if;
  if coalesce(trim(p_client_name),'')='' then raise exception 'اكتب اسم العميل'; end if;
  if coalesce(p_total,0) <= 0 then raise exception 'إجمالي قيمة الوحدة لازم يكون أكبر من صفر'; end if;
  if coalesce(p_paid_upfront,0) < 0 then raise exception 'المبلغ المدفوع مينفعش يكون بالسالب'; end if;
  if coalesce(p_paid_upfront,0) > p_total then raise exception 'المدفوع أكبر من إجمالي القيمة — راجع الأرقام'; end if;
  n := coalesce(p_installments_total,0);
  if n < 0 then raise exception 'عدد الأقساط غلط'; end if;
  if coalesce(p_installments_passed,0) > n then raise exception 'عدد الأقساط اللي عدّت أكبر من إجمالي الأقساط'; end if;
  if coalesce(p_period_months,1) < 1 then raise exception 'مدة القسط لازم تكون شهر على الأقل'; end if;

  -- تعديل بيعة موجودة
  if p_id is not null then
    select * into s from public.aman_acc_sales where id=p_id;
    if s.id is null then raise exception 'البيعة مش موجودة'; end if;
    if exists (select 1 from public.aman_acc_installments where sale_id=s.id) then
      if p_total <> s.total_value or coalesce(p_paid_upfront,0) <> s.paid_upfront
         or coalesce(p_installments_total,0) <> s.installments_total then
        raise exception 'البيعة عليها أقساط متولّدة — تعديل القيمة أو المدفوع مش مسموح. سجّل التسوية في ملاحظة البيعة';
      end if;
    end if;
    before_j := to_jsonb(s);
    update public.aman_acc_sales set
      unit_label=nullif(trim(p_unit),''), client_id=p_client_id, client_name=trim(p_client_name),
      client_phone=nullif(trim(p_phone),''), client_phone2=nullif(trim(p_phone2),''),
      project_id=p_project_id, sales_id=p_sales_id, note=p_note,
      updated_by=me.id, updated_at=now()
    where id=p_id returning * into s;
    perform public.aman_acc_audit_add(me,'sale',s.id,'update',before_j,to_jsonb(s),p_note);
    return jsonb_build_object('id',s.id,'code',s.code,'msg','تم تحديث البيعة');
  end if;

  -- بيعة جديدة
  if n = 0 and p_total - coalesce(p_paid_upfront,0) > 0 then
    raise exception 'المتبقي من البيعة محتاج أقساط — اكتب عدد الأقساط';
  end if;
  if n > coalesce(p_installments_passed,0) and p_first_due is null then
    raise exception 'اكتب تاريخ أول قسط';
  end if;

  code := public.aman_acc_next_code();
  insert into public.aman_acc_sales(code,kind,project_id,unit_label,client_id,client_name,
    client_phone,client_phone2,total_value,paid_upfront,installments_total,installments_passed,
    period_months,first_due,sales_id,note,created_by,updated_by)
  values (code,p_kind,p_project_id,nullif(trim(p_unit),''),p_client_id,trim(p_client_name),
    nullif(trim(p_phone),''),nullif(trim(p_phone2),''),p_total,coalesce(p_paid_upfront,0),n,
    coalesce(p_installments_passed,0),coalesce(p_period_months,1),p_first_due,p_sales_id,p_note,me.id,me.id)
  returning * into s;

  remaining := s.total_value - s.paid_upfront;
  n := s.installments_total - s.installments_passed;
  if n > 0 and remaining > 0 then
    amt := round(remaining / n, 2);
    last_amt := remaining - amt * (n - 1);
    for i in 1..n loop
      d := (s.first_due + ((i-1) * s.period_months || ' months')::interval)::date;
      insert into public.aman_acc_installments(sale_id,seq,due_date,amount)
      values (s.id, s.installments_passed + i, d, case when i=n then last_amt else amt end);
    end loop;
  end if;

  perform public.aman_acc_audit_add(me,'sale',s.id,'create',null,to_jsonb(s),p_note);
  return jsonb_build_object('id',s.id,'code',s.code,'msg','تم تسجيل البيعة وتوليد الأقساط');
end $function$;

-- ---------- المحاسب: تسجيل قسط كـ«مستلم بانتظار التأكيد» ----------
create or replace function public.aman_acc_installment_receive(p_token text, p_id bigint, p_note text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me public.aman_crm_users; i public.aman_acc_installments; s public.aman_acc_sales; before_j jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','accountant']);
  select * into i from public.aman_acc_installments where id=p_id;
  if i.id is null then raise exception 'القسط مش موجود'; end if;
  if i.status='paid' then raise exception 'القسط ده متأكد ومدفوع بالفعل'; end if;
  if i.status='pending' then raise exception 'القسط مسجّل مستلم وبانتظار تأكيد المدير'; end if;
  select * into s from public.aman_acc_sales where id=i.sale_id;
  before_j := to_jsonb(i);
  update public.aman_acc_installments
     set status='pending', received_at=now(), received_by=me.id, received_note=p_note
   where id=p_id returning * into i;
  perform public.aman_acc_audit_add(me,'installment',i.id,'receive',before_j,to_jsonb(i),p_note);
  insert into public.aman_crm_notifs(from_user,target,target_user,title,body)
  select me.id,'user',u.id,'قسط بانتظار تأكيدك',
         'المحاسب '||me.name||' سجّل استلام قسط '||i.amount||' ج.م — بيعة '||s.code||' ('||coalesce(s.client_name,'')||')'
  from public.aman_crm_users u where u.role='admin' and u.status='approved';
  return jsonb_build_object('msg','تم تسجيل الاستلام — بانتظار تأكيد المدير');
end $function$;

-- ---------- المدير: تأكيد وصول الفلوس ----------
create or replace function public.aman_acc_installment_confirm(p_token text, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare me public.aman_crm_users; i public.aman_acc_installments; s public.aman_acc_sales; before_j jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin']);
  select * into i from public.aman_acc_installments where id=p_id;
  if i.id is null then raise exception 'القسط مش موجود'; end if;
  if i.status<>'pending' then raise exception 'القسط مش بانتظار تأكيد — المحاسب لازم يسجّل الاستلام الأول'; end if;
  select * into s from public.aman_acc_sales where id=i.sale_id;
  before_j := to_jsonb(i);
  update public.aman_acc_installments set status='paid', confirmed_at=now(), confirmed_by=me.id
   where id=p_id returning * into i;
  perform public.aman_acc_audit_add(me,'installment',i.id,'confirm',before_j,to_jsonb(i),null);
  insert into public.aman_crm_notifs(from_user,target,target_user,title,body)
  select me.id,'user',u.id,'المدير أكّد قسط',
         'قسط '||i.amount||' ج.م من بيعة '||s.code||' ('||coalesce(s.client_name,'')||') اتأكد واتحوّل مدفوع'
  from public.aman_crm_users u where u.role='accountant' and u.status='approved';
  return jsonb_build_object('msg','تم تأكيد القسط وتحويله مدفوع');
end $function$;
