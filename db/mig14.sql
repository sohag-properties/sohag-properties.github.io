create or replace function public.aman_crm_login(p_username text, p_password text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $f$
declare u public.aman_crm_users; t text;
begin
  select * into u from public.aman_crm_users where lower(username)=lower(trim(p_username));
  if u.id is null or u.pass_hash is null or u.pass_hash <> extensions.crypt(p_password, u.pass_hash) then
    raise exception 'اسم المستخدم أو كلمة المرور غلط' using errcode='28P01';
  end if;
  if u.role='platform' then raise exception 'الحساب ده مش بتاع تطبيق الشركة' using errcode='42501'; end if;
  if u.status='pending' then raise exception 'حسابك بانتظار موافقة المدير' using errcode='28000'; end if;
  if u.status='blocked' then raise exception 'الحساب موقوف — كلّم المدير' using errcode='28000'; end if;
  if u.status not in ('approved','pending','blocked') then
    raise exception 'الحساب محذوف — كلّم المدير' using errcode='28000';
  end if;
  t := encode(extensions.gen_random_bytes(24),'hex');
  insert into public.aman_crm_sessions(token,user_id) values (t,u.id);
  return jsonb_build_object('token',t,'user',to_jsonb(u)-'pass_hash');
end $f$;

create or replace function public.aman_crm_user_update(p_token text, p_id bigint, p_name text, p_phone text, p_username text, p_role text, p_password text default null)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $f$
declare u public.aman_crm_users; t public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin']);
  select * into t from public.aman_crm_users where id=p_id;
  if t.id is null then raise exception 'المستخدم غير موجود'; end if;
  if t.role='admin' then raise exception 'حساب المدير بيتعدل من لوحة المنصة'; end if;
  if t.status='deleted' then raise exception 'الحساب محذوف'; end if;
  if p_role not in ('sales','broker') then raise exception 'دور غير معروف'; end if;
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
end $f$;

create or replace function public.aman_crm_user_delete(p_token text, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $f$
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
end $f$;

notify pgrst, 'reload schema';
