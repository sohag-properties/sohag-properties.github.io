-- mig39: تنبيه فوري من غير جوجل — Supabase Realtime broadcast
-- التنبيه محتواه كلمة عامة بس ({"v":1}) — مفيش أي اسم عميل ولا نص رسالة بيطلع برّه الداتابيز.
-- المحتوى الحقيقي التطبيق بيسحبه من aman_crm_notifs بعد التنبيه.

create or replace function public.aman_crm_notif_ping(p_user_id bigint)
returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  if p_user_id is null then return; end if;
  perform realtime.send(jsonb_build_object('v',1,'t',extract(epoch from now())::bigint),
                        'notif', 'aman-notif-' || p_user_id, false);
  update public.aman_crm_notif_outbox set delivered_at = now(), channel = 'realtime'
  where user_id = p_user_id and delivered_at is null;
exception when others then null;
end $f$;

-- الدالة الواحدة: بتسجل الإشعار + بتنبّه فوراً
create or replace function public.aman_crm_notify_user(p_user_id bigint, p_kind text, p_title text,
  p_body text default null, p_from bigint default null)
returns bigint language plpgsql security definer set search_path to 'public' as $f$
declare nid bigint;
begin
  if p_user_id is null then return null; end if;
  insert into public.aman_crm_notifs(from_user, target, target_user, title, body)
  values (p_from, 'user', p_user_id, p_title, p_body) returning id into nid;
  insert into public.aman_crm_notif_outbox(notif_id, user_id, kind, title, body)
  values (nid, p_user_id, coalesce(p_kind,'system'), p_title, p_body);
  perform public.aman_crm_notif_ping(p_user_id);
  return nid;
end $f$;

-- شات الجروبات: جروب 'work' = المدير + السيلز (زي ما الشات بيسمح)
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
        left(coalesce(new.body,''), 140), new.from_user);
    end loop;
    return new;
  end if;
  if new.to_user is null then return new; end if;
  perform public.aman_crm_notify_user(new.to_user, 'chat',
    'رسالة جديدة من ' || coalesce(nm,'مستخدم'),
    left(coalesce(new.body,''), 140), new.from_user);
  return new;
exception when others then return new;
end $f$;

notify pgrst, 'reload schema';
