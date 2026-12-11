-- mig12: أقسام الشركة (المولات التجارية / السكني) + مصفوفة الصلاحيات + لوحة إدارة المنصة
create table if not exists public.aman_crm_sections(
  id bigserial primary key,
  key text unique not null,
  name text not null,
  sort integer not null default 100,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.aman_crm_sections enable row level security;
revoke all on public.aman_crm_sections from anon, authenticated;
revoke all on sequence public.aman_crm_sections_id_seq from anon, authenticated;

insert into public.aman_crm_sections(key,name,sort) values
  ('malls','المولات التجارية',1),
  ('residential','السكني',2)
on conflict (key) do update set name=excluded.name, sort=excluded.sort;

alter table public.aman_crm_projects add column if not exists section_id bigint references public.aman_crm_sections(id);
update public.aman_crm_projects set section_id=(select id from public.aman_crm_sections where key='malls') where section_id is null;

-- المشاريع: المدير يضيف ويعدّل · السيلز يضيف بس (مفيش تعديل ولا حذف)
drop function if exists public.aman_crm_project_save(text,bigint,text,text,numeric,integer,text);
create or replace function public.aman_crm_project_save(p_token text, p_id bigint, p_name text, p_location text, p_price_from numeric, p_units integer, p_descr text, p_section_id bigint default null)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users; nid bigint;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales']);
  if p_id is not null and u.role<>'admin' then
    raise exception 'تعديل المشروع للمدير فقط' using errcode='42501';
  end if;
  if coalesce(trim(p_name),'')='' then raise exception 'اسم المشروع مطلوب'; end if;
  if p_id is null then
    insert into public.aman_crm_projects(name,location,price_from,units,descr,created_by,section_id)
    values (trim(p_name),p_location,p_price_from,p_units,p_descr,u.id,
            coalesce(p_section_id,(select id from public.aman_crm_sections where key='malls')))
    returning id into nid;
  else
    update public.aman_crm_projects set name=trim(p_name),location=p_location,price_from=p_price_from,
      units=p_units,descr=p_descr,section_id=coalesce(p_section_id,section_id) where id=p_id returning id into nid;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $$;

-- دخول التطبيق: حساب المنصة مايدخلش من تطبيق الشركة
create or replace function public.aman_crm_login(p_username text, p_password text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users; t text;
begin
  select * into u from public.aman_crm_users where lower(username)=lower(trim(p_username));
  if u.id is null or u.pass_hash <> extensions.crypt(p_password, u.pass_hash) then
    raise exception 'اسم المستخدم أو كلمة المرور غلط' using errcode='28P01';
  end if;
  if u.role='platform' then raise exception 'الحساب ده مش بتاع تطبيق الشركة' using errcode='42501'; end if;
  if u.status='pending' then raise exception 'حسابك بانتظار موافقة المدير' using errcode='28000'; end if;
  if u.status='blocked' then raise exception 'الحساب موقوف — كلّم المدير' using errcode='28000'; end if;
  t := encode(extensions.gen_random_bytes(24),'hex');
  insert into public.aman_crm_sessions(token,user_id) values (t,u.id);
  return jsonb_build_object('token',t,'user',to_jsonb(u)-'pass_hash');
end $$;

-- إعدادات الموقع: منصة بس (مش المدير ومش السيلز)
create or replace function public.aman_crm_config_set(p_token text, p_key text, p_value text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['platform']);
  insert into public.aman_crm_config(key,value) values (p_key,p_value) on conflict (key) do update set value=excluded.value;
  return jsonb_build_object('ok',true);
end $$;

-- الصفحة العامة: الأقسام + قسم كل مشروع
create or replace function public.aman_crm_public()
returns jsonb language sql security definer set search_path to 'public' as $$
  select jsonb_build_object(
    'company', coalesce((select value from public.aman_crm_config where key='company'),'شركة أمان'),
    'about', (select value from public.aman_crm_config where key='about'),
    'tagline', (select value from public.aman_crm_config where key='tagline'),
    'phone', (select value from public.aman_crm_config where key='phone'),
    'whatsapp', (select value from public.aman_crm_config where key='whatsapp'),
    'cover', (select value from public.aman_crm_config where key='cover'),
    'since', (select value from public.aman_crm_config where key='since'),
    'features', coalesce((select value::jsonb from public.aman_crm_config where key='features'),'[]'::jsonb),
    'sections', coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'key',s.key,'name',s.name) order by s.sort,s.id)
                          from public.aman_crm_sections s where s.active),'[]'::jsonb),
    'projects', coalesce((select jsonb_agg(jsonb_build_object(
        'id',p.id,'name',p.name,'location',p.location,'descr',p.descr,'units',p.units,
        'photo',p.photo,'status',p.status,
        'section_id',p.section_id,
        'section',(select s.key from public.aman_crm_sections s where s.id=p.section_id)) order by p.id)
      from public.aman_crm_projects p where p.active),'[]'::jsonb));
$$;

-- ===== لوحة إدارة المنصة (دور platform) =====
create or replace function public.aman_crm_platform_login(p_username text, p_password text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users; t text;
begin
  select * into u from public.aman_crm_users where lower(username)=lower(trim(p_username));
  if u.id is null or u.pass_hash <> extensions.crypt(p_password, u.pass_hash) or u.role<>'platform' then
    raise exception 'بيانات دخول لوحة الإدارة غلط' using errcode='28P01';
  end if;
  if u.status<>'approved' then raise exception 'الحساب مش مفعّل' using errcode='28000'; end if;
  t := encode(extensions.gen_random_bytes(24),'hex');
  insert into public.aman_crm_sessions(token,user_id) values (t,u.id);
  return jsonb_build_object('token',t,'user',to_jsonb(u)-'pass_hash');
end $$;

create or replace function public.aman_crm_platform_data(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['platform']);
  return jsonb_build_object(
    'me', to_jsonb(u)-'pass_hash',
    'config', coalesce((select jsonb_object_agg(key,value) from public.aman_crm_config),'{}'::jsonb),
    'sections', coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'key',s.key,'name',s.name,'sort',s.sort,'active',s.active,
        'projects',(select count(*) from public.aman_crm_projects p where p.section_id=s.id)) order by s.sort,s.id)
      from public.aman_crm_sections s),'[]'::jsonb),
    'projects', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'section_id',p.section_id,'active',p.active) order by p.id desc)
      from public.aman_crm_projects p),'[]'::jsonb),
    'users', coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'username',x.username,'role',x.role,'status',x.status) order by x.id)
      from public.aman_crm_users x),'[]'::jsonb));
end $$;

create or replace function public.aman_crm_platform_section_save(p_token text, p_id bigint, p_name text, p_key text, p_sort integer, p_active boolean)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users; nid bigint;
begin
  u := public.aman_crm_auth(p_token, array['platform']);
  if coalesce(trim(p_name),'')='' then raise exception 'اكتب اسم القسم'; end if;
  if p_id is null then
    insert into public.aman_crm_sections(key,name,sort,active)
    values (lower(regexp_replace(coalesce(nullif(trim(p_key),''),trim(p_name)),'\s+','-','g')), trim(p_name), coalesce(p_sort,100), coalesce(p_active,true))
    returning id into nid;
  else
    update public.aman_crm_sections set name=trim(p_name),
      key=coalesce(nullif(lower(trim(p_key)),''),key), sort=coalesce(p_sort,sort), active=coalesce(p_active,active)
    where id=p_id returning id into nid;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $$;

create or replace function public.aman_crm_platform_section_delete(p_token text, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users; n integer;
begin
  u := public.aman_crm_auth(p_token, array['platform']);
  select count(*) into n from public.aman_crm_projects where section_id=p_id;
  if n>0 then raise exception 'القسم فيه % مشروع — انقلهم لقسم تاني الأول', n; end if;
  delete from public.aman_crm_sections where id=p_id;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.aman_crm_platform_project_section(p_token text, p_project_id bigint, p_section_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['platform']);
  update public.aman_crm_projects set section_id=p_section_id where id=p_project_id;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.aman_crm_platform_user_add(p_token text, p_name text, p_username text, p_password text, p_role text, p_phone text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare u public.aman_crm_users; nid bigint;
begin
  u := public.aman_crm_auth(p_token, array['platform']);
  if p_role not in ('admin','sales','broker','platform') then raise exception 'دور غير معروف'; end if;
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' then raise exception 'املأ الاسم واسم المستخدم وكلمة المرور'; end if;
  if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  if exists(select 1 from public.aman_crm_users where lower(username)=lower(trim(p_username))) then raise exception 'اسم المستخدم مستخدم قبل كده'; end if;
  insert into public.aman_crm_users(name,username,pass_hash,role,status,phone)
  values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),p_role,'approved',nullif(trim(coalesce(p_phone,'')),''))
  returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $$;

grant execute on function public.aman_crm_platform_login(text,text) to anon, authenticated;
grant execute on function public.aman_crm_platform_data(text) to anon, authenticated;
grant execute on function public.aman_crm_platform_section_save(text,bigint,text,text,integer,boolean) to anon, authenticated;
grant execute on function public.aman_crm_platform_section_delete(text,bigint) to anon, authenticated;
grant execute on function public.aman_crm_platform_project_section(text,bigint,bigint) to anon, authenticated;
grant execute on function public.aman_crm_platform_user_add(text,text,text,text,text,text) to anon, authenticated;
grant execute on function public.aman_crm_project_save(text,bigint,text,text,numeric,integer,text,bigint) to anon, authenticated;

notify pgrst, 'reload schema';
