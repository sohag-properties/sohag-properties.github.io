-- mig22: قسم «فرص استثمارية» — جدول + حفظ/حذف/قراءة


create table if not exists public.aman_crm_opps(
  id bigserial primary key,
  title text not null,
  kind text not null default 'residential',
  project_id bigint,
  location text,
  area numeric,
  price numeric,
  yield_pct numeric,
  note text,
  img text,
  featured boolean not null default false,
  sort int not null default 0,
  active boolean not null default true,
  created_by bigint,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);
alter table public.aman_crm_opps enable row level security;

CREATE OR REPLACE FUNCTION public.aman_crm_opp_save(p_token text, p_id bigint, p_title text, p_kind text, p_project_id bigint, p_location text, p_area numeric, p_price numeric, p_yield_pct numeric, p_note text, p_img text, p_featured boolean DEFAULT NULL::boolean, p_sort integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare u public.aman_crm_users; nid bigint; ft boolean; sr int;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales_manager','sales']);
  if coalesce(trim(p_title),'')='' then raise exception 'عنوان الفرصة مطلوب'; end if;
  if coalesce(p_kind,'') not in ('commercial','residential','admin') then raise exception 'نوع الفرصة غلط'; end if;
  if p_yield_pct is not null and (p_yield_pct<0 or p_yield_pct>100) then raise exception 'العائد لازم بين ٠ و١٠٠'; end if;
  -- الترتيب والتثبيت في المقدمة للمدير ومدير المبيعات بس
  if u.role in ('admin','sales_manager') then ft := p_featured; sr := p_sort; end if;
  if p_id is null then
    insert into public.aman_crm_opps(title,kind,project_id,location,area,price,yield_pct,note,img,featured,sort,created_by)
    values (trim(p_title),p_kind,p_project_id,p_location,p_area,p_price,p_yield_pct,p_note,p_img,coalesce(ft,false),coalesce(sr,0),u.id)
    returning id into nid;
  else
    update public.aman_crm_opps set title=trim(p_title), kind=p_kind, project_id=p_project_id, location=p_location,
      area=p_area, price=p_price, yield_pct=p_yield_pct, note=p_note, img=p_img,
      featured=coalesce(ft,featured), sort=coalesce(sr,sort), updated_at=now()
     where id=p_id returning id into nid;
    if nid is null then raise exception 'الفرصة غير موجودة'; end if;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_opp_del(p_token text, p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  update public.aman_crm_opps set active=false, updated_at=now() where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_opps(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token);
  return jsonb_build_object('can_edit', u.role in ('admin','sales_manager','sales'),
    'can_order', u.role in ('admin','sales_manager'),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id',o.id,'title',o.title,'kind',o.kind,'project',pr.name,'project_id',o.project_id,
        'location',o.location,'area',o.area,'price',o.price,'yield_pct',o.yield_pct,'note',o.note,'img',o.img,
        'featured',o.featured,'sort',o.sort,'active',o.active,
        'created_by_name',cu.name,'at',to_char(o.created_at,'YYYY-MM-DD')) order by o.featured desc, o.sort, o.id desc)
      from public.aman_crm_opps o
      left join public.aman_crm_projects pr on pr.id=o.project_id
      left join public.aman_crm_users cu on cu.id=o.created_by
      where o.active),'[]'::jsonb));
end $function$;

