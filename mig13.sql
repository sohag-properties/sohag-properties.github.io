-- mig13: فورم الوحدة الكامل (كاش/تقسيط + سعر المتر + الحديقة/الأريا + المقدم + القسط)
alter table public.aman_crm_units add column if not exists pay_type text;
alter table public.aman_crm_units add column if not exists price_m2 numeric;
alter table public.aman_crm_units add column if not exists floor text;
alter table public.aman_crm_units add column if not exists plot_no text;
alter table public.aman_crm_units add column if not exists jawar_no text;
alter table public.aman_crm_units add column if not exists years integer;
alter table public.aman_crm_units add column if not exists inst_system text;
alter table public.aman_crm_units add column if not exists garden_area numeric;
alter table public.aman_crm_units add column if not exists garden_price_m2 numeric;
alter table public.aman_crm_units add column if not exists down_pct numeric;
alter table public.aman_crm_units add column if not exists total numeric;
alter table public.aman_crm_units add column if not exists down_amount numeric;
alter table public.aman_crm_units add column if not exists remaining numeric;
alter table public.aman_crm_units add column if not exists inst_count integer;
alter table public.aman_crm_units add column if not exists inst_amount numeric;

drop function if exists public.aman_crm_unit_save(text,bigint,bigint,text,text,text,numeric,numeric,text,text,text);

create or replace function public.aman_crm_unit_save(
  p_token text, p_id bigint, p_project_id bigint, p_no text, p_kind text, p_type text,
  p_area numeric, p_price numeric, p_status text, p_note text, p_img text,
  p_pay_type text default null, p_price_m2 numeric default null, p_floor text default null,
  p_plot_no text default null, p_jawar_no text default null, p_years integer default null,
  p_inst_system text default null, p_garden_area numeric default null, p_garden_price_m2 numeric default null,
  p_down_pct numeric default null)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users; nid bigint;
  v_area numeric := coalesce(p_area,0);
  v_garea numeric := coalesce(p_garden_area,0);
  v_total numeric; v_down numeric; v_rem numeric; v_n integer; v_inst numeric;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales']);
  if p_id is not null and u.role<>'admin' then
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
end $$;

grant execute on function public.aman_crm_unit_save(text,bigint,bigint,text,text,text,numeric,numeric,text,text,text,text,numeric,text,text,text,integer,text,numeric,numeric,numeric) to anon, authenticated;

-- بيانات الوحدة تظهر في القايمة (units RPC) بالحقول الجديدة — نفس سلوك النسخة القديمة
create or replace function public.aman_crm_units(p_token text, p_project_id bigint default null)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users; see_price boolean;
begin
  u := public.aman_crm_auth(p_token);
  see_price := u.role in ('admin','sales');
  return jsonb_build_object(
   'see_price', see_price,
   'units', coalesce((select jsonb_agg(jsonb_build_object(
      'id',x.id,'project_id',x.project_id,'project',pr.name,'no',x.no,'kind',x.kind,'type',x.type,
      'area',x.area,'status',x.status,'img',x.img,'note',x.note,'paid',x.paid,
      'price', case when see_price then x.price end,
      'down', case when see_price then x.down end,
      'pay_type',x.pay_type,'price_m2',case when see_price then x.price_m2 end,
      'floor',x.floor,'plot_no',x.plot_no,'jawar_no',x.jawar_no,
      'years',x.years,'inst_system',x.inst_system,
      'garden_area',x.garden_area,'garden_price_m2',case when see_price then x.garden_price_m2 end,
      'down_pct',x.down_pct,'total',case when see_price then x.total end,
      'down_amount',case when see_price then x.down_amount end,
      'remaining',case when see_price then x.remaining end,
      'inst_count',x.inst_count,'inst_amount',case when see_price then x.inst_amount end,
      'client', cl.name, 'client_id', x.client_id, 'broker', b.name, 'broker_id', x.broker_id,
      'at',to_char(x.updated_at,'YYYY-MM-DD')) order by x.project_id, x.no::text)
    from public.aman_crm_units x
    join public.aman_crm_projects pr on pr.id=x.project_id
    left join public.aman_crm_clients cl on cl.id=x.client_id
    left join public.aman_crm_users b on b.id=x.broker_id
    where (p_project_id is null or x.project_id=p_project_id)
      and (u.role<>'broker' or x.status<>'unavailable')),'[]'::jsonb));
end $$;

grant execute on function public.aman_crm_units(text,bigint) to anon, authenticated;

notify pgrst, 'reload schema';
