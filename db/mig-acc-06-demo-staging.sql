-- =====================================================================
-- موديول المحاسب — أمان CRM — ٦/٦: بيانات عرض للستيدج فقط (مش للايف)
-- ملف منفصل ومعلَّم: ميتنفّذش على قاعدة اللايف.
-- =====================================================================

insert into public.aman_acc_salaries(user_id,grade,base_salary,effective_from,active,note,created_by,updated_by)
select u.id, v.grade, v.base, date '2026-01-01', true, 'بيانات عرض ستيدج', 1, 1
from public.aman_crm_users u
join (values ('admin','الدرجة الأولى',35000),('sales','الدرجة الثانية',14000),
             ('sales_manager','الدرجة الأولى',22000),('accountant','الدرجة الثانية',16000)) v(username,grade,base)
  on v.username=u.username
where not exists (select 1 from public.aman_acc_salaries s where s.user_id=u.id);

-- ١) رصيد افتتاحي: بيعة قديمة قبل التطبيق (٦ أقساط عدّت من ٢٤)
insert into public.aman_acc_sales(code,kind,project_id,unit_label,client_name,client_phone,client_phone2,
  total_value,paid_upfront,installments_total,installments_passed,period_months,first_due,note,created_by,updated_by)
select 'S-0001','opening',(select id from public.aman_crm_projects order by id limit 1),'محل ١٢',
  'أحمد عبد الرحمن','01001234567','01109876543',3200000,900000,24,6,1,date '2026-07-05',
  'بيعة قديمة قبل التطبيق — رصيد افتتاحي',1,1
where not exists (select 1 from public.aman_acc_sales where code='S-0001');

-- ٢) بيعة جديدة بأقساط ربع سنوية
insert into public.aman_acc_sales(code,kind,project_id,unit_label,client_name,client_phone,
  total_value,paid_upfront,installments_total,installments_passed,period_months,first_due,note,created_by,updated_by)
select 'S-0002','new',(select id from public.aman_crm_projects order by id desc limit 1),'وحدة A-14',
  'منى صابر','01223456789',1850000,550000,12,0,3,date '2026-12-20','دفعة أولى ٥٥٠ ألف والباقي ربع سنوي',1,1
where not exists (select 1 from public.aman_acc_sales where code='S-0002');

-- ٣) بيعة شهري عليها متأخرات
insert into public.aman_acc_sales(code,kind,project_id,unit_label,client_name,client_phone,
  total_value,paid_upfront,installments_total,installments_passed,period_months,first_due,note,created_by,updated_by)
select 'S-0003','new',(select id from public.aman_crm_projects order by id limit 1),'محل ٧',
  'مصطفى كامل','01098765432',2400000,1200000,24,0,1,date '2026-10-01',null,1,1
where not exists (select 1 from public.aman_acc_sales where code='S-0003');

-- توليد أقساط الصفوف اللي فوق (نفس منطق الدالة)
do $$
declare s record; remaining numeric; n int; amt numeric; last_amt numeric; i int; d date;
begin
  for s in select * from public.aman_acc_sales x
            where not exists (select 1 from public.aman_acc_installments ii where ii.sale_id=x.id) loop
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
  end loop;
end $$;

-- أقساط مدفوعة ومستلمة بانتظار التأكيد (لعرض الحالات)
update public.aman_acc_installments set status='paid', received_at=now()-interval '9 days',
  received_by=(select id from public.aman_crm_users where username='accountant1' limit 1),
  confirmed_at=now()-interval '8 days',
  confirmed_by=(select id from public.aman_crm_users where role='admin' limit 1)
 where sale_id in (select id from public.aman_acc_sales where code in ('S-0001','S-0003')) and seq in (7,1);

update public.aman_acc_installments set status='pending', received_at=now()-interval '1 day',
  received_note='العميل حوّل على حساب الشركة — بانتظار تأكيد المدير',
  received_by=(select id from public.aman_crm_users where username='accountant1' limit 1)
 where sale_id=(select id from public.aman_acc_sales where code='S-0003') and seq=2;

-- التزامات علينا
insert into public.aman_acc_payables(title,counterparty,category,amount,paid_amount,due_date,coverage_note,note,created_by,updated_by)
select v.title,v.cp,v.cat,v.amt,v.paid,v.due,v.cov,null,1,1
from (values
  ('قسط أرض مول الجامعة','مالك الأرض','أقساط أرض',4000000,1000000,date '2026-12-28','من تحصيل أقساط محلات مول الجامعة — متوقع ١.٢ مليون قبل الميعاد'),
  ('مستحقات مقاول التشطيبات','شركة البناء الحديثة','مقاولات',1800000,600000,date '2027-01-15','من دفعة بيع الوحدة A-14 (٥٥٠ ألف) + تحصيل متأخرات'),
  ('إيجار مقر الشركة','—','مصروفات تشغيل',180000,180000,date '2026-12-01','مسدّد')
) v(title,cp,cat,amt,paid,due,cov)
where not exists (select 1 from public.aman_acc_payables p where p.title=v.title);

-- خصومات مقررة
insert into public.aman_acc_deductions(user_id,period,amount,reason,decided_by,status)
select u.id,'2026-12',v.amt,v.rsn,
       (select id from public.aman_crm_users where role='sales_manager' limit 1),'pending'
from (values ('sales',300,'تأخير متكرر بدون إذن'),('sales',500,'غياب نص يوم بدون إخطار')) v(un,amt,rsn)
join public.aman_crm_users u on u.username=v.un
where not exists (select 1 from public.aman_acc_deductions d where d.reason=v.rsn);
