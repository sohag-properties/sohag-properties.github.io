-- mig48: باسورد لوحة المالك = نفس باسورد لوحة تطبيق سوهاج العقارية (حساب السحابة admin@sohag-new.app)
-- التحقق بيتم على bcrypt بتاع auth.users في نفس المشروع — مفيش باسورد ولا hash بيتخزن في أمان.
create or replace function public.aman_crm_owner_login(p_password text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $f$
declare h text; em text; t text;
begin
  select coalesce((select value from public.aman_crm_config where key='owner_panel_email'),'admin@sohag-new.app') into em;
  select u.encrypted_password into h from auth.users u where lower(u.email)=lower(em) and u.encrypted_password is not null limit 1;

  if h is not null and h <> '' then
    if extensions.crypt(coalesce(p_password,''), h) <> h then
      perform pg_sleep(0.4);
      return jsonb_build_object('ok',false,'error','الباسورد غلط');
    end if;
  else
    -- احتياطي: hash محلي (لو حساب السحابة مش موجود)
    select value into h from public.aman_crm_config where key='owner_panel_pw';
    if h is null or h='' then return jsonb_build_object('ok',false,'error','لوحة المالك لسه متظبطتش — باسورد اللوحة مش متسجل'); end if;
    if encode(digest(coalesce(p_password,''),'sha256'),'hex') <> h then
      perform pg_sleep(0.4);
      return jsonb_build_object('ok',false,'error','الباسورد غلط');
    end if;
  end if;

  t := 'own_'||encode(gen_random_bytes(24),'hex');
  insert into public.aman_crm_owner_sessions(token) values (t);
  return jsonb_build_object('ok',true,'token',t);
end $f$;

notify pgrst, 'reload schema';
