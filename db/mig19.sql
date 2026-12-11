-- mig19: قرار المالك في س١ — مدير المبيعات معاه صلاحيات المدير ما عدا حذف الحسابات
-- user_add/user_update بقوا متاحين لمدير المبيعات (سيلز/بروكر/عميل بس)، وuser_delete فضل للمدير فقط

CREATE OR REPLACE FUNCTION public.aman_crm_user_add(p_token text, p_name text, p_username text, p_password text, p_role text, p_phone text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; nid bigint;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  if p_role not in ('admin','sales','sales_manager','broker','client') then raise exception 'دور غير معروف'; end if;
  if u.role='sales_manager' and p_role not in ('sales','broker','client') then raise exception 'مالكش صلاحية تعمل حساب بالدور ده'; end if;
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' then
    raise exception 'املأ كل الحقول';
  end if;
  if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  if exists(select 1 from public.aman_crm_users where lower(username)=lower(trim(p_username))) then
    raise exception 'اسم المستخدم مستخدم قبل كده';
  end if;
  insert into public.aman_crm_users(name,username,pass_hash,role,status,phone)
  values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),p_role,'approved',p_phone)
  returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_user_update(p_token text, p_id bigint, p_name text, p_phone text, p_username text, p_role text, p_password text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; t public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  select * into t from public.aman_crm_users where id=p_id;
  if t.id is null then raise exception 'المستخدم غير موجود'; end if;
  if t.role='admin' then raise exception 'حساب المدير بيتعدل من لوحة المنصة'; end if;
  if t.status='deleted' then raise exception 'الحساب محذوف'; end if;
  if u.role='sales_manager' and t.role not in ('sales','broker','client') then raise exception 'الحساب ده مش من صلاحيتك'; end if;
  if p_role not in ('sales','sales_manager','broker','client') then raise exception 'دور غير معروف'; end if;
  if u.role='sales_manager' and p_role not in ('sales','broker','client') then raise exception 'مالكش صلاحية تحوّل الحساب للدور ده'; end if;
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' then raise exception 'املأ الاسم واسم المستخدم'; end if;
  if exists(select 1 from public.aman_crm_users where lower(username)=lower(trim(p_username)) and id<>p_id) then
    raise exception 'اسم المستخدم مستخدم قبل كده';
  end if;
  if coalesce(p_password,'')<>'' and length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  update public.aman_crm_users set name=trim(p_name), phone=p_phone, username=trim(p_username), role=p_role,
    pass_hash = case when coalesce(p_password,'')<>'' then extensions.crypt(p_password, extensions.gen_salt('bf')) else pass_hash end
   where id=p_id;
  if coalesce(p_password,'')<>'' then delete from public.aman_crm_sessions where user_id=p_id; end if;
  return jsonb_build_object('ok',true,'id',p_id);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_user_delete(p_token text, p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; t public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin']);
  select * into t from public.aman_crm_users where id=p_id;
  if t.id is null then raise exception 'المستخدم غير موجود'; end if;
  if t.role='admin' then raise exception 'حساب المدير مش بيتحذف من هنا'; end if;
  if t.id=u.id then raise exception 'متقدرش تحذف حسابك انت'; end if;
  update public.aman_crm_users
     set status='deleted', pass_hash=null,
         username = case when position('#del' in coalesce(username,''))>0 then username else coalesce(username,'user')||'#del'||p_id end
   where id=p_id;
  delete from public.aman_crm_sessions where user_id=p_id;
  return jsonb_build_object('ok',true,'id',p_id);
end $function$;

