begin;
CREATE OR REPLACE FUNCTION public.aman_crm_general_notifs(p_token text, p_limit integer DEFAULT 50)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare me public.aman_crm_users; res jsonb; unread int;
begin
  me := public.aman_crm_auth(p_token);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
    select n.id, n.created_at, n.title, n.body, n.route,
           (r.user_id is not null) as is_read,
           fu.name as from_name, fu.role as from_role,
           (select count(*) from public.aman_crm_notif_reads rr where rr.notif_id=n.id) as readers,
           (select count(*) from public.aman_crm_users uu where uu.status='approved' and ((n.target='user' and uu.id=n.target_user) or (n.target='role' and uu.role=n.target_role))) as total_targets
    from public.aman_crm_notifs n
    left join public.aman_crm_notif_reads r on r.notif_id=n.id and r.user_id=me.id
    left join public.aman_crm_users fu on fu.id=n.from_user
    where ((n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role))
      and coalesce(r.dismissed,false)=false and coalesce(n.route,'') !~ '^chat([/:]|$)'
    order by n.created_at desc limit greatest(1,least(p_limit,200))
  ) x;
  select count(*) into unread from public.aman_crm_notifs n
    left join public.aman_crm_notif_reads r on r.notif_id=n.id and r.user_id=me.id
    where r.user_id is null and coalesce(n.route,'') !~ '^chat([/:]|$)' and ((n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role));
  return jsonb_build_object('items',res,'unread',unread);
end $function$;
revoke all on function public.aman_crm_general_notifs(text,integer) from public;
grant execute on function public.aman_crm_general_notifs(text,integer) to anon, authenticated;
CREATE OR REPLACE FUNCTION public.aman_crm_notifs(p_token text, p_limit integer DEFAULT 50)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare me public.aman_crm_users; res jsonb; unread int;
begin
  me := public.aman_crm_auth(p_token);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
    select n.id, n.created_at, n.title, n.body, n.route,
           (r.user_id is not null) as is_read,
           fu.name as from_name, fu.role as from_role,
           (select count(*) from public.aman_crm_notif_reads rr where rr.notif_id=n.id) as readers,
           (select count(*) from public.aman_crm_users uu where uu.status='approved' and ((n.target='user' and uu.id=n.target_user) or (n.target='role' and uu.role=n.target_role))) as total_targets
    from public.aman_crm_notifs n
    left join public.aman_crm_notif_reads r on r.notif_id=n.id and r.user_id=me.id
    left join public.aman_crm_users fu on fu.id=n.from_user
    where ((n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role))
      and coalesce(r.dismissed,false)=false
    order by n.created_at desc limit greatest(1,least(p_limit,200))
  ) x;
  select count(*) into unread from public.aman_crm_notifs n
    left join public.aman_crm_notif_reads r on r.notif_id=n.id and r.user_id=me.id
    where r.user_id is null and ((n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role));
  return jsonb_build_object('items',res,'unread',unread);
end $function$;
drop trigger if exists aman_crm_msg_notify on public.aman_crm_msgs;
create trigger aman_crm_msg_notify after insert on public.aman_crm_msgs for each row execute function public.tr_aman_crm_msg_notify();
commit;
