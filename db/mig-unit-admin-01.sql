-- mig-unit-admin-01: صلاحيات المدير على كارت الوحدة (تعديل السعر / حذف / تمييز الحالة)
-- المدير (admin) والمدير العام (general_manager) بس. السيلز بيفضل زي ما هو: تغيير الحالة بس،
-- وممنوع عليه تعديل السعر أو حذف الوحدة.

-- 1) تعديل بيانات الوحدة (منها السعر) — مش بيعيد حساب الأقساط
create or replace function public.aman_crm_unit_edit(
  p_token text, p_id bigint,
  p_no text default null, p_type text default null,
  p_area numeric default null, p_garden_area numeric default null,
  p_price numeric default null, p_price_m2 numeric default null,
  p_floor text default null, p_note text default null, p_status text default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
declare u public.aman_crm_users; v public.aman_crm_units;
begin
  u := public.aman_crm_auth(p_token, array['admin','general_manager']);
  if p_id is null then raise exception 'الوحدة غير محددة'; end if;
  select * into v from public.aman_crm_units where id = p_id;
  if v.id is null then raise exception 'الوحدة مش موجودة'; end if;
  if p_status is not null and p_status not in ('available','reserved','sold','unavailable') then
    raise exception 'حالة غير معروفة';
  end if;
  if p_price is not null and p_price < 0 then raise exception 'السعر غلط'; end if;

  update public.aman_crm_units set
    no          = coalesce(nullif(trim(coalesce(p_no,'')),''), no),
    type        = coalesce(nullif(trim(coalesce(p_type,'')),''), type),
    area        = coalesce(p_area, area),
    garden_area = coalesce(p_garden_area, garden_area),
    price       = coalesce(p_price, price),
    -- الإجمالي بيتحدّث مع السعر بس لو الوحدة مفيهاش أقساط محسوبة، عشان ما نكسرش جدول أقساط قايم
    total       = case when coalesce(inst_count,0) = 0 and p_price is not null then p_price else total end,
    price_m2    = coalesce(p_price_m2, price_m2),
    floor       = coalesce(nullif(trim(coalesce(p_floor,'')),''), floor),
    note        = coalesce(p_note, note),
    status      = coalesce(p_status, status),
    updated_at  = now()
  where id = p_id
  returning * into v;

  return jsonb_build_object('ok',true,'id',v.id,'price',v.price,'total',v.total,'status',v.status);
end $function$;

-- 2) حذف وحدة واحدة — نهائي. ممنوع على وحدة عليها عميل أو مدفوع أو مبيعة.
create or replace function public.aman_crm_unit_del(p_token text, p_id bigint)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
declare u public.aman_crm_users; v public.aman_crm_units;
begin
  u := public.aman_crm_auth(p_token, array['admin','general_manager']);
  if p_id is null then raise exception 'الوحدة غير محددة'; end if;
  select * into v from public.aman_crm_units where id = p_id;
  if v.id is null then raise exception 'الوحدة مش موجودة'; end if;
  if v.client_id is not null or coalesce(v.paid,0) > 0 or v.status = 'sold' then
    raise exception 'الوحدة عليها عميل أو بيع — مش هتتحذف. حوّلها «متاح» الأول لو البيع اتلغى.';
  end if;
  delete from public.aman_crm_units where id = p_id;
  return jsonb_build_object('ok',true,'deleted',p_id,'no',v.no);
end $function$;

-- 3) المدير العام زي المدير في تغيير حالة الوحدة
create or replace function public.aman_crm_unit_set_status(p_token text, p_id bigint, p_status text)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin','general_manager','sales','sales_manager']);
  if p_status not in ('available','reserved','sold','unavailable') then raise exception 'حالة غير معروفة'; end if;
  update public.aman_crm_units set status = p_status, updated_at = now() where id = p_id;
  return jsonb_build_object('ok',true);
end $function$;

-- 4) حفظ/تعديل الوحدة من شاشة الإضافة: المدير العام مسموح له يعدّل زي المدير
--    (باقي جسم الدالة زي ما هو)
create or replace function public.aman_crm_unit_save(p_token text, p_id bigint, p_project_id bigint, p_no text, p_kind text, p_type text, p_area numeric, p_price numeric, p_status text, p_note text, p_img text, p_pay_type text DEFAULT NULL::text, p_price_m2 numeric DEFAULT NULL::numeric, p_floor text DEFAULT NULL::text, p_plot_no text DEFAULT NULL::text, p_jawar_no text DEFAULT NULL::text, p_years integer DEFAULT NULL::integer, p_inst_system text DEFAULT NULL::text, p_garden_area numeric DEFAULT NULL::numeric, p_garden_price_m2 numeric DEFAULT NULL::numeric, p_down_pct numeric DEFAULT NULL::numeric)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
declare u public.aman_crm_users; nid bigint;
  v_area numeric := coalesce(p_area,0);
  v_garea numeric := coalesce(p_garden_area,0);
  v_total numeric; v_down numeric; v_rem numeric; v_n integer; v_inst numeric;
begin
  u := public.aman_crm_auth(p_token, array['admin','general_manager','sales','sales_manager']);
  if p_id is not null and u.role not in ('admin','general_manager') then
    raise exception 'تعديل الوحدة للمدير فقط' using errcode='42501';
  end if;
  if coalesce(trim(p_no),'')='' then raise exception 'اكتب رقم الوحدة'; end if;

  v_total := round(coalesce(p_price_m2,0) * v_area + coalesce(p_garden_price_m2,0) * v_garea, 2);
  if v_total = 0 then v_total := coalesce(p_price,0); end if;

  if coalesce(p_pay_type,'cash')='install' then
    if coalesce(p_years,0) <= 0 then raise exception 'اكتب مدة التقسيط بالسنوات'; end if;
    if coalesce(p_inst_system,'quarter') not in ('quarter','semi') then raise exception 'نظام التقسيط ربع سنوي أو نصف سنوي'; end if;
    v_n := p_years * (case when p_inst_system='semi' then 2 else 4 end);
    v_down := round(v_total * coalesce(p_down_pct,0) / 100, 2);
    v_rem := v_total - v_down;
    v_inst := round(v_rem / v_n, 2);
  else
    v_n := null; v_down := null; v_rem := null; v_inst := null;
  end if;

  if p_id is null then
    insert into public.aman_crm_units(project_id,no,kind,type,area,price,status,note,img,
      pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,
      total,down_amount,remaining,inst_count,inst_amount)
    values (p_project_id,trim(p_no),coalesce(p_kind,'unit'),p_type,v_area,v_total,coalesce(p_status,'available'),p_note,p_img,
      coalesce(p_pay_type,'cash'),p_price_m2,p_floor,p_plot_no,p_jawar_no,p_years,p_inst_system,v_garea,p_garden_price_m2,p_down_pct,
      v_total,v_down,v_rem,v_n,v_inst)
    returning id into nid;
  else
    update public.aman_crm_units set project_id=coalesce(p_project_id,project_id),no=trim(p_no),type=p_type,area=v_area,
      price=v_total,status=coalesce(p_status,status),note=p_note,img=coalesce(p_img,img),
      pay_type=coalesce(p_pay_type,pay_type),price_m2=p_price_m2,floor=p_floor,plot_no=p_plot_no,jawar_no=p_jawar_no,
      years=p_years,inst_system=p_inst_system,garden_area=v_garea,garden_price_m2=p_garden_price_m2,down_pct=p_down_pct,
      total=v_total,down_amount=v_down,remaining=v_rem,inst_count=v_n,inst_amount=v_inst,updated_at=now()
    where id=p_id returning id into nid;
  end if;

  return jsonb_build_object('ok',true,'id',nid,'total',v_total,'down',v_down,'remaining',v_rem,'inst_count',v_n,'inst_amount',v_inst);
end $function$;

notify pgrst, 'reload schema';
