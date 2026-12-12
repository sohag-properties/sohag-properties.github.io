begin;
alter table public.aman_crm_logs add column if not exists request_id uuid;
create unique index if not exists aman_crm_logs_request_unique on public.aman_crm_logs(by_user,request_id) where request_id is not null;
create or replace function public.aman_crm_client_log_write_internal(p_token text,p_client_id bigint,p_body text,p_request_id uuid)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare u public.aman_crm_users; b text:=btrim(coalesce(p_body,'')); prior public.aman_crm_logs;
begin
 u:=public.aman_crm_auth(p_token);
 if b='' then raise exception 'اكتب نص الملاحظة'; end if;
 if not exists(select 1 from public.aman_crm_clients c where c.id=p_client_id and (u.role='admin' or c.owner_id=u.id or exists(select 1 from public.aman_crm_deals d where d.client_id=c.id and d.broker_id=u.id))) then
  raise exception 'العميل ده مش عندك' using errcode='42501';
 end if;
 -- Serialize submissions by author so two overlapping HTTP requests cannot both create the same operation.
 perform pg_advisory_xact_lock(hashtextextended('aman:contact:'||u.id::text,0));
 if p_request_id is not null then
  select * into prior from public.aman_crm_logs where by_user=u.id and request_id=p_request_id;
  if found then
   if prior.client_id is distinct from p_client_id or prior.body is distinct from b then raise exception 'طلب الحفظ اتغير. اعمل حفظ تاني.' using errcode='22023'; end if;
   return jsonb_build_object('ok',true,'id',prior.id,'duplicate',true);
  end if;
 else
  -- Legacy browsers have no request identifier. Within one short retry window, suppress an identical note by the same author on the same client.
  select * into prior from public.aman_crm_logs where by_user=u.id and client_id=p_client_id and body=b and created_at>=clock_timestamp()-interval '25 seconds' order by created_at desc limit 1;
  if found then return jsonb_build_object('ok',true,'id',prior.id,'duplicate',true); end if;
 end if;
 insert into public.aman_crm_logs(client_id,body,by_user,request_id,created_at) values(p_client_id,b,u.id,p_request_id,clock_timestamp()) returning * into prior;
 return jsonb_build_object('ok',true,'id',prior.id,'duplicate',false);
end $$;
revoke all on function public.aman_crm_client_log_write_internal(text,bigint,text,uuid) from public,anon,authenticated;
create or replace function public.aman_crm_client_log_add(p_token text,p_client_id bigint,p_body text)
returns jsonb language sql security definer set search_path=pg_catalog as $$
 select public.aman_crm_client_log_write_internal(p_token,p_client_id,p_body,null);
$$;
create or replace function public.aman_crm_client_log_add_once(p_token text,p_client_id bigint,p_body text,p_request_id uuid)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
begin
 if p_request_id is null then raise exception 'معرّف الطلب مطلوب' using errcode='22023'; end if;
 return public.aman_crm_client_log_write_internal(p_token,p_client_id,p_body,p_request_id);
end $$;
revoke all on function public.aman_crm_client_log_add_once(text,bigint,text,uuid) from public;
grant execute on function public.aman_crm_client_log_add_once(text,bigint,text,uuid) to anon,authenticated;
commit;
