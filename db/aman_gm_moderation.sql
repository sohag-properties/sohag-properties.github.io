begin;
create schema if not exists aman_gm_private;
revoke all on schema aman_gm_private from public,anon,authenticated;
create table if not exists aman_gm_private.moderation_log(id bigint generated always as identity primary key,at timestamptz not null default now(),actor bigint not null,kind text not null,operation text not null,target bigint not null,original jsonb not null);
revoke all on all tables in schema aman_gm_private from public,anon,authenticated;
create function aman_gm_private.require_gm(p_token text) returns bigint language plpgsql security definer set search_path=pg_catalog as $$
declare u public.aman_crm_users;
begin
 u:=public.aman_crm_auth(p_token);
 if u.is_gm is not true or u.role not in ('admin','general_manager') then raise exception 'العملية دي للمدير العام فقط' using errcode='42501'; end if;
 return u.id;
end $$;
revoke all on function aman_gm_private.require_gm(text) from public,anon,authenticated;
create function public.aman_gm_moderate(p_token text,p_kind text,p_id bigint,p_operation text,p_body text default null) returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare actor bigint; note public.aman_crm_logs; msg public.aman_crm_msgs; original jsonb; b text:=btrim(coalesce(p_body,''));
begin
 actor:=aman_gm_private.require_gm(p_token);
 if p_operation is null or p_operation not in ('edit','delete') or (p_operation='edit' and length(b) not between 1 and 4000) then raise exception 'اختار العملية واكتب نص صحيح' using errcode='22023'; end if;
 if p_kind='client_note' then
  select * into note from public.aman_crm_logs where id=p_id and client_id is not null for update;
  if not found then raise exception 'الملاحظة مش موجودة' using errcode='22023'; end if;
  original:=to_jsonb(note)-'request_id';
  if p_operation='delete' then delete from public.aman_crm_logs where id=p_id; else update public.aman_crm_logs set body=b where id=p_id; end if;
 elsif p_kind='message' then
  -- Same conversations available in the GM inbox. Do not open other people's private threads.
  select * into msg from public.aman_crm_msgs where id=p_id and (grp='work' or from_user=actor or to_user=actor) for update;
  if not found then raise exception 'الرسالة مش متاحة في محادثاتك' using errcode='42501'; end if;
  original:=to_jsonb(msg);
  if p_operation='delete' then
   original:=original||jsonb_build_object('read_receipts',coalesce((select jsonb_agg(to_jsonb(r)) from public.aman_crm_msg_reads r where r.msg_id=p_id),'[]'::jsonb));
   delete from public.aman_crm_msg_reads where msg_id=p_id;delete from public.aman_crm_msgs where id=p_id;
  else update public.aman_crm_msgs set body=b where id=p_id; end if;
 else raise exception 'نوع سجل غير معروف' using errcode='22023'; end if;
 insert into aman_gm_private.moderation_log(actor,kind,operation,target,original) values(actor,p_kind,p_operation,p_id,original);
 return jsonb_build_object('ok',true);
end $$;
create function public.aman_gm_sections(p_token text) returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
begin
 perform aman_gm_private.require_gm(p_token);
 return coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'sort',sort,'active',active) order by sort,id) from public.aman_crm_sections),'[]'::jsonb);
end $$;
CREATE OR REPLACE FUNCTION public.aman_gm_section_save(p_token text, p_id bigint, p_name text, p_key text, p_sort integer, p_active boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; nid bigint;
begin
  perform aman_gm_private.require_gm(p_token);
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
end $function$;
CREATE OR REPLACE FUNCTION public.aman_gm_section_delete(p_token text, p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare u public.aman_crm_users; n integer;
begin
  perform aman_gm_private.require_gm(p_token);
  lock table public.aman_crm_projects in share row exclusive mode;
  select count(*) into n from public.aman_crm_projects where section_id=p_id;
  if n>0 then raise exception 'القسم فيه % مشروع — انقلهم لقسم تاني الأول', n; end if;
  delete from public.aman_crm_sections where id=p_id;
  return jsonb_build_object('ok',true);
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
          'id',p.id,'name',p.name,'location',p.location,'price_from',case when u.role='broker' then null else p.price_from end,'units',p.units,'descr',p.descr,
          'installment_years',p.installment_years,'down_pct',case when u.role='broker' then null else p.down_pct end,'photo',p.photo,'video',p.video,'status',p.status,
          'section',(select ss.key from public.aman_crm_sections ss where ss.id=p.section_id),'section_name',(select ss.name from public.aman_crm_sections ss where ss.id=p.section_id),
          'pub_state', case when p.pub_at > now()-interval '20 seconds' then 'publishing'
                            when p.active and p.section_id is not null then 'published'
                            else 'none' end,
          'pub_reason', case when not p.active then 'المشروع موقوف'
                             when p.section_id is null then 'مفيش قسم'
                             else null end,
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
          'pub_state', case when p.pub_at > now()-interval '20 seconds' then 'publishing'
                            when p.active and p.section_id is not null then 'published'
                            else 'none' end,
          'pub_reason', case when not p.active then 'المشروع موقوف'
                             when p.section_id is null then 'مفيش قسم'
                             else null end,
        'deals_count',(select count(*) from public.aman_crm_deals d where d.project_id=p.id)) order by p.id desc)
      from public.aman_crm_projects p where p.active),'[]'::jsonb),
    'users', case when u.role in ('admin','sales_manager') then coalesce((select jsonb_agg(to_jsonb(x)-'pass_hash' order by x.id) from public.aman_crm_users x),'[]'::jsonb) else '[]'::jsonb end,
    'clients', coalesce((select jsonb_agg(jsonb_build_object(
        'id',c.id,'name',c.name,'phone',c.phone,'owner',o.name,'owner_id',c.owner_id,'status',c.status,
        'project',p.name,'project_id',c.project_id,
        'logs',coalesce((select jsonb_agg(jsonb_build_object('id',l.id,'body',l.body,'at',to_char(l.created_at,'YYYY-MM-DD HH24:MI')) order by l.id desc)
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
revoke all on function public.aman_gm_sections(text),public.aman_gm_section_save(text,bigint,text,text,integer,boolean),public.aman_gm_section_delete(text,bigint),public.aman_gm_moderate(text,text,bigint,text,text) from public;
grant execute on function public.aman_gm_sections(text),public.aman_gm_section_save(text,bigint,text,text,integer,boolean),public.aman_gm_section_delete(text,bigint),public.aman_gm_moderate(text,text,bigint,text,text) to anon,authenticated;
commit;
