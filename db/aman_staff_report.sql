begin;
create or replace function public.aman_crm_staff_daily(p_token text, p_user_id bigint, p_day date default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; d date := coalesce(p_day,(now() at time zone 'Africa/Cairo')::date); lo timestamptz; hi timestamptz; nm text;
begin
  me := public.aman_crm_auth(p_token,array['admin','general_manager','sales_manager']);
  select name into nm from public.aman_crm_users where id=p_user_id and role in ('admin','general_manager','sales_manager','sales','accountant') and status='approved';
  if nm is null then raise exception 'الموظف غير متاح' using errcode='22023'; end if;
  lo := d::timestamp at time zone 'Africa/Cairo';
  hi := (d+1)::timestamp at time zone 'Africa/Cairo';
  return jsonb_build_object('day',d,'user_id',p_user_id,'name',nm,
    'new_clients',(select count(*) from aman_crm_clients where owner_id=p_user_id and created_at>=lo and created_at<hi),
    'contacts',(select count(*) from aman_crm_logs where by_user=p_user_id and created_at>=lo and created_at<hi),
    'chat_sent',(select count(*) from aman_crm_msgs where from_user=p_user_id and created_at>=lo and created_at<hi),
    'deals',(select count(*) from aman_crm_deals where sales_id=p_user_id and created_at>=lo and created_at<hi),
    'deals_value',(select coalesce(sum(price),0) from aman_crm_deals where sales_id=p_user_id and created_at>=lo and created_at<hi));
end $f$;
revoke all on function public.aman_crm_staff_daily(text,bigint,date) from public;
grant execute on function public.aman_crm_staff_daily(text,bigint,date) to anon, authenticated;
CREATE OR REPLACE FUNCTION public.aman_crm_heartbeat(p_token text, p_seconds integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare me public.aman_crm_users; s int;
begin
  me := public.aman_crm_auth(p_token, array['sales','admin','general_manager','sales_manager']);
  s := greatest(0, least(coalesce(p_seconds,30), 120));
  insert into public.aman_crm_usage(user_id,day,seconds) values (me.id, current_date, s)
    on conflict (user_id,day) do update set seconds = public.aman_crm_usage.seconds + excluded.seconds;
  return jsonb_build_object('ok',true);
end $function$;
commit;
