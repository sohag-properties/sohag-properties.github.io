-- mig23: صفحة المشروع العامة — إضافة نظام الدفع وسنوات التقسيط لبيانات الوحدة (من غير أي سعر)
CREATE OR REPLACE FUNCTION public.aman_crm_public_project(p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare p public.aman_crm_projects; s public.aman_crm_users; j jsonb;
begin
  select * into p from public.aman_crm_projects where id=p_id and active;
  if p.id is null then raise exception 'المشروع غير موجود'; end if;
  select u.* into s from public.aman_crm_users u
   where u.role='sales' and u.status='approved' and coalesce(u.phone,'')<>''
     and (p.sales_id is null or u.id=p.sales_id)
   order by (u.id=p.sales_id) desc, u.id limit 1;
  select jsonb_build_object(
    'id',p.id,'name',p.name,'descr',p.descr,'location',p.location,'photo',p.photo,'video',p.video,
    'status',p.status,'installment_years',p.installment_years,'down_pct',p.down_pct,
    'units', coalesce((select jsonb_agg(jsonb_build_object('no',x.no,'type',x.type,'area',x.area,'status',x.status,
        'img',x.img,'pay_type',x.pay_type,'years',x.years,'inst_system',x.inst_system) order by x.id)
       from public.aman_crm_units x where x.project_id=p.id),'[]'::jsonb),
    'sales', case when s.id is null then null else jsonb_build_object('name',s.name,'phone',s.phone) end
  ) into j;
  return j;
end $function$;

notify pgrst, 'reload schema';
