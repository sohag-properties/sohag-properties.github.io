-- mig17: دور «عميل أمان» — تسجيل + موافقة + ربط الحساب بملف العميل + بيانات العميل والأقساط
-- كمان: مدير المبيعات بقى يشوف الأسعار في الوحدات وكل المبيعات في الداتا (كان ناقص من mig16)

alter table public.aman_crm_clients add column if not exists user_id bigint;

CREATE OR REPLACE FUNCTION public.aman_crm_client_register(p_name text, p_username text, p_password text, p_phone text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
begin
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' or coalesce(trim(p_phone),'')='' then
    raise exception 'املأ كل الحقول';
  end if;
  if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  if length(regexp_replace(coalesce(p_phone,''),'\D','','g'))<10 then raise exception 'رقم الهاتف لازم ١٠ أرقام على الأقل'; end if;
  if exists(select 1 from public.aman_crm_users where lower(username)=lower(trim(p_username))) then
    raise exception 'اسم المستخدم مستخدم قبل كده';
  end if;
  insert into public.aman_crm_users(name,username,pass_hash,role,status,phone)
  values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),'client','pending',trim(p_phone));
  return jsonb_build_object('ok',true,'msg','تم التسجيل. حسابك بانتظار موافقة الشركة، وبعد الموافقة هتشوف بيانات وحدتك والأقساط.');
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

CREATE OR REPLACE FUNCTION public.aman_crm_client_me(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['client']);
  return jsonb_build_object(
    'me', to_jsonb(u)-'pass_hash',
    'records', coalesce((select jsonb_agg(rec order by rec->>'client_id') from (
      select jsonb_build_object(
        'client_id', c.id, 'name', c.name, 'phone', c.phone, 'client_status', c.status, 'seriousness', c.seriousness,
        'project', pr.name, 'project_id', c.project_id, 'project_location', pr.location,
        'units', coalesce((select jsonb_agg(jsonb_build_object(
            'unit_id', x.id, 'no', x.no, 'type', x.type, 'kind', x.kind, 'area', x.area, 'floor', x.floor,
            'status', x.status, 'pay_type', x.pay_type,
            'total', coalesce(x.total, x.price),
            'down_amount', x.down_amount,
            'remaining', coalesce(x.remaining, case when coalesce(x.total,x.price) is not null then coalesce(x.total,x.price)-coalesce(x.down_amount,0) end),
            'down_pct', x.down_pct,
            'inst_count', x.inst_count, 'inst_amount', x.inst_amount, 'inst_system', x.inst_system,
            'years', coalesce(x.years, pr.installment_years),
            'paid', coalesce(x.paid, dl.paid, 0),
            'contract_date', to_char(dl.created_at,'YYYY-MM-DD')
          ) order by x.id)
          from public.aman_crm_units x
          left join lateral (select dd.created_at, dd.paid from public.aman_crm_deals dd
             where dd.client_id=c.id and dd.unit=x.no and dd.project_id=x.project_id order by dd.id desc limit 1) dl on true
          where x.client_id=c.id),'[]'::jsonb)
      ) as rec
      from public.aman_crm_clients c
      left join public.aman_crm_projects pr on pr.id=c.project_id
      where c.user_id=u.id) z),'[]'::jsonb));
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_client_projects(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['client']);
  return jsonb_build_object(
    'projects', coalesce((select jsonb_agg(jsonb_build_object(
        'id',p.id,'name',p.name,'location',p.location,'price_from',p.price_from,'units',p.units,'descr',p.descr,
        'photo',p.photo,'video',p.video,'status',p.status,'installment_years',p.installment_years,'down_pct',p.down_pct,
        'section_name',(select ss.name from public.aman_crm_sections ss where ss.id=p.section_id),
        'available',(select count(*) from public.aman_crm_units x where x.project_id=p.id and x.status='available'),
        'unit_list', coalesce((select jsonb_agg(jsonb_build_object('no',x.no,'type',x.type,'area',x.area,'floor',x.floor,
            'price',coalesce(x.total,x.price),'inst_count',x.inst_count,'inst_amount',x.inst_amount,'pay_type',x.pay_type) order by x.no::text)
          from public.aman_crm_units x where x.project_id=p.id and x.status='available'),'[]'::jsonb)
      ) order by p.id desc) from public.aman_crm_projects p where p.active),'[]'::jsonb));
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_client_accounts(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin']);
  return jsonb_build_object(
    'accounts', coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'username',x.username,'phone',x.phone,'status',x.status) order by x.id)
       from public.aman_crm_users x where x.role='client' and coalesce(x.status,'')<>'deleted'),'[]'::jsonb),
    'links', coalesce((select jsonb_agg(jsonb_build_object('client_id',c.id,'name',c.name,'phone',c.phone,'user_id',c.user_id,'user',(select x.name from public.aman_crm_users x where x.id=c.user_id)) order by c.id)
       from public.aman_crm_clients c),'[]'::jsonb));
end $function$;

CREATE OR REPLACE FUNCTION public.aman_crm_client_link(p_token text, p_client_id bigint, p_user_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; t public.aman_crm_users;
begin
  u := public.aman_crm_auth(p_token, array['admin']);
  if not exists(select 1 from public.aman_crm_clients where id=p_client_id) then raise exception 'العميل غير موجود'; end if;
  if p_user_id is not null then
    select * into t from public.aman_crm_users where id=p_user_id;
    if t.id is null or t.role<>'client' then raise exception 'الحساب ده مش حساب عميل'; end if;
    if t.status<>'approved' then raise exception 'حساب العميل لسه مش متفعل — وافق عليه الأول'; end if;
  end if;
  update public.aman_crm_clients set user_id=p_user_id where id=p_client_id;
  return jsonb_build_object('ok',true);
end $function$;

notify pgrst, 'reload schema';
