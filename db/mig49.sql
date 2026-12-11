-- mig49: لوحة المالك — التحقق من الباسورد على نفس حساب سوهاج في السحابة (pg_net، مرحلتين)
-- مفيش باسورد ولا hash مخزّن هنا. الباسورد بيتبعت مرة واحدة لخدمة الدخول عند سوهاج، والرد بس هو اللي بيتقرا.
create extension if not exists pg_net;

create table if not exists public.aman_crm_owner_auth_pending(
  req_id bigint primary key,
  poll_key text not null,
  created_at timestamptz not null default now()
);
revoke all on public.aman_crm_owner_auth_pending from anon, authenticated;

create or replace function public.aman_crm_owner_new_session()
returns text language sql security definer set search_path to 'public','extensions' as $f$
  select 'own_'||encode(gen_random_bytes(24),'hex');
$f$;

-- المرحلة ١: إما تحقق محلي (لو الحساب في نفس القاعدة) أو إرسال الطلب للسحابة
create or replace function public.aman_crm_owner_login(p_password text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $f$
declare
  h text; em text; t text; mode text; req bigint; k text; has_net boolean; recent int;
begin
  em := coalesce((select value from public.aman_crm_config where key='owner_panel_email'),'admin@sohag-new.app');
  mode := coalesce((select value from public.aman_crm_config where key='owner_auth_mode'),'auto');

  if mode <> 'cloud' then
    select u.encrypted_password into h
      from auth.users u where lower(u.email)=lower(em) and u.encrypted_password is not null limit 1;
    if h is not null and h <> '' then
      if extensions.crypt(coalesce(p_password,''), h) <> h then
        perform pg_sleep(0.4);
        return jsonb_build_object('ok',false,'error','الباسورد غلط');
      end if;
      t := public.aman_crm_owner_new_session();
      insert into public.aman_crm_owner_sessions(token) values (t);
      return jsonb_build_object('ok',true,'token',t);
    end if;
  end if;

  if coalesce(p_password,'') = '' then
    return jsonb_build_object('ok',false,'error','اكتب الباسورد');
  end if;

  select exists(select 1 from pg_extension where extname='pg_net') into has_net;
  if not has_net then
    return jsonb_build_object('ok',false,'error','التحقق عبر السحابة مش متاح على السيرفر ده — إضافة pg_net مش مفعّلة. كلّم الدعم.');
  end if;

  delete from public.aman_crm_owner_auth_pending where created_at < now() - interval '3 minutes';
  select count(*) into recent from public.aman_crm_owner_auth_pending where created_at > now() - interval '5 minutes';
  if recent > 8 then
    return jsonb_build_object('ok',false,'error','محاولات كتير — استنى دقيقتين وجرّب تاني');
  end if;

  begin
    select net.http_post(
      url := coalesce((select value from public.aman_crm_config where key='owner_auth_url'),
                      'https://ddjdejmzuucdbsprigbz.supabase.co/auth/v1/token?grant_type=password'),
      headers := jsonb_build_object(
        'Content-Type','application/json',
        'apikey', coalesce((select value from public.aman_crm_config where key='owner_auth_apikey'),
                           'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE')),
      body := jsonb_build_object('email',em,'password',coalesce(p_password,'')),
      timeout_milliseconds := 8000
    ) into req;
  exception when others then
    return jsonb_build_object('ok',false,'error','مش قادر أوصل لخدمة الدخول دلوقتي — جرّب تاني');
  end;

  k := encode(gen_random_bytes(18),'hex');
  insert into public.aman_crm_owner_auth_pending(req_id,poll_key) values (req,k);
  return jsonb_build_object('ok',true,'pending',true,'req',req,'key',k);
end $f$;

-- المرحلة ٢: قراءة نتيجة التحقق (العميل بيسأل كل نص ثانية)
create or replace function public.aman_crm_owner_auth_poll(p_req bigint, p_key text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $f$
declare st int; ok_row boolean; t text;
begin
  select true into ok_row from public.aman_crm_owner_auth_pending
    where req_id=p_req and poll_key=p_key and created_at > now() - interval '3 minutes';
  if ok_row is not true then
    return jsonb_build_object('ok',false,'error','التحقق انتهت صلاحيته — جرّب تدخل تاني');
  end if;

  select r.status_code into st from net._http_response r where r.id=p_req;
  if st is null then
    return jsonb_build_object('ok',true,'pending',true);
  end if;

  delete from public.aman_crm_owner_auth_pending where req_id=p_req;

  if st = 200 then
    t := public.aman_crm_owner_new_session();
    insert into public.aman_crm_owner_sessions(token) values (t);
    return jsonb_build_object('ok',true,'token',t);
  end if;
  if st in (400,401,422) then
    return jsonb_build_object('ok',false,'error','الباسورد غلط');
  end if;
  return jsonb_build_object('ok',false,'error','خدمة الدخول رجّعت خطأ ('||st||') — جرّب تاني');
end $f$;

-- نضافة: مفيش أي مفتاح أو جلسة اختبار تتسيب
delete from public.aman_crm_config where key in ('owner_panel_pw','owner_panel_email');
delete from public.aman_crm_owner_auth_pending;

notify pgrst, 'reload schema';
