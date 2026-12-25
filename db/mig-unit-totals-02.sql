-- mig-unit-totals-02: تلات أرقام واضحة للمدير
--   إجمالي المبيعات = قيمة الوحدات المبيعة (بعد استبعاد أي وحدة ليها بيع مسجّل في الدفتر) + إجمالي دفتر المبيعات
--   المحصل        = المدفوع فعليًا على الوحدات غير المسجّلة في الدفتر + (المقدم + الأقساط المدفوعة) في الدفتر
--   الأقساط المتبقية = إجمالي المبيعات − المحصل
-- قاعدة مصدر واحد: أي وحدة ليها بيع في الدفتر (نفس المشروع + نفس رقم الوحدة) بتتحسب من الدفتر بس.
create or replace function public.aman_crm_units_totals(p_token text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  me public.aman_crm_users;
  n_av int; n_rs int; n_sd int; n_na int;
  v_all numeric; v_sold numeric; v_paid numeric;
  n_ledger int; v_excl numeric; v_paid_excl numeric;
  v_ledger_val numeric; v_ledger_paid numeric;
  v_sales numeric; v_coll numeric;
begin
  me := public.aman_crm_auth(p_token, array['admin','general_manager','accountant','sales_manager','sales']);

  select count(*) filter (where status='available'),
         count(*) filter (where status='reserved'),
         count(*) filter (where status='sold'),
         count(*) filter (where status='unavailable'),
         coalesce(sum(price),0),
         coalesce(sum(price) filter (where status='sold'),0),
         coalesce(sum(paid) filter (where status='sold'),0)
    into n_av, n_rs, n_sd, n_na, v_all, v_sold, v_paid
  from public.aman_crm_units;

  -- وحدات مبيعة ولها بيع مسجّل في دفتر المحاسبة (بتتحسب من الدفتر، مش من الوحدة)
  select count(*), coalesce(sum(u.price),0), coalesce(sum(u.paid),0)
    into n_ledger, v_excl, v_paid_excl
  from public.aman_crm_units u
  join public.aman_acc_sales s
    on s.project_id = u.project_id
   and trim(coalesce(s.unit_label,'')) = trim(coalesce(u.no,''))
  where u.status='sold';

  -- الدفتر: إجمالي المبيعات + المدفوع (مقدم + أقساط مؤكدة الدفع)
  select coalesce(sum(s.total_value),0),
         coalesce(sum(s.paid_upfront),0)
           + coalesce((select sum(i.amount) from public.aman_acc_installments i where i.status='paid'),0)
    into v_ledger_val, v_ledger_paid
  from public.aman_acc_sales s;

  v_sales := (v_sold - v_excl) + v_ledger_val;
  v_coll  := (v_paid - v_paid_excl) + v_ledger_paid;

  return jsonb_build_object(
    'available', n_av,
    'reserved', n_rs,
    'sold', n_sd,
    'unavailable', n_na,
    'units_value', v_all,
    'sold_value', v_sold - v_excl,
    'sales_total', v_sales,
    'collected', v_coll,
    'remaining', v_sales - v_coll,
    'ledger_value', v_ledger_val,
    'ledger_paid', v_ledger_paid,
    'ledger_matched', n_ledger
  );
end $function$;

notify pgrst, 'reload schema';
