-- mig11: بروكر مسجل / بروكر غير مسجل + أهداف الشات (اختيارات «لمين»)
alter table public.aman_crm_users add column if not exists is_registered boolean not null default true;
alter table public.aman_crm_users add column if not exists added_by bigint;
alter table public.aman_crm_users alter column username drop not null;
alter table public.aman_crm_users alter column pass_hash drop not null;

-- شاشة البروكرات: النوع + مين سجّله
create or replace function public.aman_crm_brokers(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; res jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales']);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
    select u.id, u.name, u.office, u.phone, u.username, u.status, u.created_at,
           u.is_registered, u.added_by,
           (select a.name from public.aman_crm_users a where a.id=u.added_by) as added_by_name,
           (select count(*) from public.aman_crm_deals d where d.broker_id=u.id) as deals,
           (select coalesce(sum(d.price),0) from public.aman_crm_deals d where d.broker_id=u.id) as total
    from public.aman_crm_users u where u.role='broker'
    order by u.is_registered desc, u.name
  ) x;
  return res;
end $$;

drop function if exists public.aman_crm_broker_add(text,text,text,text,text,text);

create or replace function public.aman_crm_broker_add(p_token text, p_name text, p_office text, p_phone text, p_username text, p_password text, p_registered boolean default true)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; d public.aman_crm_users; nid bigint;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales']);
  if me.role='sales' and coalesce(p_registered,true) then
    raise exception 'السيلز بيسجل «بروكر غير مسجل» بس' using errcode='42501';
  end if;
  if coalesce(trim(p_name),'')='' then raise exception 'اكتب اسم البروكر'; end if;
  if coalesce(p_registered,true) then
    if coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' then raise exception 'املأ اسم المستخدم وكلمة المرور'; end if;
    if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  end if;
  select * into d from public.aman_crm_users u where lower(trim(u.name))=lower(trim(p_name)) limit 1;
  if d.id is not null then
    raise exception 'الاسم «%» مسجل بالفعل في بيانات الشركة (%)', d.name, case d.role when 'broker' then 'بروكر' when 'sales' then 'سيلز' else 'مدير' end;
  end if;
  if coalesce(p_registered,true) then
    if exists(select 1 from public.aman_crm_users where lower(username)=lower(trim(p_username))) then
      raise exception 'اسم المستخدم مستخدم قبل كده';
    end if;
    insert into public.aman_crm_users(name,username,pass_hash,role,status,phone,office,is_registered,added_by)
    values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),'broker','approved',
            nullif(trim(coalesce(p_phone,'')),''), nullif(trim(coalesce(p_office,'')),''), true, me.id)
    returning id into nid;
  else
    insert into public.aman_crm_users(name,username,pass_hash,role,status,phone,office,is_registered,added_by)
    values (trim(p_name),null,null,'broker','approved',
            nullif(trim(coalesce(p_phone,'')),''), nullif(trim(coalesce(p_office,'')),''), false, me.id)
    returning id into nid;
  end if;
  return jsonb_build_object('ok',true,'id',nid,'registered',coalesce(p_registered,true));
end $$;

-- أهداف المحادثة (لمين): السيلز والبروكرات المسجلين بس
create or replace function public.aman_crm_chat_targets(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token);
  if me.role='broker' then
    return jsonb_build_object('sales','[]'::jsonb,'admins','[]'::jsonb,'brokers','[]'::jsonb);
  end if;
  return jsonb_build_object(
    'sales', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                       from public.aman_crm_users u where u.role='sales' and u.status='approved'),'[]'::jsonb),
    'admins', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                        from public.aman_crm_users u where u.role='admin' and u.status='approved'),'[]'::jsonb),
    'brokers', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name,'office',u.office) order by u.name)
                         from public.aman_crm_users u where u.role='broker' and u.status='approved' and u.is_registered),'[]'::jsonb)
  );
end $$;

grant execute on function public.aman_crm_chat_targets(text) to anon, authenticated;
grant execute on function public.aman_crm_brokers(text) to anon, authenticated;
grant execute on function public.aman_crm_broker_add(text,text,text,text,text,text,boolean) to anon, authenticated;

-- تنضيف أسماء التجربة: مفيش «بروكر أمان»
update public.aman_crm_users set name='بروكر مسجل ١' where id=3;
update public.aman_crm_users set name='بروكر مسجل ٢ (بانتظار الموافقة)' where id=4;
insert into public.aman_crm_users(name,username,pass_hash,role,status,phone,office,is_registered,added_by)
select 'بروكر غير مسجل ١',null,null,'broker','approved','01000000005','مكتب تجربة',false,2
where not exists(select 1 from public.aman_crm_users where name='بروكر غير مسجل ١');

notify pgrst, 'reload schema';
