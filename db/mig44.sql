-- mig44: العميل يشوف السيلز المسؤول عنه بس في الشات (ومعاه رقمه للتواصل)
create or replace function public.aman_crm_my_sales(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; sid bigint; s public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token);
  if me.role <> 'client' then return jsonb_build_object('ok',false,'role',me.role); end if;
  sid := public.aman_crm_client_sales(me.id);
  if sid is null then return jsonb_build_object('ok',true,'sales',null); end if;
  select * into s from public.aman_crm_users where id=sid;
  return jsonb_build_object('ok',true,'sales',jsonb_build_object('id',s.id,'name',s.name,'phone',s.phone));
end $f$;
notify pgrst, 'reload schema';
