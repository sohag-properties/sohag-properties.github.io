-- mig25: البروكر مالوش علاقة بالأرقام المحاسبية — إخفاء أسعار المشاريع والمبيعات والمدفوع على السيرفر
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
          'id',p.id,'name',p.name,'location',p.location,'price_from',case when u.role='broker' then null else p.price_from end,'units',p.units,'descr',p.descr,
          'installment_years',p.installment_years,'down_pct',case when u.role='broker' then null else p.down_pct end,'photo',p.photo,'video',p.video,'status',p.status,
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
        'id',p.id,'name',p.name,'location',p.location,'price_from',case when u.role='broker' then null else p.price_from end,'units',p.units,'descr',p.descr,'installment_years',p.installment_years,'down_pct',case when u.role='broker' then null else p.down_pct end,'photo',p.photo,'video',p.video,'status',p.status,'sales_id',p.sales_id,'sales',(select su.name from public.aman_crm_users su where su.id=p.sales_id),'section_id',p.section_id,'section',(select ss.key from public.aman_crm_sections ss where ss.id=p.section_id),'section_name',(select ss.name from public.aman_crm_sections ss where ss.id=p.section_id),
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
      where case u.role when 'admin' then true when 'sales_manager' then true when 'sales' then d.sales_id=u.id else false end),'[]'::jsonb),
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

notify pgrst, 'reload schema';
