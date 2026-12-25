-- ============================================================================
-- إشعارات أمان على اللايف — سكيما aman_live
-- ملف مستقل: بيتنفذ مرة واحدة على مشروع اللايف (aman-crm-live) بعد ما تتأكد
-- إن aman_live.aman_crm_notifs و aman_live.aman_crm_msgs و aman_live.aman_crm_users موجودين.
-- مفيش أي بيانات بتتغير، ومفيش أي تعديل على دوال موجودة — كله إضافات.
-- ============================================================================

create table if not exists aman_live.aman_crm_devices (
  id         bigserial primary key,
  user_id    bigint not null references aman_live.aman_crm_users(id) on delete cascade,
  platform   text not null check (platform in ('android','web')),
  app        text,
  token      text,
  last_seen  timestamptz not null default now(),
  enabled    boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, platform, token)
);
create index if not exists aman_crm_devices_u on aman_live.aman_crm_devices(user_id, enabled);

create table if not exists aman_live.aman_crm_notif_outbox (
  id           bigserial primary key,
  notif_id     bigint references aman_live.aman_crm_notifs(id) on delete cascade,
  user_id      bigint not null references aman_live.aman_crm_users(id) on delete cascade,
  kind         text not null,
  title        text not null,
  body         text,
  created_at   timestamptz not null default now(),
  delivered_at timestamptz,
  channel      text,
  attempts     int not null default 0,
  last_error   text
);
create index if not exists aman_crm_outbox_pending on aman_live.aman_crm_notif_outbox(created_at) where delivered_at is null;

-- تنبيه فوري (Realtime broadcast) — محتواه {"v":1} بس، مفيش أي محتوى عميل
create or replace function aman_live.aman_crm_notif_ping(p_user_id bigint)
returns void language plpgsql security definer set search_path to 'aman_live' as $f$
begin
  if p_user_id is null then return; end if;
  perform realtime.send(jsonb_build_object('v',1,'t',extract(epoch from now())::bigint),
                        'notif', 'aman-notif-' || p_user_id, false);
  update aman_live.aman_crm_notif_outbox set delivered_at = now(), channel = 'realtime'
  where user_id = p_user_id and delivered_at is null;
exception when others then null;
end $f$;

-- الدالة الواحدة اللي كل المصادر بتنادي عليها
create or replace function aman_live.aman_crm_notify_user(p_user_id bigint, p_kind text, p_title text,
  p_body text default null, p_from bigint default null)
returns bigint language plpgsql security definer set search_path to 'aman_live' as $f$
declare nid bigint;
begin
  if p_user_id is null then return null; end if;
  insert into aman_live.aman_crm_notifs(from_user, target, target_user, title, body)
  values (p_from, 'user', p_user_id, p_title, p_body) returning id into nid;
  insert into aman_live.aman_crm_notif_outbox(notif_id, user_id, kind, title, body)
  values (nid, p_user_id, coalesce(p_kind,'system'), p_title, p_body);
  perform aman_live.aman_crm_notif_ping(p_user_id);
  return nid;
end $f$;

create or replace function aman_live.aman_crm_notify_role(p_role text, p_kind text, p_title text,
  p_body text default null, p_from bigint default null)
returns int language plpgsql security definer set search_path to 'aman_live' as $f$
declare u record; n int := 0;
begin
  for u in select id from aman_live.aman_crm_users where status='approved' and role = p_role loop
    perform aman_live.aman_crm_notify_user(u.id, p_kind, p_title, p_body, p_from);
    n := n + 1;
  end loop;
  return n;
end $f$;

create or replace function aman_live.aman_crm_device_reg(p_token text, p_platform text, p_app text,
  p_token_val text default null)
returns jsonb language plpgsql security definer set search_path to 'aman_live' as $f$
declare me aman_live.aman_crm_users;
begin
  me := aman_live.aman_crm_auth(p_token);
  if p_platform not in ('android','web') then raise exception 'منصة غير معروفة'; end if;
  insert into aman_live.aman_crm_devices(user_id, platform, app, token, last_seen, enabled)
  values (me.id, p_platform, p_app, nullif(btrim(coalesce(p_token_val,'')),''), now(), true)
  on conflict (user_id, platform, token) do update set last_seen = now(), enabled = true, app = excluded.app;
  return jsonb_build_object('ok', true);
end $f$;

-- شات: فردي + جروب العمل (المدير + السيلز)
create or replace function aman_live.tr_aman_crm_msg_notify()
returns trigger language plpgsql security definer set search_path to 'aman_live' as $f$
declare nm text; u record;
begin
  select name into nm from aman_live.aman_crm_users where id = new.from_user;
  if new.grp is not null then
    for u in select id from aman_live.aman_crm_users
             where status='approved' and id <> new.from_user and role in ('admin','sales')
    loop
      perform aman_live.aman_crm_notify_user(u.id, 'chat',
        'رسالة في جروب العمل من ' || coalesce(nm,'مستخدم'), left(coalesce(new.body,''), 140), new.from_user);
    end loop;
    return new;
  end if;
  if new.to_user is null then return new; end if;
  perform aman_live.aman_crm_notify_user(new.to_user, 'chat',
    'رسالة جديدة من ' || coalesce(nm,'مستخدم'), left(coalesce(new.body,''), 140), new.from_user);
  return new;
exception when others then return new;
end $f$;

drop trigger if exists aman_crm_msg_notify on aman_live.aman_crm_msgs;
create trigger aman_crm_msg_notify after insert on aman_live.aman_crm_msgs
for each row execute function aman_live.tr_aman_crm_msg_notify();

-- حساب جديد (عميل/بروكر) بانتظار الموافقة
create or replace function aman_live.tr_aman_crm_user_pending_notify()
returns trigger language plpgsql security definer set search_path to 'aman_live' as $f$
declare lbl text;
begin
  if new.status <> 'pending' then return new; end if;
  if new.role not in ('client','broker') then return new; end if;
  lbl := case new.role when 'client' then 'عميل جديد' else 'بروكر جديد' end;
  perform aman_live.aman_crm_notify_role('admin','client_request', lbl || ' بانتظار الموافقة',
    coalesce(new.name,'') || coalesce(' · ' || new.phone,''), null);
  perform aman_live.aman_crm_notify_role('sales_manager','client_request', lbl || ' بانتظار الموافقة',
    coalesce(new.name,'') || coalesce(' · ' || new.phone,''), null);
  return new;
exception when others then return new;
end $f$;

drop trigger if exists aman_crm_user_pending on aman_live.aman_crm_users;
create trigger aman_crm_user_pending after insert on aman_live.aman_crm_users
for each row execute function aman_live.tr_aman_crm_user_pending_notify();

notify pgrst, 'reload schema';
