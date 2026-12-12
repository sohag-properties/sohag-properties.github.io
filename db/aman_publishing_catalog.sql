begin;
create schema aman_publishing_private;
revoke all on schema aman_publishing_private from public;
create view aman_publishing_private.cards(kind,id,title,category,category_name,img,feature,area) as
  select 'project'::text kind,p.id,p.name title,'section:'||s.id::text category,s.name category_name,p.photo img,p.location feature,null::numeric area
   from public.aman_crm_projects p join public.aman_crm_sections s on s.id=p.section_id and s.active where p.active
  union all
  select 'unit',x.id,concat_ws(' · ',p.name,x.type,x.no),'section:'||s.id::text,s.name,coalesce(x.img,p.photo),nullif(x.type,''),x.area
   from public.aman_crm_units x join public.aman_crm_projects p on p.id=x.project_id and p.active join public.aman_crm_sections s on s.id=p.section_id and s.active where x.status='available'
  union all
  select 'resell',r.id,concat_ws(' · ',p.name,r.unit_no),'resell','ريسيل',coalesce(r.img,p.photo),case when r.kind='commercial' then 'وحدة تجارية' else 'وحدة سكنية' end,r.area
   from public.aman_crm_resell r left join public.aman_crm_projects p on p.id=r.project_id where r.status='approved' and (r.project_id is null or p.active)
  union all
  select 'opps',o.id,o.title,'opps','فرص استثمارية',coalesce(o.img,p.photo),o.location,o.area
   from public.aman_crm_opps o left join public.aman_crm_projects p on p.id=o.project_id where o.active and (o.project_id is null or p.active)
;
create function public.aman_publishing_catalog(p_token text,p_category text default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare u public.aman_crm_users; cats jsonb; entries jsonb;
begin
 u:=public.aman_crm_auth(p_token);
 if u.id is null or u.status is distinct from 'approved' or (u.role is distinct from 'sales' and not (coalesce(u.is_gm,false) and coalesce(u.role in ('admin','general_manager'),false))) then raise exception 'لوحة النشر للسيلز والمدير العام فقط' using errcode='42501'; end if;
 select coalesce(jsonb_agg(q order by q.ord,q.name),'[]'::jsonb) into cats from (
  select 'section:'||id::text as key,name,sort as ord from public.aman_crm_sections where active
  union all select 'resell','ريسيل',10001 union all select 'opps','فرص استثمارية',10002
 ) q;
 with card as (
  select * from aman_publishing_private.cards
 ) select coalesce(jsonb_agg(q order by q.kind,q.id desc),'[]'::jsonb) into entries from (select * from card where p_category is not null and category=p_category order by kind,id desc limit 250) q;
 return jsonb_build_object('sales_name',u.name,'phone',u.phone,'categories',cats,'items',entries);
end $$;
revoke all on function public.aman_publishing_catalog(text,text) from public;

-- Public projection is intentionally narrower than the authenticated catalog.
-- Opportunities aren't marketed publicly until an explicit publication policy exists.
create function public.aman_publishing_public_item(p_kind text,p_id bigint,p_unit text default null)
returns jsonb language sql stable security definer set search_path=pg_catalog as $$
 select (select to_jsonb(c)-'category' from aman_publishing_private.cards c where ((p_unit is null and c.kind=p_kind and c.id=p_id and p_kind in ('project','unit','resell')) or (p_kind='project' and p_unit is not null and c.kind='unit' and c.id in (select u.id from public.aman_crm_units u where u.project_id=p_id and u.no=p_unit))) order by c.id limit 1);
$$;
revoke all on function public.aman_publishing_public_item(text,bigint,text) from public;
revoke all on aman_publishing_private.cards from public;

grant execute on function public.aman_publishing_catalog(text,text),public.aman_publishing_public_item(text,bigint,text) to anon,authenticated;
commit;
