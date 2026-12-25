begin;
create or replace function public.aman_crm_company_day(p_token text,p_day date default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; d date := coalesce(p_day,(now() at time zone 'Africa/Cairo')::date); lo timestamptz; hi timestamptz;
begin
  me := public.aman_crm_auth(p_token,array['admin','general_manager','sales_manager']);
  lo := d::timestamp at time zone 'Africa/Cairo'; hi := (d+1)::timestamp at time zone 'Africa/Cairo';
  return jsonb_build_object('day',d,
    'visits',(select count(*) from public.aman_crm_visits where at>=lo and at<hi),
    'visitors',(select count(distinct sid) from public.aman_crm_visits where at>=lo and at<hi),
    'clients',(select count(*) from public.aman_crm_clients where created_at>=lo and created_at<hi),
    'deals',(select count(*) from public.aman_crm_deals where created_at>=lo and created_at<hi),
    'deals_value',(select coalesce(sum(price),0) from public.aman_crm_deals where created_at>=lo and created_at<hi),
    'confirmed_installments',(select coalesce(sum(amount),0) from public.aman_acc_installments where confirmed_at>=lo and confirmed_at<hi),
    'bot_sessions',(select count(*) from public.aman_crm_bot_sess where updated_at>=lo and updated_at<hi),
    'bot_leads',(select count(*) from public.aman_crm_bot_leads where created_at>=lo and created_at<hi),
    'sales',coalesce((select jsonb_agg(jsonb_build_object('name',u.name,
      'clients',(select count(*) from public.aman_crm_clients where owner_id=u.id and created_at>=lo and created_at<hi),
      'logs',(select count(*) from public.aman_crm_logs where by_user=u.id and client_id is not null and created_at>=lo and created_at<hi),
      'client_messages',(select count(*) from public.aman_crm_msgs m join public.aman_crm_users c on c.id=m.to_user and c.role='client' where m.from_user=u.id and m.created_at>=lo and m.created_at<hi),
      'appointments',(select count(*) from public.aman_crm_appts where sales_id=u.id and at>=lo and at<hi),
      'deals',(select count(*) from public.aman_crm_deals where sales_id=u.id and created_at>=lo and created_at<hi),
      'deals_value',(select coalesce(sum(price),0) from public.aman_crm_deals where sales_id=u.id and created_at>=lo and created_at<hi)
      ) order by u.name,u.id) from public.aman_crm_users u where u.role='sales' and u.status='approved'),'[]'::jsonb),
    'bot_referrals',case when me.role in ('admin','general_manager') then coalesce((select jsonb_agg(jsonb_build_object('time',to_char(l.created_at at time zone 'Africa/Cairo','HH24:MI'),'sales',coalesce(u.name,'غير مسند')) order by l.created_at) from public.aman_crm_bot_leads l left join public.aman_crm_users u on u.id=l.sales_id where l.created_at>=lo and l.created_at<hi),'[]'::jsonb) else '[]'::jsonb end);
end $f$;
revoke all on function public.aman_crm_company_day(text,date) from public;
grant execute on function public.aman_crm_company_day(text,date) to anon,authenticated;
commit;
