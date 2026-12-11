-- mig47: لوحة المالك السرية — ضغطة ٥ ثواني تحت اللوجو + باسورد خاص باللوحة + إخفاء/إظهار أي قسم
create table if not exists public.aman_crm_owner_sessions(
  token text primary key,
  created_at timestamptz not null default now(),
  last_seen timestamptz default now()
);

-- ضبط باسورد اللوحة (بيتنفذ من السيرفر لما المالك يبعت الباسورد؛ مخزّن hash)
create or replace function public.aman_crm_owner_set_pw(p_password text, p_admin_token text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $f$
declare me public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_admin_token, array['admin']);
  if length(coalesce(p_password,'')) < 6 then raise exception 'الباسورد قصير (٦ حروف على الأقل)'; end if;
  insert into public.aman_crm_config(key,value)
  values ('owner_panel_pw', encode(digest(p_password,'sha256'),'hex'))
  on conflict (key) do update set value=excluded.value;
  return jsonb_build_object('ok',true);
end $f$;

create or replace function public.aman_crm_owner_login(p_password text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $f$
declare h text; t text;
begin
  select value into h from public.aman_crm_config where key='owner_panel_pw';
  if h is null or h='' then return jsonb_build_object('ok',false,'error','لوحة المالك لسه متظبطتش — باسورد اللوحة مش متسجل'); end if;
  if encode(digest(coalesce(p_password,''),'sha256'),'hex') <> h then
    perform pg_sleep(0.4);
    return jsonb_build_object('ok',false,'error','الباسورد غلط');
  end if;
  t := 'own_'||encode(gen_random_bytes(24),'hex');
  insert into public.aman_crm_owner_sessions(token) values (t);
  return jsonb_build_object('ok',true,'token',t);
end $f$;

create or replace function public.aman_crm_owner_check(p_token text)
returns boolean language sql security definer set search_path to 'public' as $f$
  select exists(select 1 from public.aman_crm_owner_sessions where token=p_token and created_at > now() - interval '12 hours');
$f$;

-- الأقسام المخفية (بيقرأها التطبيق لأي زائر)
create or replace function public.aman_crm_hidden_sections()
returns jsonb language sql security definer set search_path to 'public' as $f$
  select coalesce((select value::jsonb from public.aman_crm_config where key='hidden_sections'),'[]'::jsonb);
$f$;

create or replace function public.aman_crm_section_hide(p_owner_token text, p_key text, p_hidden boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare cur jsonb;
begin
  if not public.aman_crm_owner_check(p_owner_token) then raise exception 'الجلسة انتهت — ادخل اللوحة تاني' using errcode='42501'; end if;
  if coalesce(trim(p_key),'')='' then raise exception 'قسم غير معروف'; end if;
  select coalesce((select value::jsonb from public.aman_crm_config where key='hidden_sections'),'[]'::jsonb) into cur;
  if p_hidden then
    if not cur ? p_key then cur := cur || to_jsonb(p_key); end if;
  else
    select coalesce(jsonb_agg(x),'[]'::jsonb) into cur from jsonb_array_elements_text(cur) x where x <> p_key;
  end if;
  insert into public.aman_crm_config(key,value) values ('hidden_sections', cur::text)
  on conflict (key) do update set value=excluded.value;
  insert into public.aman_crm_logs(client_id,by_user,body)
  values (null, null, 'لوحة المالك: '||case when p_hidden then 'إخفاء' else 'إظهار' end||' القسم '||p_key);
  return jsonb_build_object('ok',true,'hidden',cur);
end $f$;

notify pgrst, 'reload schema';
