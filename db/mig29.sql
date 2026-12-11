-- mig29: أمان الجلسات — انتهاء بعد 30 يوم من آخر استخدام + قفل 15 دقيقة بعد 5 محاولات دخول غلط

create table if not exists public.aman_crm_login_fails(
  username text primary key,
  fails int not null default 0,
  last_fail timestamptz not null default now(),
  locked_until timestamptz
);
alter table public.aman_crm_login_fails enable row level security;

-- الجلسة تنتهي لو آخر استخدام عدّى 30 يوم
create or replace function public.aman_crm_auth(p_token text, p_roles text[] DEFAULT NULL::text[])
returns public.aman_crm_users language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare u public.aman_crm_users;
begin
  if p_token is null or length(p_token)<10 then raise exception 'سجّل الدخول الأول' using errcode='28000'; end if;
  select us.* into u from public.aman_crm_sessions s join public.aman_crm_users us on us.id=s.user_id
   where s.token=p_token and us.status='approved'
     and coalesce(s.last_seen,s.created_at) > now() - interval '30 days';
  if u.id is null then raise exception 'الجلسة انتهت — سجّل الدخول تاني' using errcode='28000'; end if;
  if p_roles is not null and not (u.role = any(p_roles)) then
    raise exception 'مالكش صلاحية للعملية دي' using errcode='42501';
  end if;
  update public.aman_crm_sessions set last_seen=now() where token=p_token;
  return u;
end $f$;

-- تسجيل الدخول: قفل 15 دقيقة بعد 5 محاولات غلط
create or replace function public.aman_crm_login(p_username text, p_password text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare u public.aman_crm_users; t text; k text; f public.aman_crm_login_fails; mins int;
begin
  k := lower(trim(coalesce(p_username,'')));
  select * into f from public.aman_crm_login_fails where username=k;
  if f.username is not null and f.locked_until is not null and f.locked_until > now() then
    mins := greatest(1, ceil(extract(epoch from (f.locked_until - now()))/60)::int);
    raise exception 'محاولات دخول غلط كتير — استنى % دقيقة وجرب تاني', mins using errcode='28000';
  end if;
  select * into u from public.aman_crm_users where lower(username)=k;
  if u.id is null or u.pass_hash is null or u.pass_hash <> extensions.crypt(p_password, u.pass_hash) then
    insert into public.aman_crm_login_fails(username,fails,last_fail,locked_until)
    values (k,1,now(),null)
    on conflict (username) do update set
      fails = case when public.aman_crm_login_fails.last_fail < now() - interval '15 minutes' then 1
                   else public.aman_crm_login_fails.fails + 1 end,
      last_fail = now(),
      locked_until = case when (case when public.aman_crm_login_fails.last_fail < now() - interval '15 minutes' then 1
                   else public.aman_crm_login_fails.fails + 1 end) >= 5 then now() + interval '15 minutes' else null end;
    raise exception 'اسم المستخدم أو كلمة المرور غلط' using errcode='28P01';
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
