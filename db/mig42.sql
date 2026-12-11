-- mig42: راوت لكل إشعار — دوس الإشعار يفتح القسم اللي جاي منه
-- الراوت نص زي: projects/12 · chat/u14 · chat/work · clients/7 · resell/requests · appts · missions/3 · notifs

alter table public.aman_crm_notifs add column if not exists route text;

-- notify_user يقبل راوت (الافتراضي حسب النوع لو مش متمرر)
create or replace function public.aman_crm_notify_user(p_user_id bigint, p_kind text, p_title text,
  p_body text default null, p_from bigint default null, p_route text default null)
returns bigint language plpgsql security definer set search_path to 'public' as $f$
declare nid bigint; r text;
begin
  if p_user_id is null then return null; end if;
  r := nullif(trim(coalesce(p_route,'')),'');
  if r is null then
    r := case coalesce(p_kind,'')
           when 'chat' then 'chat'
           when 'mission' then 'missions'
           when 'appt' then 'appts'
           else 'notifs' end;
  end if;
  insert into public.aman_crm_notifs(from_user, target, target_user, title, body, route)
  values (p_from, 'user', p_user_id, p_title, p_body, r) returning id into nid;
  insert into public.aman_crm_notif_outbox(notif_id, user_id, kind, title, body)
  values (nid, p_user_id, coalesce(p_kind,'system'), p_title, p_body);
  perform public.aman_crm_notif_ping(p_user_id);
  return nid;
end $f$;

-- الشات: الراوت بيفتح المحادثة نفسها
create or replace function public.tr_aman_crm_msg_notify()
returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare nm text; u record;
begin
  select name into nm from public.aman_crm_users where id = new.from_user;
  if new.grp is not null then
    for u in select id from public.aman_crm_users
             where status='approved' and id <> new.from_user
               and role in ('admin','sales')
    loop
      perform public.aman_crm_notify_user(u.id, 'chat',
        'رسالة في جروب العمل من ' || coalesce(nm,'مستخدم'),
        left(coalesce(new.body,''), 140), new.from_user, 'chat/work');
    end loop;
    return new;
  end if;
  if new.to_user is null then return new; end if;
  perform public.aman_crm_notify_user(new.to_user, 'chat',
    'رسالة جديدة من ' || coalesce(nm,'مستخدم'),
    left(coalesce(new.body,''), 140), new.from_user, 'chat/u' || new.from_user);
  return new;
exception when others then return new;
end $f$;

-- الريسيل: إشعارات الطلب الجديد تفتح قائمة الطلبات، وإشعارات البائع تفتح قسم الريسيل
create or replace function public.aman_crm_resell_submit(p_token text, p_project_id bigint, p_unit_no text, p_kind text, p_area numeric, p_price numeric, p_note text, p_name text default null, p_phone text default null, p_img text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; nid bigint; pr text; vname text; vphone text;
begin
  me := public.aman_crm_auth(p_token);
  if coalesce(p_kind,'') not in ('commercial','residential') then raise exception 'حدد نوع الوحدة: تجاري أو سكني'; end if;
  vname := coalesce(nullif(trim(coalesce(me.name,'')),''), nullif(trim(coalesce(p_name,'')),''));
  vphone := coalesce(nullif(trim(coalesce(me.phone,'')),''), nullif(trim(coalesce(p_phone,'')),''));
  if vname is null then raise exception 'الاسم مش متسجل في حسابك'; end if;
  if length(regexp_replace(coalesce(vphone,''),'\D','','g'))<8 then
    raise exception 'رقم التليفون مش متسجل في حسابك — كلّم إدارة أمان';
  end if;
  if coalesce(p_price,0)<=0 then raise exception 'اكتب سعر البيع'; end if;
  select name into pr from public.aman_crm_projects where id=p_project_id;
  insert into public.aman_crm_resell(project_id,unit_no,kind,area,price,note,img,seller_name,seller_phone,seller_user_id,status,approved_by,approved_at,decided_by,decided_at)
  values (p_project_id,p_unit_no,p_kind,p_area,p_price,p_note,p_img,vname,vphone,me.id,'pending',null,null,null,null)
  returning id into nid;
  insert into public.aman_crm_notifs(title,body,target,target_role,route)
  values ('طلب ريسيل جديد محتاج موافقة',
          'الاسم: '||vname||' · التليفون: '||vphone||' · النوع: '||case p_kind when 'commercial' then 'تجاري' else 'سكني' end
          ||coalesce(' · المشروع: '||pr,'')||coalesce(' · الوحدة: '||p_unit_no,'')||coalesce(' · المساحة: '||p_area::text||' م²','')
          ||' · السعر: '||p_price::text||' ج.م · رقم الطلب '||nid, 'role','sales_manager','resell/requests');
  insert into public.aman_crm_notifs(title,body,target,target_role,route)
  values ('طلب ريسيل جديد محتاج موافقة',
          'الاسم: '||vname||' · التليفون: '||vphone||' · النوع: '||case p_kind when 'commercial' then 'تجاري' else 'سكني' end
          ||coalesce(' · المشروع: '||pr,'')||coalesce(' · الوحدة: '||p_unit_no,'')||' · السعر: '||p_price::text||' ج.م · رقم الطلب '||nid, 'role','admin','resell/requests');
  return jsonb_build_object('ok',true,'id',nid,'msg','تم رفع طلبك للموافقة — هيظهر في القسم بعد موافقة الشركة.');
end $f$;

-- قرار/حذف الريسيل: إشعار البائع يفتح قسم الريسيل
create or replace function public.aman_crm_resell_decide(p_token text, p_id bigint, p_ok boolean, p_reason text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; r public.aman_crm_resell; rs text;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  select * into r from public.aman_crm_resell where id=p_id;
  if r.id is null then raise exception 'الطلب غير موجود'; end if;
  if p_ok then
    update public.aman_crm_resell set status='approved', approved_by=me.id, approved_at=now(), decided_by=me.id, decided_at=now(), reject_reason=null where id=p_id;
  else
    rs := nullif(trim(coalesce(p_reason,'')),'');
    if rs is null then raise exception 'اكتب سبب الرفض'; end if;
    update public.aman_crm_resell set status='rejected', approved_by=null, approved_at=null, decided_by=me.id, decided_at=now(), reject_reason=left(rs,300) where id=p_id;
  end if;
  if r.seller_user_id is not null then
    perform public.aman_crm_notify_user(r.seller_user_id, 'resell',
      case when p_ok then 'تمت الموافقة على إعلان الريسيل' else 'إعلان الريسيل ما اتنشرش' end,
      case when p_ok then 'إعلانك بقى ظاهر في قسم الريسيل على صفحة الشركة.'
           else 'الشركة راجعت الإعلان: '||rs end, me.id, 'resellpub');
  end if;
  insert into public.aman_crm_logs(client_id,by_user,body)
  values (null, me.id, (case when p_ok then 'موافقة على إعلان ريسيل #' else 'رفض إعلان ريسيل #' end)||p_id||' — '||coalesce(me.name,'')||coalesce(' · سبب: '||rs,''));
  return jsonb_build_object('ok',true,'status',case when p_ok then 'approved' else 'rejected' end);
end $f$;

-- القائمة: نرجّع الراوت مع كل إشعار
create or replace function public.aman_crm_notifs(p_token text, p_limit integer default 80)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $f$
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
    where (n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role)
    order by n.created_at desc limit greatest(1,least(p_limit,200))
  ) x;
  select count(*) into unread from public.aman_crm_notifs n
    left join public.aman_crm_notif_reads r on r.notif_id=n.id and r.user_id=me.id
    where r.user_id is null and ((n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role));
  return jsonb_build_object('items',res,'unread',unread);
end $f$;

notify pgrst, 'reload schema';
