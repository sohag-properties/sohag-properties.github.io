-- mig26: قسم الريسيل العام — إضافة بيع من العميل + موافقة مدير المبيعات/المدير + إشعارات

-- mig26: قسم الريسيل العام — العميل يضيف بيع، وموافقة مدير المبيعات أو المدير قبل النشر، وإشعار للوحة
create table if not exists public.aman_crm_resell(
  id bigserial primary key,
  project_id bigint,
  unit_no text,
  kind text not null default 'commercial',
  area numeric,
  price numeric,
  note text,
  img text,
  seller_name text,
  seller_phone text,
  seller_user_id bigint,
  status text not null default 'pending',
  created_at timestamp with time zone not null default now(),
  approved_by bigint,
  approved_at timestamp with time zone
);
alter table public.aman_crm_resell enable row level security;

create or replace function public.aman_crm_resell_submit(p_token text, p_project_id bigint, p_unit_no text, p_kind text,
  p_area numeric, p_price numeric, p_note text, p_name text, p_phone text, p_img text DEFAULT NULL)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; nid bigint; pr text;
begin
  if p_token is not null and length(p_token)>10 then
    select * into me from public.aman_crm_auth(p_token);
  end if;
  if coalesce(p_kind,'') not in ('commercial','residential') then raise exception 'حدد نوع الوحدة: تجاري أو سكني'; end if;
  if coalesce(trim(p_name),'')='' or length(regexp_replace(coalesce(p_phone,''),'\D','','g'))<8 then
    raise exception 'الاسم ورقم التليفون مطلوبين';
  end if;
  if coalesce(p_price,0)<=0 then raise exception 'اكتب سعر البيع'; end if;
  select name into pr from public.aman_crm_projects where id=p_project_id;
  insert into public.aman_crm_resell(project_id,unit_no,kind,area,price,note,img,seller_name,seller_phone,seller_user_id,status)
  values (p_project_id,p_unit_no,p_kind,p_area,p_price,p_note,p_img,trim(p_name),trim(p_phone),me.id,'pending')
  returning id into nid;
  insert into public.aman_crm_notifs(title,body,target,target_role)
  values ('طلب ريسيل جديد محتاج موافقة',
          'الاسم: '||trim(p_name)||' · التليفون: '||trim(p_phone)||' · النوع: '||case p_kind when 'commercial' then 'تجاري' else 'سكني' end
          ||coalesce(' · المشروع: '||pr,'')||coalesce(' · الوحدة: '||p_unit_no,'')||coalesce(' · المساحة: '||p_area::text||' م²','')
          ||' · السعر: '||p_price::text||' ج.م · رقم الطلب #'||nid, 'role','sales_manager');
  insert into public.aman_crm_notifs(title,body,target,target_role)
  values ('طلب ريسيل جديد محتاج موافقة',
          'الاسم: '||trim(p_name)||' · التليفون: '||trim(p_phone)||' · النوع: '||case p_kind when 'commercial' then 'تجاري' else 'سكني' end
          ||coalesce(' · المشروع: '||pr,'')||coalesce(' · الوحدة: '||p_unit_no,'')||' · السعر: '||p_price::text||' ج.م · رقم الطلب #'||nid, 'role','admin');
  return jsonb_build_object('ok',true,'id',nid,'msg','تم رفع طلبك للموافقة — هيظهر في القسم بعد موافقة الشركة.');
end $f$;

create or replace function public.aman_crm_resell_list(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; can boolean := false;
begin
  if p_token is not null and length(p_token)>10 then
    begin select * into me from public.aman_crm_auth(p_token); exception when others then me.id := null; end;
  end if;
  can := coalesce(me.role in ('admin','sales_manager'),false);
  return jsonb_build_object(
    'can_moderate', can,
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id',r.id,'kind',r.kind,'project',pr.name,'project_id',r.project_id,'unit_no',r.unit_no,
        'area',r.area,'price',r.price,'note',r.note,'img',r.img,
        'seller_name',r.seller_name,'seller_phone',case when can then r.seller_phone end,
        'status',r.status,'at',to_char(r.created_at,'YYYY-MM-DD HH24:MI'),
        'sales_name',(select su.name from public.aman_crm_users su where su.id=pr.sales_id),
        'sales_phone',(select su.phone from public.aman_crm_users su where su.id=pr.sales_id)
      ) order by (r.status='pending') desc, r.id desc)
      from public.aman_crm_resell r left join public.aman_crm_projects pr on pr.id=r.project_id
      where (can and r.status in ('pending','approved')) or (not can and r.status='approved')),'[]'::jsonb));
end $f$;

create or replace function public.aman_crm_resell_set(p_token text, p_id bigint, p_status text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; r public.aman_crm_resell;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  if p_status not in ('approved','rejected') then raise exception 'حالة غير معروفة'; end if;
  select * into r from public.aman_crm_resell where id=p_id;
  if r.id is null then raise exception 'الطلب غير موجود'; end if;
  update public.aman_crm_resell set status=p_status, approved_by=me.id, approved_at=now() where id=p_id;
  if r.seller_user_id is not null then
    insert into public.aman_crm_notifs(title,body,target,target_user)
    values (case when p_status='approved' then 'تمت الموافقة على إعلان الريسيل' else 'إعلان الريسيل ما اتنشرش' end,
            case when p_status='approved' then 'إعلانك بقى ظاهر في قسم الريسيل على صفحة الشركة.' else 'الشركة راجعت الإعلان ومحتاج تعديل — كلّمنا للتفاصيل.' end,
            'user', r.seller_user_id);
  end if;
  return jsonb_build_object('ok',true);
end $f$;

notify pgrst, 'reload schema';
