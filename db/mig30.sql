-- mig30: قفل المحاولات — الدالة ترجّع خطأ كـ JSON بدل exception عشان العدّاد يتحفظ

create or replace function public.aman_crm_login(p_username text, p_password text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare u public.aman_crm_users; t text; k text; f public.aman_crm_login_fails; mins int; nf int;
begin
  k := lower(trim(coalesce(p_username,'')));
  select * into f from public.aman_crm_login_fails where username=k;
  if f.username is not null and f.locked_until is not null and f.locked_until > now() then
    mins := greatest(1, ceil(extract(epoch from (f.locked_until - now()))/60)::int);
    return jsonb_build_object('error','محاولات دخول غلط كتير — استنى '||mins||' دقيقة وجرب تاني','locked',true);
  end if;
  select * into u from public.aman_crm_users where lower(username)=k;
  if u.id is null or u.pass_hash is null or u.pass_hash <> extensions.crypt(p_password, u.pass_hash) then
    insert into public.aman_crm_login_fails(username,fails,last_fail,locked_until)
    values (k,1,now(),null)
    on conflict (username) do update set
      fails = case when public.aman_crm_login_fails.last_fail < now() - interval '15 minutes' then 1
                   else public.aman_crm_login_fails.fails + 1 end,
      last_fail = now()
    returning fails into nf;
    if nf >= 5 then
      update public.aman_crm_login_fails set locked_until = now() + interval '15 minutes' where username=k;
      return jsonb_build_object('error','محاولات دخول غلط كتير — الحساب مقفول ١٥ دقيقة','locked',true);
    end if;
    return jsonb_build_object('error','اسم المستخدم أو كلمة المرور غلط','fails',nf,'left',5-nf);
  end if;
  if u.role='platform' then raise exception 'الحساب ده مش بتاع تطبيق الشركة' using errcode='42501'; end if;
  if u.status='pending' then raise exception 'حسابك بانتظار موافقة المدير' using errcode='28000'; end if;
  if u.status='blocked' then raise exception 'الحساب موقوف — كلّم المدير' using errcode='28000'; end if;
  if u.status not in ('approved','pending','blocked') then
    raise exception 'الحساب محذوف — كلّم المدير' using errcode='28000';
  end if;
  delete from public.aman_crm_login_fails where username=k;
  t := encode(extensions.gen_random_bytes(24),'hex');
  insert into public.aman_crm_sessions(token,user_id) values (t,u.id);
  return jsonb_build_object('token',t,'user',to_jsonb(u)-'pass_hash');
end $f$;

notify pgrst, 'reload schema';
