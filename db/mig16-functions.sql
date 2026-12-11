-- mig16 (سجل): دوال اتغيّرت في مرحلة «مدير المبيعات» — نسخة الدوال زي ما هي متطبقة على الداتابيز
-- اتطبقت بسكريبت تعديل ديناميكي؛ الملف ده للسجل والمراجعة

CREATE OR REPLACE FUNCTION public.aman_crm_admin_stats(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  return jsonb_build_object(
   'sales', coalesce((select jsonb_agg(jsonb_build_object(
      'id',s.id,'name',s.name,
      'clients',(select count(*) from public.aman_crm_clients c where c.owner_id=s.id),
      'contacts',(select count(*) from public.aman_crm_logs l where l.by_user=s.id),
      'serious',(select count(*) from public.aman_crm_clients c where c.owner_id=s.id and c.seriousness='serious'),
      'deals',(select count(*) from public.aman_crm_deals d where d.sales_id=s.id),
      'sold',(select coalesce(sum(d.price),0) from public.aman_crm_deals d where d.sales_id=s.id)) order by s.id)
     from public.aman_crm_users s where s.role='sales'),'[]'::jsonb),
   'brokers', coalesce((select jsonb_agg(jsonb_build_object(
      'id',b.id,'name',b.name,'status',b.status,
      'deals',(select count(*) from public.aman_crm_deals d where d.broker_id=b.id),
      'value',(select coalesce(sum(d.price),0) from public.aman_crm_deals d where d.broker_id=b.id)) order by b.id)
     from public.aman_crm_users b where b.role='broker'),'[]'::jsonb),
   'missing', coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'owner',o.name,
      'no_phone',(c.phone is null or length(trim(c.phone))<6),
      'no_project',(c.project_id is null),
      'no_contact',(not exists(select 1 from public.aman_crm_logs l where l.client_id=c.id)),
      'no_level',(c.seriousness is null)) order by c.id)
     from public.aman_crm_clients c left join public.aman_crm_users o on o.id=c.owner_id),'[]'::jsonb));
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_appt_save(p_token text, p_id bigint, p_client_id bigint, p_name text, p_phone text, p_project_id bigint, p_at timestamp with time zone, p_note text, p_sales_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; nid bigint; own public.aman_crm_appts;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_at is null then raise exception 'حدد ميعاد الموعد'; end if;
  if p_at < now() - interval '1 day' then raise exception 'الميعاد ده فات'; end if;
  if p_id is null then
    insert into public.aman_crm_appts(created_by,sales_id,client_id,client_name,phone,project_id,at,note,status)
    values (me.id, case when me.role='admin' then coalesce(p_sales_id, me.id) else me.id end,
            p_client_id, nullif(trim(coalesce(p_name,'')),''), nullif(trim(coalesce(p_phone,'')),''),
            p_project_id, p_at, nullif(trim(coalesce(p_note,'')),''), 'open')
    returning id into nid;
  else
    select * into own from public.aman_crm_appts where id=p_id;
    if own.id is null then raise exception 'الموعد غير موجود'; end if;
    if me.role='sales' and own.sales_id<>me.id then raise exception 'الموعد ده مش بتاعك' using errcode='42501'; end if;
    update public.aman_crm_appts set client_id=p_client_id,
      client_name=nullif(trim(coalesce(p_name,'')),''), phone=nullif(trim(coalesce(p_phone,'')),''),
      project_id=p_project_id, at=p_at, note=nullif(trim(coalesce(p_note,'')),''),
      sales_id=case when me.role='admin' then coalesce(p_sales_id, sales_id) else sales_id end
      where id=p_id returning id into nid;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_appt_set(p_token text, p_id bigint, p_status text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; a public.aman_crm_appts;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_status not in ('open','done','cancel') then raise exception 'حالة غير معروفة'; end if;
  select * into a from public.aman_crm_appts where id=p_id;
  if a.id is null then raise exception 'الموعد غير موجود'; end if;
  if me.role='sales' and a.sales_id<>me.id then raise exception 'الموعد ده مش بتاعك' using errcode='42501'; end if;
  update public.aman_crm_appts set status=p_status, done_at=case when p_status='done' then now() else null end where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_appts(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; res jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
    select a.id, a.at, a.status, a.note, a.client_name, a.phone, a.client_id, a.project_id,
           a.sales_id, s.name as sales, p.name as project, a.created_at,
           (a.at < now() and a.status='open') as late
    from public.aman_crm_appts a
    left join public.aman_crm_users s on s.id=a.sales_id
    left join public.aman_crm_projects p on p.id=a.project_id
    where (me.role='admin' or a.sales_id=me.id)
    order by case when a.status='open' then 0 else 1 end, a.at
  ) x;
  return res;
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_broker_add(p_token text, p_name text, p_office text, p_phone text, p_username text, p_password text, p_registered boolean DEFAULT true)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; d public.aman_crm_users; nid bigint;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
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
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_broker_update(p_token text, p_id bigint, p_name text, p_office text, p_phone text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; d public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  if coalesce(trim(p_name),'')='' then raise exception 'اكتب اسم البروكر'; end if;
  select * into d from public.aman_crm_users u where lower(trim(u.name))=lower(trim(p_name)) and u.id<>p_id limit 1;
  if d.id is not null then raise exception 'الاسم «%» مسجل بالفعل في بيانات الشركة', d.name; end if;
  update public.aman_crm_users set name=trim(p_name),
    office=nullif(trim(coalesce(p_office,'')),''), phone=nullif(trim(coalesce(p_phone,'')),'')
   where id=p_id and role='broker';
  if not found then raise exception 'البروكر غير موجود'; end if;
  return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_brokers(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; res jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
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
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_chat_targets(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token);
  if me.role='sales_manager' then
    return jsonb_build_object(
      'sales', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                         from public.aman_crm_users u where u.role='sales' and u.status='approved'),'[]'::jsonb),
      'admins', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                          from public.aman_crm_users u where u.role='admin' and u.status='approved'),'[]'::jsonb),
      'brokers','[]'::jsonb);
  end if;
  if me.role='broker' then
    return jsonb_build_object(
      'sales', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                         from public.aman_crm_users u where u.role='sales' and u.status='approved'),'[]'::jsonb),
      'admins','[]'::jsonb,'brokers','[]'::jsonb);
  end if;
  return jsonb_build_object(
    'sales', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                       from public.aman_crm_users u where u.role='sales' and u.status='approved'),'[]'::jsonb),
    'admins', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                        from public.aman_crm_users u where u.role='admin' and u.status='approved'),'[]'::jsonb),
    'brokers', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name,'office',u.office) order by u.name)
                         from public.aman_crm_users u where u.role='broker' and u.status='approved' and u.is_registered),'[]'::jsonb)
  );
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_client_add(p_token text, p_name text, p_phone text, p_project_id bigint DEFAULT NULL::bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; nid bigint;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if coalesce(trim(p_name),'')='' then raise exception 'اسم العميل مطلوب'; end if;
  insert into public.aman_crm_clients(name,phone,owner_id,project_id)
  values (trim(p_name),p_phone,u.id,p_project_id) returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_client_set_seriousness(p_token text, p_id bigint, p_level text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_level is not null and p_level not in ('serious','warm','cold') then raise exception 'تقييم غير معروف'; end if;
  update public.aman_crm_clients set seriousness=p_level where id=p_id and (u.role='admin' or owner_id=u.id);
  return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_daily_report(p_token text, p_day date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; d0 timestamptz; d1 timestamptz;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  d0 := coalesce(p_day, (now() at time zone 'Africa/Cairo')::date)::timestamp at time zone 'Africa/Cairo';
  d1 := d0 + interval '1 day';
  return jsonb_build_object(
    'day', to_char(d0 at time zone 'Africa/Cairo','YYYY-MM-DD'),
    'new_clients', (select count(*) from public.aman_crm_clients where created_at>=d0 and created_at<d1),
    'contacts', (select count(*) from public.aman_crm_logs where created_at>=d0 and created_at<d1),
    'notes_sent', (select count(*) from public.aman_crm_notes where created_at>=d0 and created_at<d1),
    'new_deals', (select count(*) from public.aman_crm_deals where created_at>=d0 and created_at<d1),
    'deals_value', (select coalesce(sum(price),0) from public.aman_crm_deals where created_at>=d0 and created_at<d1),
    'collected', (select coalesce(sum(paid),0) from public.aman_crm_deals where updated_at>=d0 and updated_at<d1),
    'new_users', (select count(*) from public.aman_crm_users where created_at>=d0 and created_at<d1),
    'pending_users', (select count(*) from public.aman_crm_users where status='pending'),
    'per_sales', coalesce((select jsonb_agg(jsonb_build_object(
        'name',s.name,
        'contacts',(select count(*) from public.aman_crm_logs l where l.by_user=s.id and l.created_at>=d0 and l.created_at<d1),
        'new_clients',(select count(*) from public.aman_crm_clients c where c.owner_id=s.id and c.created_at>=d0 and c.created_at<d1),
        'deals',(select count(*) from public.aman_crm_deals dd where dd.sales_id=s.id and dd.created_at>=d0 and dd.created_at<d1)) order by s.id)
      from public.aman_crm_users s where s.role='sales'),'[]'::jsonb),
    'open_gaps', (select count(*) from public.aman_crm_clients c
       where c.phone is null or c.project_id is null or c.seriousness is null
          or not exists(select 1 from public.aman_crm_logs l where l.client_id=c.id))
  );
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_data(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; j jsonb;
begin
  u := public.aman_crm_auth(p_token);
  if u.role='client' then
    return jsonb_build_object(
      'me', to_jsonb(u)-'pass_hash',
      'config', coalesce((select jsonb_object_agg(key,value) from public.aman_crm_config),'{}'::jsonb),
      'sections', coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'key',s.key,'name',s.name) order by s.sort,s.id) from public.aman_crm_sections s where s.active),'[]'::jsonb),
      'projects', coalesce((select jsonb_agg(jsonb_build_object(
          'id',p.id,'name',p.name,'location',p.location,'price_from',p.price_from,'units',p.units,'descr',p.descr,
          'installment_years',p.installment_years,'down_pct',p.down_pct,'photo',p.photo,'video',p.video,'status',p.status,
          'section',(select ss.key from public.aman_crm_sections ss where ss.id=p.section_id),'section_name',(select ss.name from public.aman_crm_sections ss where ss.id=p.section_id),
          'available',(select count(*) from public.aman_crm_units x where x.project_id=p.id and x.status='available')) order by p.id desc)
        from public.aman_crm_projects p where p.active),'[]'::jsonb),
      'users','[]'::jsonb,'clients','[]'::jsonb,'deals','[]'::jsonb,'notes','[]'::jsonb);
  end if;
  select jsonb_build_object(
    'me', to_jsonb(u)-'pass_hash',
    'config', coalesce((select jsonb_object_agg(key,value) from public.aman_crm_config),'{}'::jsonb),
    'sections', coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'key',s.key,'name',s.name) order by s.sort,s.id) from public.aman_crm_sections s where s.active),'[]'::jsonb),
    'projects', coalesce((select jsonb_agg(jsonb_build_object(
        'id',p.id,'name',p.name,'location',p.location,'price_from',p.price_from,'units',p.units,'descr',p.descr,'installment_years',p.installment_years,'down_pct',p.down_pct,'photo',p.photo,'video',p.video,'status',p.status,'sales_id',p.sales_id,'sales',(select su.name from public.aman_crm_users su where su.id=p.sales_id),'section_id',p.section_id,'section',(select ss.key from public.aman_crm_sections ss where ss.id=p.section_id),'section_name',(select ss.name from public.aman_crm_sections ss where ss.id=p.section_id),
        'deals_count',(select count(*) from public.aman_crm_deals d where d.project_id=p.id)) order by p.id desc)
      from public.aman_crm_projects p where p.active),'[]'::jsonb),
    'users', case when u.role in ('admin','sales_manager') then coalesce((select jsonb_agg(to_jsonb(x)-'pass_hash' order by x.id) from public.aman_crm_users x),'[]'::jsonb) else '[]'::jsonb end,
    'clients', coalesce((select jsonb_agg(jsonb_build_object(
        'id',c.id,'name',c.name,'phone',c.phone,'owner',o.name,'owner_id',c.owner_id,'status',c.status,
        'project',p.name,'project_id',c.project_id,
        'logs',coalesce((select jsonb_agg(jsonb_build_object('body',l.body,'at',to_char(l.created_at,'YYYY-MM-DD HH24:MI')) order by l.id desc)
                         from public.aman_crm_logs l where l.client_id=c.id),'[]'::jsonb)) order by c.id desc)
      from public.aman_crm_clients c
      left join public.aman_crm_users o on o.id=c.owner_id
      left join public.aman_crm_projects p on p.id=c.project_id
      where case u.role when 'admin' then true when 'sales_manager' then true when 'sales' then c.owner_id=u.id
        else c.id in (select d.client_id from public.aman_crm_deals d where d.broker_id=u.id and d.client_id is not null) end),'[]'::jsonb),
    'deals', coalesce((select jsonb_agg(jsonb_build_object(
        'id',d.id,'unit',d.unit,'price',d.price,'paid',d.paid,'status',d.status,
        'commission_percent',d.commission_percent,'commission',round(d.price*d.commission_percent/100,2),
        'project',pr.name,'project_id',d.project_id,'client',cl.name,'client_id',d.client_id,
        'broker',b.name,'broker_id',d.broker_id,'sales',s.name,'sales_id',d.sales_id,
        'at',to_char(d.created_at,'YYYY-MM-DD')) order by d.id desc)
      from public.aman_crm_deals d
      left join public.aman_crm_projects pr on pr.id=d.project_id
      left join public.aman_crm_clients cl on cl.id=d.client_id
      left join public.aman_crm_users b on b.id=d.broker_id
      left join public.aman_crm_users s on s.id=d.sales_id
      where case u.role when 'admin' then true when 'sales_manager' then true when 'sales' then d.sales_id=u.id else d.broker_id=u.id end),'[]'::jsonb),
    'notes', coalesce((select jsonb_agg(jsonb_build_object(
        'id',n.id,'body',n.body,'seen',n.seen,'at',to_char(n.created_at,'YYYY-MM-DD HH24:MI'),
        'client',cl.name,'project',pr.name,'from',f.name) order by n.id desc)
      from public.aman_crm_notes n
      left join public.aman_crm_clients cl on cl.id=n.client_id
      left join public.aman_crm_projects pr on pr.id=n.project_id
      left join public.aman_crm_users f on f.id=n.from_user
      where case when u.role='admin' then true else n.to_user=u.id end),'[]'::jsonb)
  ) into j;
  return j;
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_deal_save(p_token text, p_id bigint, p_project_id bigint, p_client_id bigint, p_unit text, p_price numeric, p_paid numeric, p_broker_id bigint, p_status text DEFAULT 'open'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; nid bigint; pct numeric;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  select coalesce(value,'2.5')::numeric into pct from public.aman_crm_config where key='commission_percent';
  pct := coalesce(pct,2.5);
  if coalesce(p_price,0)<=0 then raise exception 'السعر لازم يكون أكبر من صفر'; end if;
  if coalesce(p_paid,0)<0 then raise exception 'المدفوع مش سالب'; end if;
  if coalesce(p_paid,0)>coalesce(p_price,0) then raise exception 'المدفوع أكبر من السعر'; end if;
  if p_id is null then
    insert into public.aman_crm_deals(project_id,client_id,unit,price,paid,broker_id,sales_id,commission_percent,status)
    values (p_project_id,p_client_id,p_unit,p_price,coalesce(p_paid,0),p_broker_id,u.id,pct,coalesce(p_status,'open'))
    returning id into nid;
  else
    update public.aman_crm_deals set project_id=p_project_id,client_id=p_client_id,unit=p_unit,price=p_price,
      paid=coalesce(p_paid,0),broker_id=p_broker_id,status=coalesce(p_status,'open'),updated_at=now()
      where id=p_id and (u.role='admin' or sales_id=u.id) returning id into nid;
    if nid is null then raise exception 'الصفقة مش عندك' using errcode='42501'; end if;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_msg_send(p_token text, p_body text, p_to_user bigint, p_grp text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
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
    if me.role='broker' and t.role<>'sales' then raise exception 'البروكر بيكلم السيلز بس' using errcode='42501'; end if;
    if me.role='sales_manager' and t.role not in ('sales','admin') then raise exception 'مدير المبيعات بيكلم السيلز والمدير بس' using errcode='42501'; end if;
    if me.role='sales' and t.role not in ('broker','admin') then raise exception 'السيلز بيكلم البروكرات أو المدير بس' using errcode='42501'; end if;
    insert into public.aman_crm_msgs(from_user,to_user,body) values (me.id,t.id,trim(p_body)) returning id into nid;
  else
    raise exception 'حدد جروب أو مستلم';
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_msgs(p_token text, p_grp text, p_with bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; res jsonb;
begin
  me := public.aman_crm_auth(p_token);
  if p_grp='work' then
    if me.role not in ('admin','sales','sales_manager') then raise exception 'جروب العمل للمدير والسيلز بس' using errcode='42501'; end if;
    insert into public.aman_crm_msg_reads(msg_id,user_id)
      select m.id, me.id from public.aman_crm_msgs m where m.grp='work' and m.from_user<>me.id
      on conflict do nothing;
    select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
      select m.id, m.body, m.created_at, m.from_user, u.name as from_name, u.role as from_role,
             (select count(*) from public.aman_crm_msg_reads r where r.msg_id=m.id) as readers,
             (m.from_user=me.id) as mine
      from public.aman_crm_msgs m join public.aman_crm_users u on u.id=m.from_user
      where m.grp='work' order by m.id desc limit 200
    ) x;
  elsif p_with is not null then
    insert into public.aman_crm_msg_reads(msg_id,user_id)
      select m.id, me.id from public.aman_crm_msgs m
      where m.to_user=me.id and m.from_user=p_with
      on conflict do nothing;
    select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
      select m.id, m.body, m.created_at, m.from_user, u.name as from_name, u.role as from_role,
             (select count(*) from public.aman_crm_msg_reads r where r.msg_id=m.id and r.user_id=m.to_user) as readers,
             (m.from_user=me.id) as mine
      from public.aman_crm_msgs m join public.aman_crm_users u on u.id=m.from_user
      where (m.from_user=me.id and m.to_user=p_with) or (m.from_user=p_with and m.to_user=me.id)
      order by m.id desc limit 200
    ) x;
  else
    raise exception 'حدد جروب أو محادثة';
  end if;
  return res;
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_name_check(p_token text, p_name text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; d public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if coalesce(trim(p_name),'')='' then return jsonb_build_object('taken',false); end if;
  select * into d from public.aman_crm_users u where lower(trim(u.name))=lower(trim(p_name)) limit 1;
  if d.id is null then return jsonb_build_object('taken',false); end if;
  return jsonb_build_object('taken',true,'name',d.name,'role',d.role,'status',d.status);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_note_send(p_token text, p_client_id bigint, p_to_user bigint, p_project_id bigint, p_body text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; r record;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  select name,role into r from public.aman_crm_users where id=p_to_user;
  if r.role is null or r.role<>'broker' then raise exception 'اختر بروكر'; end if;
  insert into public.aman_crm_notes(to_user,from_user,client_id,project_id,body)
  values (p_to_user,u.id,p_client_id,p_project_id,p_body);
  return jsonb_build_object('ok',true,'msg','تم إرسال الإشعار للبروكر '||r.name);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_notif_send(p_token text, p_title text, p_body text, p_role text, p_user bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; t public.aman_crm_users; nid bigint;
begin
  me := public.aman_crm_auth(p_token);
  if me.role not in ('admin','sales','sales_manager') then raise exception 'مالكش صلاحية للعملية دي' using errcode='42501'; end if;
  if coalesce(trim(p_title),'')='' then raise exception 'اكتب عنوان الرسالة'; end if;
  if p_user is not null then
    select * into t from public.aman_crm_users where id=p_user and status='approved';
    if t.id is null then raise exception 'المستخدم غير موجود أو مش مفعّل'; end if;
    if me.role='sales' and t.role<>'broker' then raise exception 'السيلز يبعت للبروكرات بس' using errcode='42501'; end if;
  elsif p_role is not null then
    if p_role not in ('admin','sales','broker','sales_manager') then raise exception 'دور غير معروف'; end if;
    if me.role='sales' and p_role<>'broker' then raise exception 'السيلز يبعت للبروكرات بس' using errcode='42501'; end if;
  else raise exception 'حدد مين هيوصله الإشعار'; end if;
  insert into public.aman_crm_notifs(from_user,target,target_user,target_role,title,body)
  values (me.id, case when p_user is null then 'role' else 'user' end, p_user, p_role, trim(p_title), nullif(trim(coalesce(p_body,'')),''))
  returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_project_archive(p_token text, p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  update public.aman_crm_projects set active=false where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_project_sales(p_token text, p_id bigint, p_sales_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  update public.aman_crm_projects set sales_id=p_sales_id where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_project_save(p_token text, p_id bigint, p_name text, p_location text, p_price_from numeric, p_units integer, p_descr text, p_section_id bigint DEFAULT NULL::bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; nid bigint;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_id is not null and u.role not in ('admin','sales_manager') then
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
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_project_video(p_token text, p_id bigint, p_video text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  update public.aman_crm_projects set video=nullif(trim(coalesce(p_video,'')),'') where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_threads(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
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
      and ( (me.role='broker' and o.role='sales')
         or (me.role='sales' and o.role in ('broker','admin'))
         or (me.role in ('admin','sales_manager')) )
  ) x;
  return jsonb_build_object('group', (case when me.role in ('admin','sales','sales_manager') then g else null end), 'threads', others);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_unit_save(p_token text, p_id bigint, p_project_id bigint, p_no text, p_kind text, p_type text, p_area numeric, p_price numeric, p_status text, p_note text, p_img text, p_pay_type text DEFAULT NULL::text, p_price_m2 numeric DEFAULT NULL::numeric, p_floor text DEFAULT NULL::text, p_plot_no text DEFAULT NULL::text, p_jawar_no text DEFAULT NULL::text, p_years integer DEFAULT NULL::integer, p_inst_system text DEFAULT NULL::text, p_garden_area numeric DEFAULT NULL::numeric, p_garden_price_m2 numeric DEFAULT NULL::numeric, p_down_pct numeric DEFAULT NULL::numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; nid bigint;
  v_area numeric := coalesce(p_area,0);
  v_garea numeric := coalesce(p_garden_area,0);
  v_total numeric; v_down numeric; v_rem numeric; v_n integer; v_inst numeric;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_id is not null and u.role<>'admin' then
    raise exception 'تعديل الوحدة للمدير فقط' using errcode='42501';
  end if;
  if coalesce(trim(p_no),'')='' then raise exception 'اكتب رقم الوحدة'; end if;

  v_total := round(coalesce(p_price_m2,0) * v_area + coalesce(p_garden_price_m2,0) * v_garea, 2);
  if v_total = 0 then v_total := coalesce(p_price,0); end if;

  if coalesce(p_pay_type,'cash')='install' then
    if coalesce(p_years,0) <= 0 then raise exception 'اكتب مدة التقسيط بالسنوات'; end if;
    if coalesce(p_inst_system,'quarter') not in ('quarter','semi') then raise exception 'نظام التقسيط ربع سنوي أو نصف سنوي'; end if;
    v_n := p_years * (case when p_inst_system='semi' then 2 else 4 end);
    v_down := round(v_total * coalesce(p_down_pct,0) / 100, 2);
    v_rem := v_total - v_down;
    v_inst := round(v_rem / v_n, 2);
  else
    v_n := null; v_down := null; v_rem := null; v_inst := null;
  end if;

  if p_id is null then
    insert into public.aman_crm_units(project_id,no,kind,type,area,price,status,note,img,
      pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,
      total,down_amount,remaining,inst_count,inst_amount)
    values (p_project_id,trim(p_no),coalesce(p_kind,'unit'),p_type,v_area,v_total,coalesce(p_status,'available'),p_note,p_img,
      coalesce(p_pay_type,'cash'),p_price_m2,p_floor,p_plot_no,p_jawar_no,p_years,p_inst_system,v_garea,p_garden_price_m2,p_down_pct,
      v_total,v_down,v_rem,v_n,v_inst)
    returning id into nid;
  else
    update public.aman_crm_units set project_id=coalesce(p_project_id,project_id),no=trim(p_no),type=p_type,area=v_area,
      price=v_total,status=coalesce(p_status,status),note=p_note,img=coalesce(p_img,img),
      pay_type=coalesce(p_pay_type,pay_type),price_m2=p_price_m2,floor=p_floor,plot_no=p_plot_no,jawar_no=p_jawar_no,
      years=p_years,inst_system=p_inst_system,garden_area=v_garea,garden_price_m2=p_garden_price_m2,down_pct=p_down_pct,
      total=v_total,down_amount=v_down,remaining=v_rem,inst_count=v_n,inst_amount=v_inst,updated_at=now()
    where id=p_id returning id into nid;
  end if;

  return jsonb_build_object('ok',true,'id',nid,'total',v_total,'down',v_down,'remaining',v_rem,'inst_count',v_n,'inst_amount',v_inst);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_unit_sell(p_token text, p_id bigint, p_client_id bigint, p_broker_id bigint, p_price numeric, p_paid numeric, p_status text DEFAULT 'reserved'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if coalesce(p_paid,0) > coalesce(p_price,0) then raise exception 'المدفوع أكبر من السعر'; end if;
  update public.aman_crm_units set client_id=p_client_id, broker_id=p_broker_id, price=coalesce(p_price,price),
    paid=coalesce(p_paid,0), status=coalesce(p_status,status), sales_id=coalesce(sales_id,u.id), updated_at=now()
   where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_unit_set_status(p_token text, p_id bigint, p_status text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_status not in ('available','reserved','sold','unavailable') then raise exception 'حالة غير معروفة'; end if;
  update public.aman_crm_units set status=p_status, updated_at=now() where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_units(p_token text, p_project_id bigint DEFAULT NULL::bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; see_price boolean;
begin
  u := public.aman_crm_auth(p_token);
  see_price := u.role in ('admin','sales','sales_manager');
  return jsonb_build_object(
   'see_price', see_price,
   'units', coalesce((select jsonb_agg(jsonb_build_object(
      'id',x.id,'project_id',x.project_id,'project',pr.name,'no',x.no,'kind',x.kind,'type',x.type,
      'area',x.area,'status',x.status,'img',x.img,'note',x.note,'paid',x.paid,
      'price', case when see_price then x.price end,
      'down', case when see_price then x.down end,
      'pay_type',x.pay_type,'price_m2',case when see_price then x.price_m2 end,
      'floor',x.floor,'plot_no',x.plot_no,'jawar_no',x.jawar_no,
      'years',x.years,'inst_system',x.inst_system,
      'garden_area',x.garden_area,'garden_price_m2',case when see_price then x.garden_price_m2 end,
      'down_pct',x.down_pct,'total',case when see_price then x.total end,
      'down_amount',case when see_price then x.down_amount end,
      'remaining',case when see_price then x.remaining end,
      'inst_count',x.inst_count,'inst_amount',case when see_price then x.inst_amount end,
      'client', cl.name, 'client_id', x.client_id, 'broker', b.name, 'broker_id', x.broker_id,
      'at',to_char(x.updated_at,'YYYY-MM-DD')) order by x.project_id, x.no::text)
    from public.aman_crm_units x
    join public.aman_crm_projects pr on pr.id=x.project_id
    left join public.aman_crm_clients cl on cl.id=x.client_id
    left join public.aman_crm_users b on b.id=x.broker_id
    where (p_project_id is null or x.project_id=p_project_id)
      and (u.role<>'broker' or x.status<>'unavailable')
      and (u.role<>'client' or x.client_id in (select cc.id from public.aman_crm_clients cc where cc.user_id=u.id))),'[]'::jsonb));
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_usage_report(p_token text, p_days integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; res jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  select coalesce(jsonb_agg(x order by x.week_seconds desc),'[]'::jsonb) into res from (
    select u.id, u.name, u.role,
      coalesce(sum(case when g.day=current_date then g.seconds else 0 end),0) as today_seconds,
      coalesce(sum(g.seconds),0) as week_seconds,
      coalesce(sum(case when g.day=current_date - 1 then g.seconds else 0 end),0) as yesterday_seconds
    from public.aman_crm_users u
    left join public.aman_crm_usage g on g.user_id=u.id and g.day > current_date - greatest(1,least(coalesce(p_days,7),60))
    where u.role in ('admin','sales') and u.status='approved'
    group by u.id,u.name,u.role
  ) x;
  return res;
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_user_add(p_token text, p_name text, p_username text, p_password text, p_role text, p_phone text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; nid bigint;
begin
  u := public.aman_crm_auth(p_token, array['admin']);
  if p_role not in ('admin','sales','sales_manager','broker','client') then raise exception 'دور غير معروف'; end if;
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' then
    raise exception 'املأ كل الحقول';
  end if;
  if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  if exists(select 1 from public.aman_crm_users where lower(username)=lower(trim(p_username))) then
    raise exception 'اسم المستخدم مستخدم قبل كده';
  end if;
  insert into public.aman_crm_users(name,username,pass_hash,role,status,phone)
  values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),p_role,'approved',p_phone)
  returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_user_update(p_token text, p_id bigint, p_name text, p_phone text, p_username text, p_role text, p_password text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; t public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin']);
  select * into t from public.aman_crm_users where id=p_id;
  if t.id is null then raise exception 'المستخدم غير موجود'; end if;
  if t.role='admin' then raise exception 'حساب المدير بيتعدل من لوحة المنصة'; end if;
  if t.status='deleted' then raise exception 'الحساب محذوف'; end if;
  if p_role not in ('sales','sales_manager','broker','client') then raise exception 'دور غير معروف'; end if;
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
end $function$;

