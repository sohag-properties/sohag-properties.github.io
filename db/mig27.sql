-- mig27: الريسيل — الإضافة للمسجلين بس (قرار المالك)، وبيانات البائع من حسابه
create or replace function public.aman_crm_resell_submit(p_token text, p_project_id bigint, p_unit_no text, p_kind text,
  p_area numeric, p_price numeric, p_note text, p_name text DEFAULT NULL, p_phone text DEFAULT NULL, p_img text DEFAULT NULL)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; nid bigint; pr text; vname text; vphone text;
begin
  me := public.aman_crm_auth(p_token);
  if coalesce(p_kind,'') not in ('commercial','residential') then raise exception 'حدد نوع الوحدة: تجاري أو سكني'; end if;
  vname := coalesce(nullif(trim(coalesce(me.name,'')),''), nullif(trim(coalesce(p_name,'')),''));
  vphone := coalesce(nullif(trim(coalesce(me.phone,'')),''), nullif(trim(coalesce(p_phone,'')),''));
  if vname is null then raise exception 'الاسم مش متسجل في حسابك'; end if;
  if length(regexp_replace(coalesce(vphone,''),'\D','','g'))<8 then
    raise exception 'رقم التليفون مش متسجل في حسابك — كلّم إدارة أمان';
  end if;
  if coalesce(p_price,0)<=0 then raise exception 'اكتب سعر البيع'; end if;
  select name into pr from public.aman_crm_projects where id=p_project_id;
  insert into public.aman_crm_resell(project_id,unit_no,kind,area,price,note,img,seller_name,seller_phone,seller_user_id,status)
  values (p_project_id,p_unit_no,p_kind,p_area,p_price,p_note,p_img,vname,vphone,me.id,'pending')
  returning id into nid;
  insert into public.aman_crm_notifs(title,body,target,target_role)
  values ('طلب ريسيل جديد محتاج موافقة',
          'الاسم: '||vname||' · التليفون: '||vphone||' · النوع: '||case p_kind when 'commercial' then 'تجاري' else 'سكني' end
          ||coalesce(' · المشروع: '||pr,'')||coalesce(' · الوحدة: '||p_unit_no,'')||coalesce(' · المساحة: '||p_area::text||' م²','')
          ||' · السعر: '||p_price::text||' ج.م · رقم الطلب #'||nid, 'role','sales_manager');
  insert into public.aman_crm_notifs(title,body,target,target_role)
  values ('طلب ريسيل جديد محتاج موافقة',
          'الاسم: '||vname||' · التليفون: '||vphone||' · النوع: '||case p_kind when 'commercial' then 'تجاري' else 'سكني' end
          ||coalesce(' · المشروع: '||pr,'')||coalesce(' · الوحدة: '||p_unit_no,'')||' · السعر: '||p_price::text||' ج.م · رقم الطلب #'||nid, 'role','admin');
  return jsonb_build_object('ok',true,'id',nid,'msg','تم رفع طلبك للموافقة — هيظهر في القسم بعد موافقة الشركة.');
end $f$;

notify pgrst, 'reload schema';
