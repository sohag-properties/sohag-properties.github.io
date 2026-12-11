-- mig31: الشات — المدير يكلّم مدير المبيعات والمحاسب (والعكس)، وقواعد واضحة لكل دور

create or replace function public.aman_crm_chat_allowed(a text, b text)
returns boolean language sql immutable as $f$
  select case
    when a is null or b is null or a=b then false
    when a='admin' then b in ('sales','sales_manager','accountant','broker','client')
    when b='admin' then a in ('sales','sales_manager','accountant','broker','client')
    when a='sales_manager' then b in ('sales','accountant')
    when b='sales_manager' then a in ('sales','accountant')
    when a='accountant' then b in ('sales_manager')
    when b='accountant' then a in ('sales_manager')
    when a='sales' then b in ('broker')
    when b='sales' then a in ('broker')
    when a='client' then b='admin'
    when b='client' then a='admin'
    else false
  end;
$f$;

create or replace function public.aman_crm_chat_targets(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare me public.aman_crm_users; allowed text[];
begin
  me := public.aman_crm_auth(p_token);
  allowed := array(select r from unnest(array['admin','sales_manager','accountant','sales','broker','client']) r
                   where public.aman_crm_chat_allowed(me.role, r));
  return jsonb_build_object(
    'my_role', me.role,
    'admins', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                        from public.aman_crm_users u where u.role='admin' and u.status='approved' and 'admin'=any(allowed)),'[]'::jsonb),
    'managers', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                        from public.aman_crm_users u where u.role='sales_manager' and u.status='approved' and 'sales_manager'=any(allowed)),'[]'::jsonb),
    'accountants', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                        from public.aman_crm_users u where u.role='accountant' and u.status='approved' and 'accountant'=any(allowed)),'[]'::jsonb),
    'sales', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                        from public.aman_crm_users u where u.role='sales' and u.status='approved' and 'sales'=any(allowed)),'[]'::jsonb),
    'brokers', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name,'office',u.office) order by u.name)
                        from public.aman_crm_users u where u.role='broker' and u.status='approved' and u.is_registered and 'broker'=any(allowed)),'[]'::jsonb));
end $f$;

create or replace function public.aman_crm_msg_send(p_token text, p_body text, p_to_user bigint, p_grp text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare me public.aman_crm_users; t public.aman_crm_users; nid bigint;
begin
  me := public.aman_crm_auth(p_token);
  if coalesce(trim(p_body),'')='' then raise exception 'اكتب الرسالة الأول'; end if;
  if p_grp is not null then
    if p_grp<>'work' then raise exception 'جروب غير معروف'; end if;
    if me.role not in ('admin','sales','sales_manager') then raise exception 'جروب العمل للمدير والسيلز بس' using errcode='42501'; end if;
    insert into public.aman_crm_msgs(from_user,grp,body) values (me.id,'work',trim(p_body)) returning id into nid;
  elsif p_to_user is not null then
    select * into t from public.aman_crm_users where id=p_to_user and status='approved';
    if t.id is null then raise exception 'المستخدم غير موجود'; end if;
    if t.role='broker' and not coalesce(t.is_registered,true) then raise exception 'البروكر ده مش مسجل في التطبيق'; end if;
    if t.id=me.id then raise exception 'مش ممكن تبعت لنفسك'; end if;
    if not public.aman_crm_chat_allowed(me.role, t.role) then
      raise exception 'مش مسموح لك تبعت للدور ده (% )', t.role using errcode='42501';
    end if;
    insert into public.aman_crm_msgs(from_user,to_user,body) values (me.id,t.id,trim(p_body)) returning id into nid;
  else
    raise exception 'حدد جروب أو مستلم';
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $f$;

create or replace function public.aman_crm_threads(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare me public.aman_crm_users; res jsonb := '[]'::jsonb; g jsonb; others jsonb;
begin
  me := public.aman_crm_auth(p_token);
  if me.role in ('admin','sales','sales_manager') then
    select jsonb_build_object(
      'grp','work','title','جروب العمل','last',(select body from public.aman_crm_msgs where grp='work' order by id desc limit 1),
      'last_at',(select created_at from public.aman_crm_msgs where grp='work' order by id desc limit 1),
      'unread',(select count(*) from public.aman_crm_msgs m where m.grp='work' and m.from_user<>me.id
                and not exists(select 1 from public.aman_crm_msg_reads r where r.msg_id=m.id and r.user_id=me.id))
    ) into g;
    res := res || jsonb_build_array(g);
  end if;
  select coalesce(jsonb_agg(x order by x.last_at desc nulls last),'[]'::jsonb) into others from (
    select o.id as user_id, o.name, o.role,
      (select m.body from public.aman_crm_msgs m where (m.from_user=me.id and m.to_user=o.id) or (m.from_user=o.id and m.to_user=me.id) order by m.id desc limit 1) as last,
      (select m.created_at from public.aman_crm_msgs m where (m.from_user=me.id and m.to_user=o.id) or (m.from_user=o.id and m.to_user=me.id) order by m.id desc limit 1) as last_at,
      (select count(*) from public.aman_crm_msgs m where m.from_user=o.id and m.to_user=me.id
        and not exists(select 1 from public.aman_crm_msg_reads r where r.msg_id=m.id and r.user_id=me.id)) as unread
    from public.aman_crm_users o
    where o.status='approved' and o.id<>me.id and (o.role<>'broker' or coalesce(o.is_registered,true))
      and public.aman_crm_chat_allowed(me.role, o.role)
  ) x;
  return jsonb_build_object('group', (case when me.role in ('admin','sales','sales_manager') then g else null end), 'threads', others);
end $f$;

notify pgrst, 'reload schema';
