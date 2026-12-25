-- mig7: إشعارات + شاشة بروكرات (أمان CRM) — إضافات فقط، مفيش تعديل على دوال موجودة
alter table public.aman_crm_users add column if not exists office text;

create table if not exists public.aman_crm_notifs(
  id bigserial primary key,
  created_at timestamptz not null default now(),
  from_user bigint,
  target text not null default 'role',
  target_user bigint,
  target_role text,
  title text not null,
  body text
);
create table if not exists public.aman_crm_notif_reads(
  notif_id bigint not null,
  user_id bigint not null,
  read_at timestamptz not null default now(),
  primary key (notif_id,user_id)
);
alter table public.aman_crm_notifs enable row level security;
alter table public.aman_crm_notif_reads enable row level security;
revoke all on public.aman_crm_notifs from anon, authenticated;
revoke all on public.aman_crm_notif_reads from anon, authenticated;
revoke all on sequence public.aman_crm_notifs_id_seq from anon, authenticated;

-- إرسال إشعار: المدير لأي حد/دور، السيلز للبروكرات بس
create or replace function public.aman_crm_notif_send(p_token text, p_title text, p_body text, p_role text default null, p_user bigint default null)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; t public.aman_crm_users; nid bigint;
begin
  me := public.aman_crm_auth(p_token);
  if me.role not in ('admin','sales') then raise exception 'مالكش صلاحية للعملية دي' using errcode='42501'; end if;
  if coalesce(trim(p_title),'')='' then raise exception 'اكتب عنوان الرسالة'; end if;
  if p_user is not null then
    select * into t from public.aman_crm_users where id=p_user and status='approved';
    if t.id is null then raise exception 'المستخدم غير موجود أو مش مفعّل'; end if;
    if me.role='sales' and t.role<>'broker' then raise exception 'السيلز يبعت للبروكرات بس' using errcode='42501'; end if;
  elsif p_role is not null then
    if p_role not in ('admin','sales','broker') then raise exception 'دور غير معروف'; end if;
    if me.role='sales' and p_role<>'broker' then raise exception 'السيلز يبعت للبروكرات بس' using errcode='42501'; end if;
  else
    raise exception 'حدد مين هيوصله الإشعار';
  end if;
  insert into public.aman_crm_notifs(from_user,target,target_user,target_role,title,body)
  values (me.id, case when p_user is null then 'role' else 'user' end, p_user, p_role,
          trim(p_title), nullif(trim(coalesce(p_body,'')),''))
  returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $$;

-- قايمة إشعاراتي + عدد غير المقروء
create or replace function public.aman_crm_notifs(p_token text, p_limit int default 80)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; res jsonb; unread int;
begin
  me := public.aman_crm_auth(p_token);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
    select n.id, n.created_at, n.title, n.body,
           (r.user_id is not null) as is_read,
           fu.name as from_name, fu.role as from_role,
           (select count(*) from public.aman_crm_notif_reads rr where rr.notif_id=n.id) as readers,
           (select count(*) from public.aman_crm_users uu where uu.status='approved' and ((n.target='user' and uu.id=n.target_user) or (n.target='role' and uu.role=n.target_role))) as total_targets
    from public.aman_crm_notifs n
    left join public.aman_crm_notif_reads r on r.notif_id=n.id and r.user_id=me.id
    left join public.aman_crm_users fu on fu.id=n.from_user
    where (n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role)
    order by n.created_at desc limit greatest(1,least(p_limit,200))
  ) x;
  select count(*) into unread from public.aman_crm_notifs n
    left join public.aman_crm_notif_reads r on r.notif_id=n.id and r.user_id=me.id
    where r.user_id is null and ((n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role));
  return jsonb_build_object('items',res,'unread',unread);
end $$;

-- تعليم إشعار كمقروء
create or replace function public.aman_crm_notif_read(p_token text, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; ok boolean;
begin
  me := public.aman_crm_auth(p_token);
  select exists(select 1 from public.aman_crm_notifs n where n.id=p_id
    and ((n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role))) into ok;
  if not ok then raise exception 'الإشعار ده مش بتاعك' using errcode='42501'; end if;
  insert into public.aman_crm_notif_reads(notif_id,user_id) values (p_id,me.id) on conflict do nothing;
  return jsonb_build_object('ok',true);
end $$;

-- شاشة البروكرات: كل بياناتهم + عملياتهم
create or replace function public.aman_crm_brokers(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; res jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales']);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
    select u.id, u.name, u.office, u.phone, u.username, u.status, u.created_at,
           (select count(*) from public.aman_crm_deals d where d.broker_id=u.id) as deals,
           (select coalesce(sum(d.price),0) from public.aman_crm_deals d where d.broker_id=u.id) as total
    from public.aman_crm_users u where u.role='broker'
    order by u.name
  ) x;
  return res;
end $$;

-- فحص تكرار اسم (بروكر/سيلز/مدير) قبل الإضافة
create or replace function public.aman_crm_name_check(p_token text, p_name text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; d public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales']);
  if coalesce(trim(p_name),'')='' then return jsonb_build_object('taken',false); end if;
  select * into d from public.aman_crm_users u where lower(trim(u.name))=lower(trim(p_name)) limit 1;
  if d.id is null then return jsonb_build_object('taken',false); end if;
  return jsonb_build_object('taken',true,'name',d.name,'role',d.role,'status',d.status);
end $$;

-- إضافة بروكر من المدير (باسم مكتبه)
create or replace function public.aman_crm_broker_add(p_token text, p_name text, p_office text, p_phone text, p_username text, p_password text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; d public.aman_crm_users; nid bigint;
begin
  me := public.aman_crm_auth(p_token, array['admin']);
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' then
    raise exception 'املأ الاسم واسم المستخدم وكلمة المرور';
  end if;
  if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  select * into d from public.aman_crm_users u where lower(trim(u.name))=lower(trim(p_name)) limit 1;
  if d.id is not null then
    raise exception 'الاسم «%» مسجل بالفعل في بيانات الشركة (%)', d.name, case d.role when 'broker' then 'بروكر' when 'sales' then 'سيلز' else 'مدير' end;
  end if;
  if exists(select 1 from public.aman_crm_users where lower(username)=lower(trim(p_username))) then
    raise exception 'اسم المستخدم مستخدم قبل كده';
  end if;
  insert into public.aman_crm_users(name,username,pass_hash,role,status,phone,office)
  values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),'broker','approved',
          nullif(trim(coalesce(p_phone,'')),''), nullif(trim(coalesce(p_office,'')),''))
  returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $$;

-- تعديل بيانات بروكر
create or replace function public.aman_crm_broker_update(p_token text, p_id bigint, p_name text, p_office text, p_phone text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; d public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token, array['admin']);
  if coalesce(trim(p_name),'')='' then raise exception 'اكتب اسم البروكر'; end if;
  select * into d from public.aman_crm_users u where lower(trim(u.name))=lower(trim(p_name)) and u.id<>p_id limit 1;
  if d.id is not null then raise exception 'الاسم «%» مسجل بالفعل في بيانات الشركة', d.name; end if;
  update public.aman_crm_users set name=trim(p_name),
    office=nullif(trim(coalesce(p_office,'')),''), phone=nullif(trim(coalesce(p_phone,'')),'')
   where id=p_id and role='broker';
  if not found then raise exception 'البروكر غير موجود'; end if;
  return jsonb_build_object('ok',true);
end $$;

grant execute on function public.aman_crm_notif_send(text,text,text,text,bigint) to anon, authenticated;
grant execute on function public.aman_crm_notifs(text,int) to anon, authenticated;
grant execute on function public.aman_crm_notif_read(text,bigint) to anon, authenticated;
grant execute on function public.aman_crm_brokers(text) to anon, authenticated;
grant execute on function public.aman_crm_name_check(text,text) to anon, authenticated;
grant execute on function public.aman_crm_broker_add(text,text,text,text,text,text) to anon, authenticated;
grant execute on function public.aman_crm_broker_update(text,bigint,text,text,text) to anon, authenticated;
