-- mig41: الريسيل — موافقة/رفض بسبب + تعديل وحذف من لوحة المدير + رجوع الطلبات المنشورة من غير موافقة
-- (الحذف هنا مسموح للمدير بس، لأنه إعلان مش قيد مالي — استثناء مقصود من قاعدة «مفيش حذف»)

-- سجل العمليات مربوط بعميل؛ قرارات الريسيل مش مربوطة بعميل، فنسمح بـ null
alter table public.aman_crm_logs alter column client_id drop not null;

alter table public.aman_crm_resell add column if not exists reject_reason text;
alter table public.aman_crm_resell add column if not exists decided_by bigint;
alter table public.aman_crm_resell add column if not exists decided_at timestamptz;

-- ١) أي صف اتنشر من غير قرار مدير يترجّع «بانتظار الموافقة»
update public.aman_crm_resell
   set status='pending', approved_by=null, approved_at=null
 where status='approved' and approved_by is null;

-- ٢) الإرسال: pending دايماً ومهما كان اللي بيبعت
create or replace function public.aman_crm_resell_submit(p_token text, p_project_id bigint, p_unit_no text, p_kind text, p_area numeric, p_price numeric, p_note text, p_name text default null, p_phone text default null, p_img text default null)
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
  insert into public.aman_crm_resell(project_id,unit_no,kind,area,price,note,img,seller_name,seller_phone,seller_user_id,status,approved_by,approved_at,decided_by,decided_at)
  values (p_project_id,p_unit_no,p_kind,p_area,p_price,p_note,p_img,vname,vphone,me.id,'pending',null,null,null,null)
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

-- ٣) قرار المدير: موافق / مش موافق (بسبب)
create or replace function public.aman_crm_resell_decide(p_token text, p_id bigint, p_ok boolean, p_reason text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; r public.aman_crm_resell; rs text;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  select * into r from public.aman_crm_resell where id=p_id;
  if r.id is null then raise exception 'الطلب غير موجود'; end if;
  if p_ok then
    update public.aman_crm_resell
       set status='approved', approved_by=me.id, approved_at=now(), decided_by=me.id, decided_at=now(), reject_reason=null
     where id=p_id;
  else
    rs := nullif(trim(coalesce(p_reason,'')),'');
    if rs is null then raise exception 'اكتب سبب الرفض'; end if;
    update public.aman_crm_resell
       set status='rejected', approved_by=null, approved_at=null, decided_by=me.id, decided_at=now(), reject_reason=left(rs,300)
     where id=p_id;
  end if;
  if r.seller_user_id is not null then
    insert into public.aman_crm_notifs(title,body,target,target_user,from_user)
    values (case when p_ok then 'تمت الموافقة على إعلان الريسيل' else 'إعلان الريسيل ما اتنشرش' end,
            case when p_ok then 'إعلانك بقى ظاهر في قسم الريسيل على صفحة الشركة.'
                 else 'الشركة راجعت الإعلان: '||rs end,
            'user', r.seller_user_id, me.id);
  end if;
  insert into public.aman_crm_logs(client_id,by_user,body)
  values (null, me.id, (case when p_ok then 'موافقة على إعلان ريسيل #' else 'رفض إعلان ريسيل #' end)||p_id||' — '||coalesce(me.name,'')||coalesce(' · سبب: '||rs,''));
  return jsonb_build_object('ok',true,'status',case when p_ok then 'approved' else 'rejected' end);
end $f$;

-- ٤) تعديل الإعلان من لوحة المدير
create or replace function public.aman_crm_resell_edit(p_token text, p_id bigint, p_price numeric default null, p_note text default null,
  p_img text default null, p_phone text default null, p_unit_no text default null, p_area numeric default null, p_kind text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; r public.aman_crm_resell; before_txt text;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  select * into r from public.aman_crm_resell where id=p_id;
  if r.id is null then raise exception 'الإعلان غير موجود'; end if;
  if p_kind is not null and p_kind not in ('commercial','residential') then raise exception 'نوع غير معروف'; end if;
  before_txt := 'السعر '||coalesce(r.price::text,'—')||' · الوحدة '||coalesce(r.unit_no,'—')||' · المساحة '||coalesce(r.area::text,'—');
  update public.aman_crm_resell set
    price      = coalesce(p_price, price),
    note       = coalesce(p_note, note),
    img        = coalesce(p_img, img),
    seller_phone = coalesce(nullif(trim(p_phone),''), seller_phone),
    unit_no    = coalesce(p_unit_no, unit_no),
    area       = coalesce(p_area, area),
    kind       = coalesce(p_kind, kind)
  where id=p_id;
  insert into public.aman_crm_logs(client_id,by_user,body)
  values (null, me.id, 'تعديل إعلان ريسيل #'||p_id||' — '||coalesce(me.name,'')||' · قبل: '||before_txt);
  return jsonb_build_object('ok',true);
end $f$;

-- ٥) حذف الإعلان (المدير بس)
create or replace function public.aman_crm_resell_del(p_token text, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; r public.aman_crm_resell;
begin
  me := public.aman_crm_auth(p_token, array['admin']);
  select * into r from public.aman_crm_resell where id=p_id;
  if r.id is null then raise exception 'الإعلان غير موجود'; end if;
  delete from public.aman_crm_resell where id=p_id;
  insert into public.aman_crm_logs(client_id,by_user,body)
  values (null, me.id, 'حذف إعلان ريسيل #'||p_id||' — '||coalesce(me.name,'')||' · '||coalesce(r.seller_name,'')||' · '||coalesce(r.price::text,''));
  if r.seller_user_id is not null then
    insert into public.aman_crm_notifs(title,body,target,target_user,from_user)
    values ('إعلان الريسيل اتشال','الشركة شالت إعلان الريسيل من القسم. كلّمنا لو محتاج تعرف السبب.','user', r.seller_user_id, me.id);
  end if;
  return jsonb_build_object('ok',true);
end $f$;

-- ٦) القائمة: المدير يشوف (بانتظار/منشور/مرفوض) مع سبب الرفض، والزوار يشوفوا المنشور بس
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
    'can_delete', coalesce(me.role='admin',false),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id',r.id,'kind',r.kind,'project',pr.name,'project_id',r.project_id,'unit_no',r.unit_no,
        'area',r.area,'price',r.price,'note',r.note,'img',r.img,
        'seller_name',r.seller_name,'seller_phone',case when can then r.seller_phone end,
        'status',r.status,'at',to_char(r.created_at,'YYYY-MM-DD HH24:MI'),
        'reject_reason',case when can then r.reject_reason end,
        'decided_by_name',(select du.name from public.aman_crm_users du where du.id=r.decided_by),
        'decided_at',to_char(r.decided_at,'YYYY-MM-DD HH24:MI'),
        'sales_name',(select su.name from public.aman_crm_users su where su.id=pr.sales_id),
        'sales_phone',(select su.phone from public.aman_crm_users su where su.id=pr.sales_id)
      ) order by (r.status='pending') desc, r.id desc)
      from public.aman_crm_resell r left join public.aman_crm_projects pr on pr.id=r.project_id
      where (can and r.status in ('pending','approved','rejected')) or (not can and r.status='approved')),'[]'::jsonb));
end $f$;

notify pgrst, 'reload schema';
