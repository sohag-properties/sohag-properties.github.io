begin;
create or replace function public.aman_crm_project_photo_allowed(p_token text,p_path text)
returns boolean language sql stable security definer set search_path to 'public' as $f$
  select exists(
    select 1 from public.aman_crm_sessions s join public.aman_crm_users u on u.id=s.user_id
    join public.aman_crm_projects p on p.id::text=split_part(p_path,'/',2)
    where s.token=p_token and u.status='approved'
      and coalesce(s.last_seen,s.created_at)>now()-interval '30 days'
      and p.active and p_path ~ '^project/[0-9]+/[0-9a-f-]{36}\.jpg$'
      and (u.role in ('admin','general_manager','sales_manager') or (u.role='sales' and u.id in (p.created_by,p.sales_id)))
  );
$f$;
revoke all on function public.aman_crm_project_photo_allowed(text,text) from public;
grant execute on function public.aman_crm_project_photo_allowed(text,text) to anon,authenticated;
drop policy if exists aman_media_write on public.aman_crm_media;
drop policy if exists aman_media_read on public.aman_crm_media;
drop policy if exists aman_media_obj_ins on storage.objects;
drop policy if exists aman_media_obj_del on storage.objects;
create policy aman_media_obj_ins on storage.objects for insert to anon, authenticated
  with check (bucket_id='aman-media' and public.aman_crm_project_photo_allowed(current_setting('request.headers',true)::json->>'x-aman-token',name));
create policy aman_media_read on public.aman_crm_media for select using (false);
create or replace function public.aman_crm_project_photo_add(p_token text,p_id bigint,p_path text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; v_url text; lid bigint; n integer;
begin
  me := public.aman_crm_auth(p_token,array['admin','general_manager','sales_manager','sales']);
  perform 1 from public.aman_crm_projects where id=p_id for update;
  if split_part(p_path,'/',2) is distinct from p_id::text or not public.aman_crm_project_photo_allowed(p_token,p_path) then
    raise exception 'رفع الصور للمشروع ده متاح لإدارته والسيلز المسؤول عنه بس' using errcode='42501';
  end if;
  if not exists(select 1 from storage.objects where bucket_id='aman-media' and name=p_path) then raise exception 'الصورة ماوصلتش'; end if;
  select id into lid from public.aman_crm_media where owner_kind='project' and owner_id=p_id and path=p_path;
  if lid is not null then return jsonb_build_object('ok',true,'id',lid); end if;
  select count(*) into n from public.aman_crm_media where owner_kind='project' and owner_id=p_id;
  if n>=12 then raise exception 'الحد الأقصى 12 صورة للمشروع'; end if;
  v_url := 'https://nfjofcshfnemunbanhry.supabase.co/storage/v1/object/public/aman-media/'||p_path;
  insert into public.aman_crm_media(owner_kind,owner_id,path,url,sort,is_cover,created_by)
  values('project',p_id,p_path,v_url,n,n=0,me.id) returning id into lid;
  update public.aman_crm_projects set photo=v_url where id=p_id and nullif(btrim(photo),'') is null;
  return jsonb_build_object('ok',true,'id',lid,'url',v_url);
end $f$;
create or replace function public.aman_crm_project_photos(p_id bigint)
returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('url',m.url,'id',m.id) order by m.sort,m.id),'[]'::jsonb)
  from public.aman_crm_media m join public.aman_crm_projects p on p.id=m.owner_id and p.active
  where m.owner_kind='project' and m.owner_id=p_id;
$f$;
revoke all on function public.aman_crm_project_photo_add(text,bigint,text) from public;
revoke all on function public.aman_crm_project_photos(bigint) from public;
grant execute on function public.aman_crm_project_photo_add(text,bigint,text) to anon,authenticated;
grant execute on function public.aman_crm_project_photos(bigint) to anon,authenticated;
create or replace function public.aman_crm_project_photo_ids(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users;
begin
 me := public.aman_crm_auth(p_token,array['sales','admin','sales_manager','general_manager']);
 return coalesce((select jsonb_agg(p.id) from public.aman_crm_projects p where p.active and (me.role<>'sales' or me.id in (p.created_by,p.sales_id))),'[]'::jsonb);
end $f$;
revoke all on function public.aman_crm_project_photo_ids(text) from public;
grant execute on function public.aman_crm_project_photo_ids(text) to anon,authenticated;
commit;
