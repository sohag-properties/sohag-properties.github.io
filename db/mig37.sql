-- mig37: أساس الإشعارات — جدول الأجهزة + دالة واحدة «ابعت إشعار لمستخدم» + صندوق إرسال
-- ملاحظة: مفيش أي إرسال فعلي هنا. ده التجهيز بس، ولما نختار الطريقة (polling أو FCM أو ntfy) نوصّل التسليم.

drop function if exists public.aman_crm_mission_req(text, text, text, timestamptz, timestamptz, text);

create table if not exists public.aman_crm_devices (
  id         bigserial primary key,
  user_id    bigint not null references public.aman_crm_users(id) on delete cascade,
  platform   text not null check (platform in ('android','web')),
  app        text,                        -- aman | tracker | web
  token      text,                        -- FCM token أو ntfy topic أو device id (فاضي = polling بس)
  last_seen  timestamptz not null default now(),
  enabled    boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, platform, token)
);
create index if not exists aman_crm_devices_u on public.aman_crm_devices(user_id, enabled);

create table if not exists public.aman_crm_notif_outbox (
  id           bigserial primary key,
  notif_id     bigint references public.aman_crm_notifs(id) on delete cascade,
  user_id      bigint not null references public.aman_crm_users(id) on delete cascade,
  kind         text not null,             -- chat | client_request | mission | late | system
  title        text not null,
  body         text,
  created_at   timestamptz not null default now(),
  delivered_at timestamptz,
  channel      text,                      -- poll | fcm | ntfy
  attempts     int not null default 0,
  last_error   text
);
create index if not exists aman_crm_outbox_pending on public.aman_crm_notif_outbox(created_at) where delivered_at is null;

-- ============ الدالة الواحدة ============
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
  return nid;
end $f$;

create or replace function public.aman_crm_notify_role(p_role text, p_kind text, p_title text,
  p_body text default null, p_from bigint default null)
returns int language plpgsql security definer set search_path to 'public' as $f$
declare u record; n int := 0;
begin
  for u in select id from public.aman_crm_users where status='approved' and role = p_role loop
    perform public.aman_crm_notify_user(u.id, p_kind, p_title, p_body, p_from);
    n := n + 1;
  end loop;
  return n;
end $f$;

-- تسجيل جهاز/توكن (التطبيق بينداها بعد الدخول، وأول ما توصل طريقة الإرسال بيتبعت التوكن)
create or replace function public.aman_crm_device_reg(p_token text, p_platform text, p_app text,
  p_token_val text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token);
  if p_platform not in ('android','web') then raise exception 'منصة غير معروفة'; end if;
  insert into public.aman_crm_devices(user_id, platform, app, token, last_seen, enabled)
  values (me.id, p_platform, p_app, nullif(btrim(coalesce(p_token_val,'')),''), now(), true)
  on conflict (user_id, platform, token) do update set last_seen = now(), enabled = true, app = excluded.app;
  return jsonb_build_object('ok', true);
end $f$;

-- اللي لسه محتاج إرسال (هيقراها المُرسل لما نختار الطريقة)
create or replace function public.aman_crm_outbox_pending(p_limit int default 100)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare r jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object('id',o.id,'user_id',o.user_id,'kind',o.kind,
      'title',o.title,'body',o.body,'at',to_char(o.created_at at time zone 'Africa/Cairo','YYYY-MM-DD HH24:MI'),
      'devices',(select coalesce(jsonb_agg(jsonb_build_object('platform',d.platform,'app',d.app,'token',d.token)),'[]'::jsonb)
                 from public.aman_crm_devices d where d.user_id=o.user_id and d.enabled)) order by o.id),'[]'::jsonb) into r
  from (select * from public.aman_crm_notif_outbox where delivered_at is null order by id limit p_limit) o;
  return jsonb_build_object('rows', r);
end $f$;

-- ملخص تأخيرات اليوم للمدير ومدير المبيعات (يتنادى من مؤقت أو من الشاشة)
create or replace function public.aman_crm_late_digest()
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare dd date; ws text; n int; txt text;
begin
  dd := (now() at time zone 'Africa/Cairo')::date;
  ws := coalesce((select value from public.aman_crm_config where key='work_start'),'09:00');
  select count(*), coalesce(string_agg(x.name || ' (' || x.late || ' د)', ' · '), '')
    into n, txt
  from (
    select u.name, greatest(0, round(coalesce(extract(epoch from ((min(s.enter_at) at time zone 'Africa/Cairo')::time - ws::time))/60,0))) late
    from public.aman_crm_att_sessions s join public.aman_crm_users u on u.id=s.user_id
    where s.work_date = dd and u.status='approved'
    group by u.id, u.name
  ) x where x.late > 0;
  if n = 0 then return jsonb_build_object('sent',0); end if;
  perform public.aman_crm_notify_role('sales_manager','late','تأخيرات النهارده محتاجة قرار', txt);
  perform public.aman_crm_notify_role('admin','late','تأخيرات النهارده محتاجة قرار', txt);
  return jsonb_build_object('sent',n,'body',txt);
end $f$;

-- ربط مصدر: المهمة الجديدة → إشعار للمدير ومدير المبيعات
create or replace function public.aman_crm_mission_req(p_token text, p_title text, p_place text,
  p_start text, p_end text, p_note text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; d date; s_at timestamptz; e_at timestamptz; mid bigint;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager','sales','accountant']);
  if coalesce(btrim(p_title),'') = '' then raise exception 'اكتب سبب المهمة'; end if;
  if coalesce(btrim(p_start),'') = '' or coalesce(btrim(p_end),'') = '' then raise exception 'لازم وقت بداية ونهاية'; end if;
  s_at := (btrim(p_start))::timestamp at time zone 'Africa/Cairo';
  e_at := (btrim(p_end))::timestamp at time zone 'Africa/Cairo';
  if e_at <= s_at then raise exception 'وقت النهاية لازم يكون بعد البداية'; end if;
  if e_at > now() + interval '30 days' then raise exception 'المهمة بعيدة جداً'; end if;
  d := (s_at at time zone 'Africa/Cairo')::date;
  insert into public.aman_crm_missions(user_id,work_date,title,place,start_at,end_at,note)
  values (me.id, d, btrim(p_title), nullif(btrim(coalesce(p_place,'')),''), s_at, e_at, p_note)
  returning id into mid;
  perform public.aman_crm_notify_role('sales_manager','mission','مهمة بانتظار موافقة',
    me.name || ' · ' || btrim(p_title) || ' · ' || to_char(s_at at time zone 'Africa/Cairo','HH24:MI')
    || '–' || to_char(e_at at time zone 'Africa/Cairo','HH24:MI'), me.id);
  perform public.aman_crm_notify_role('admin','mission','مهمة بانتظار موافقة',
    me.name || ' · ' || btrim(p_title), me.id);
  return jsonb_build_object('ok',true,'msg','المهمة اتبعتت للمدير للموافقة','id',mid);
end $f$;

notify pgrst, 'reload schema';
