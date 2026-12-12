-- mig-unit-totals-01: إجمالي الوحدات من حالة الوحدة نفسها (متاح/محجوز/مبيع/غير متاح)
-- + قيمة المبيع والمحصّل والمتبقي، بقاعدة مصدر واحد: أي وحدة ليها بيع مسجّل في دفتر
-- المحاسبة (نفس المشروع + نفس رقم الوحدة) بتتشال من حساب الوحدات عشان مايحصلش عدّ مزدوج.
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
  n_ledger int; v_excl numeric;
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

  select count(*), coalesce(sum(u.price),0)
    into n_ledger, v_excl
  from public.aman_crm_units u
  join public.aman_acc_sales s
    on s.project_id = u.project_id
   and trim(coalesce(s.unit_label,'')) = trim(coalesce(u.no,''))
  where u.status='sold';

  return jsonb_build_object(
    'available', n_av,
    'reserved', n_rs,
    'sold', n_sd,
    'unavailable', n_na,
    'units_value', v_all,
    'sold_value', v_sold - v_excl,
    'collected', v_paid,
    'remaining', (v_sold - v_excl) - v_paid,
    'ledger_matched', n_ledger
  );
end $function$;

notify pgrst, 'reload schema';
