-- =====================================================================
-- ترحيل نظام أمان (CRM) إلى سكيما aman_live — مولّد من قاعدة الستيدج
-- مبني على السكيمتين الفعليتين من قاعدة البيانات، بدون أي داتا تجهيز.
--
-- طريقة التشغيل: نفّذ الملف كامل مرة واحدة على قاعدة البيانات الجديدة.
-- لو الهدف مشروع Supabase منفصل: غيّر aman_live إلى public في الملف كله
-- (استبدال واحد: aman_live. -> public.) وسيب الباقي زي ما هو.
--
-- عقد الأخطاء المهم للواجهة (اتغيّر النهاردة):
--   aman_crm_login ترجّع HTTP 200 مع {"error": "..."} في حالتين:
--     كلمة مرور/اسم مستخدم غلط، والحساب مقفول بعد 5 محاولات (15 دقيقة).
--     الواجهة لازم تفحص r.error قبل ما تقرأ r.token.
--   حالات الحساب (موقوف/منتظر/محذوف) بترفع خطأ حقيقي (4xx) برسالة عربية.
--   الجلسة بتنتهي بعد 30 يوم من آخر استخدام (aman_crm_auth).
--
-- حسابات: الملف بينشئ حساب مدير واحد فقط. باقي الحسابات تتعمل من داخل النظام.
--   كلمة مرور المدير تتولد في وقت الترحيل وتتحفظ في الخزنة — تتغيّر أول دخول.
-- =====================================================================

create schema if not exists aman_live;
create extension if not exists pgcrypto with schema extensions;

-- sequences
create sequence if not exists aman_live.aman_crm_appts_id_seq;
create sequence if not exists aman_live.aman_crm_attendance_id_seq;
create sequence if not exists aman_live.aman_crm_bot_leads_id_seq;
create sequence if not exists aman_live.aman_crm_clients_id_seq;
create sequence if not exists aman_live.aman_crm_deals_id_seq;
create sequence if not exists aman_live.aman_crm_geo_id_seq;
create sequence if not exists aman_live.aman_crm_leaves_id_seq;
create sequence if not exists aman_live.aman_crm_logs_id_seq;
create sequence if not exists aman_live.aman_crm_msgs_id_seq;
create sequence if not exists aman_live.aman_crm_notes_id_seq;
create sequence if not exists aman_live.aman_crm_notifs_id_seq;
create sequence if not exists aman_live.aman_crm_opps_id_seq;
create sequence if not exists aman_live.aman_crm_projects_id_seq;
create sequence if not exists aman_live.aman_crm_resell_id_seq;
create sequence if not exists aman_live.aman_crm_sections_id_seq;
create sequence if not exists aman_live.aman_crm_track_id_seq;
create sequence if not exists aman_live.aman_crm_units_id_seq;
create sequence if not exists aman_live.aman_crm_users_id_seq;

create table if not exists aman_live.aman_crm_appts (
  id bigint default nextval('aman_crm_appts_id_seq'::regclass) not null,
  created_at timestamp with time zone default now() not null,
  created_by bigint,
  sales_id bigint,
  client_id bigint,
  client_name text,
  phone text,
  project_id bigint,
  at timestamp with time zone not null,
  note text,
  status text default 'open'::text not null,
  done_at timestamp with time zone
);
create table if not exists aman_live.aman_crm_attendance (
  id bigint default nextval('aman_crm_attendance_id_seq'::regclass) not null,
  user_id bigint not null,
  work_date date not null,
  check_in timestamp with time zone,
  check_out timestamp with time zone,
  in_lat numeric,
  in_lon numeric,
  in_acc numeric,
  in_dist numeric,
  out_lat numeric,
  out_lon numeric,
  out_acc numeric,
  out_dist numeric,
  note text,
  created_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_bot_leads (
  id bigint default nextval('aman_crm_bot_leads_id_seq'::regclass) not null,
  sess text,
  name text,
  phone text,
  transcript text,
  interest text,
  created_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_bot_sess (
  sess text not null,
  pending boolean default false not null,
  name text,
  phone text,
  last_msg text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_clients (
  id bigint default nextval('aman_crm_clients_id_seq'::regclass) not null,
  name text not null,
  phone text,
  owner_id bigint,
  project_id bigint,
  status text default 'new'::text not null,
  created_at timestamp with time zone default now() not null,
  seriousness text,
  user_id bigint
);
create table if not exists aman_live.aman_crm_config (
  key text not null,
  value text not null
);
create table if not exists aman_live.aman_crm_deals (
  id bigint default nextval('aman_crm_deals_id_seq'::regclass) not null,
  project_id bigint,
  client_id bigint,
  unit text,
  price numeric default 0 not null,
  paid numeric default 0 not null,
  broker_id bigint,
  sales_id bigint,
  commission_percent numeric default 2.5 not null,
  status text default 'open'::text not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_geo (
  id bigint default nextval('aman_crm_geo_id_seq'::regclass) not null,
  label text default 'مقر الشركة'::text not null,
  lat numeric not null,
  lon numeric not null,
  radius_m integer default 150 not null,
  created_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_leaves (
  id bigint default nextval('aman_crm_leaves_id_seq'::regclass) not null,
  user_id bigint not null,
  from_date date not null,
  to_date date not null,
  kind text default 'annual'::text not null,
  reason text,
  status text default 'pending'::text not null,
  created_at timestamp with time zone default now() not null,
  decided_by bigint,
  decided_at timestamp with time zone
);
create table if not exists aman_live.aman_crm_login_fails (
  username text not null,
  fails integer default 0 not null,
  last_fail timestamp with time zone default now() not null,
  locked_until timestamp with time zone
);
create table if not exists aman_live.aman_crm_logs (
  id bigint default nextval('aman_crm_logs_id_seq'::regclass) not null,
  client_id bigint not null,
  body text not null,
  by_user bigint,
  created_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_msg_reads (
  msg_id bigint not null,
  user_id bigint not null,
  read_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_msgs (
  id bigint default nextval('aman_crm_msgs_id_seq'::regclass) not null,
  created_at timestamp with time zone default now() not null,
  from_user bigint not null,
  to_user bigint,
  grp text,
  body text not null
);
create table if not exists aman_live.aman_crm_notes (
  id bigint default nextval('aman_crm_notes_id_seq'::regclass) not null,
  to_user bigint not null,
  from_user bigint,
  client_id bigint,
  project_id bigint,
  body text,
  seen boolean default false not null,
  created_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_notif_reads (
  notif_id bigint not null,
  user_id bigint not null,
  read_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_notifs (
  id bigint default nextval('aman_crm_notifs_id_seq'::regclass) not null,
  created_at timestamp with time zone default now() not null,
  from_user bigint,
  target text default 'role'::text not null,
  target_user bigint,
  target_role text,
  title text not null,
  body text
);
create table if not exists aman_live.aman_crm_opps (
  id bigint default nextval('aman_crm_opps_id_seq'::regclass) not null,
  title text not null,
  kind text default 'residential'::text not null,
  project_id bigint,
  location text,
  area numeric,
  price numeric,
  yield_pct numeric,
  note text,
  img text,
  featured boolean default false not null,
  sort integer default 0 not null,
  active boolean default true not null,
  created_by bigint,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_projects (
  id bigint default nextval('aman_crm_projects_id_seq'::regclass) not null,
  name text not null,
  location text,
  price_from numeric,
  units integer,
  descr text,
  active boolean default true not null,
  created_by bigint,
  created_at timestamp with time zone default now() not null,
  installment_years integer,
  down_pct numeric,
  photo text,
  status text,
  video text,
  sales_id bigint,
  section_id bigint
);
create table if not exists aman_live.aman_crm_resell (
  id bigint default nextval('aman_crm_resell_id_seq'::regclass) not null,
  project_id bigint,
  unit_no text,
  kind text default 'commercial'::text not null,
  area numeric,
  price numeric,
  note text,
  img text,
  seller_name text,
  seller_phone text,
  seller_user_id bigint,
  status text default 'pending'::text not null,
  created_at timestamp with time zone default now() not null,
  approved_by bigint,
  approved_at timestamp with time zone
);
create table if not exists aman_live.aman_crm_sections (
  id bigint default nextval('aman_crm_sections_id_seq'::regclass) not null,
  key text not null,
  name text not null,
  sort integer default 100 not null,
  active boolean default true not null,
  created_at timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_sessions (
  token text not null,
  user_id bigint not null,
  created_at timestamp with time zone default now() not null,
  last_seen timestamp with time zone default now() not null
);
create table if not exists aman_live.aman_crm_track (
  id bigint default nextval('aman_crm_track_id_seq'::regclass) not null,
  user_id bigint not null,
  at timestamp with time zone default now() not null,
  lat numeric not null,
  lon numeric not null,
  acc numeric,
  dist numeric,
  kind text default 'ping'::text not null,
  ref_id bigint,
  note text
);
create table if not exists aman_live.aman_crm_units (
  id bigint default nextval('aman_crm_units_id_seq'::regclass) not null,
  project_id bigint not null,
  no text,
  kind text default 'primary'::text not null,
  type text,
  area numeric,
  price numeric,
  down numeric,
  status text default 'available'::text not null,
  img text,
  note text,
  client_id bigint,
  broker_id bigint,
  sales_id bigint,
  paid numeric default 0,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  pay_type text,
  price_m2 numeric,
  floor text,
  plot_no text,
  jawar_no text,
  years integer,
  inst_system text,
  garden_area numeric,
  garden_price_m2 numeric,
  down_pct numeric,
  total numeric,
  down_amount numeric,
  remaining numeric,
  inst_count integer,
  inst_amount numeric
);
create table if not exists aman_live.aman_crm_usage (
  user_id bigint not null,
  day date not null,
  seconds integer default 0 not null
);
create table if not exists aman_live.aman_crm_users (
  id bigint default nextval('aman_crm_users_id_seq'::regclass) not null,
  name text not null,
  username text,
  pass_hash text,
  role text not null,
  status text default 'pending'::text not null,
  phone text,
  created_at timestamp with time zone default now() not null,
  office text,
  is_registered boolean default true not null,
  added_by bigint
);

-- primary keys / unique / check
alter table aman_live.aman_crm_appts add constraint aman_crm_appts_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_attendance add constraint aman_crm_attendance_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_attendance add constraint aman_crm_attendance_user_id_work_date_key UNIQUE (user_id, work_date);
alter table aman_live.aman_crm_bot_leads add constraint aman_crm_bot_leads_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_bot_sess add constraint aman_crm_bot_sess_pkey PRIMARY KEY (sess);
alter table aman_live.aman_crm_clients add constraint aman_crm_clients_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_config add constraint aman_crm_config_pkey PRIMARY KEY (key);
alter table aman_live.aman_crm_deals add constraint aman_crm_deals_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_geo add constraint aman_crm_geo_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_leaves add constraint aman_crm_leaves_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_login_fails add constraint aman_crm_login_fails_pkey PRIMARY KEY (username);
alter table aman_live.aman_crm_logs add constraint aman_crm_logs_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_msg_reads add constraint aman_crm_msg_reads_pkey PRIMARY KEY (msg_id, user_id);
alter table aman_live.aman_crm_msgs add constraint aman_crm_msgs_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_notes add constraint aman_crm_notes_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_notif_reads add constraint aman_crm_notif_reads_pkey PRIMARY KEY (notif_id, user_id);
alter table aman_live.aman_crm_notifs add constraint aman_crm_notifs_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_opps add constraint aman_crm_opps_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_projects add constraint aman_crm_projects_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_resell add constraint aman_crm_resell_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_sections add constraint aman_crm_sections_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_sections add constraint aman_crm_sections_key_key UNIQUE (key);
alter table aman_live.aman_crm_sessions add constraint aman_crm_sessions_pkey PRIMARY KEY (token);
alter table aman_live.aman_crm_track add constraint aman_crm_track_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_units add constraint aman_crm_units_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_units add constraint aman_crm_units_kind_check CHECK ((kind = ANY (ARRAY['primary'::text, 'resell'::text])));
alter table aman_live.aman_crm_units add constraint aman_crm_units_status_check CHECK ((status = ANY (ARRAY['available'::text, 'reserved'::text, 'sold'::text, 'unavailable'::text])));
alter table aman_live.aman_crm_usage add constraint aman_crm_usage_pkey PRIMARY KEY (user_id, day);
alter table aman_live.aman_crm_users add constraint aman_crm_users_pkey PRIMARY KEY (id);
alter table aman_live.aman_crm_users add constraint aman_crm_users_username_key UNIQUE (username);
alter table aman_live.aman_crm_users add constraint aman_crm_users_role_check CHECK ((role = ANY (ARRAY['admin'::text, 'sales'::text, 'sales_manager'::text, 'broker'::text, 'client'::text, 'platform'::text])));
alter table aman_live.aman_crm_users add constraint aman_crm_users_status_check CHECK ((status = ANY (ARRAY['approved'::text, 'pending'::text, 'blocked'::text, 'deleted'::text])));

-- foreign keys (بعد كل المفاتيح الأساسية)
alter table aman_live.aman_crm_clients add constraint aman_crm_clients_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES aman_live.aman_crm_users(id);
alter table aman_live.aman_crm_clients add constraint aman_crm_clients_project_id_fkey FOREIGN KEY (project_id) REFERENCES aman_live.aman_crm_projects(id);
alter table aman_live.aman_crm_deals add constraint aman_crm_deals_broker_id_fkey FOREIGN KEY (broker_id) REFERENCES aman_live.aman_crm_users(id);
alter table aman_live.aman_crm_deals add constraint aman_crm_deals_client_id_fkey FOREIGN KEY (client_id) REFERENCES aman_live.aman_crm_clients(id);
alter table aman_live.aman_crm_deals add constraint aman_crm_deals_project_id_fkey FOREIGN KEY (project_id) REFERENCES aman_live.aman_crm_projects(id);
alter table aman_live.aman_crm_deals add constraint aman_crm_deals_sales_id_fkey FOREIGN KEY (sales_id) REFERENCES aman_live.aman_crm_users(id);
alter table aman_live.aman_crm_logs add constraint aman_crm_logs_client_id_fkey FOREIGN KEY (client_id) REFERENCES aman_live.aman_crm_clients(id) ON DELETE CASCADE;
alter table aman_live.aman_crm_projects add constraint aman_crm_projects_section_id_fkey FOREIGN KEY (section_id) REFERENCES aman_live.aman_crm_sections(id);
alter table aman_live.aman_crm_sessions add constraint aman_crm_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES aman_live.aman_crm_users(id) ON DELETE CASCADE;
alter table aman_live.aman_crm_units add constraint aman_crm_units_broker_id_fkey FOREIGN KEY (broker_id) REFERENCES aman_live.aman_crm_users(id);
alter table aman_live.aman_crm_units add constraint aman_crm_units_client_id_fkey FOREIGN KEY (client_id) REFERENCES aman_live.aman_crm_clients(id);
alter table aman_live.aman_crm_units add constraint aman_crm_units_project_id_fkey FOREIGN KEY (project_id) REFERENCES aman_live.aman_crm_projects(id) ON DELETE CASCADE;
alter table aman_live.aman_crm_units add constraint aman_crm_units_sales_id_fkey FOREIGN KEY (sales_id) REFERENCES aman_live.aman_crm_users(id);

-- indexes
CREATE INDEX aman_crm_msgs_from_idx ON aman_live.aman_crm_msgs USING btree (from_user, to_user, id DESC);
CREATE INDEX aman_crm_msgs_grp_idx ON aman_live.aman_crm_msgs USING btree (grp, id DESC);
CREATE INDEX aman_crm_track_user_at ON aman_live.aman_crm_track USING btree (user_id, at DESC);

-- row level security
alter table aman_live.aman_crm_appts enable row level security;
alter table aman_live.aman_crm_attendance enable row level security;
alter table aman_live.aman_crm_bot_leads enable row level security;
alter table aman_live.aman_crm_bot_sess enable row level security;
alter table aman_live.aman_crm_clients enable row level security;
alter table aman_live.aman_crm_config enable row level security;
alter table aman_live.aman_crm_deals enable row level security;
alter table aman_live.aman_crm_geo enable row level security;
alter table aman_live.aman_crm_leaves enable row level security;
alter table aman_live.aman_crm_login_fails enable row level security;
alter table aman_live.aman_crm_logs enable row level security;
alter table aman_live.aman_crm_msg_reads enable row level security;
alter table aman_live.aman_crm_msgs enable row level security;
alter table aman_live.aman_crm_notes enable row level security;
alter table aman_live.aman_crm_notif_reads enable row level security;
alter table aman_live.aman_crm_notifs enable row level security;
alter table aman_live.aman_crm_opps enable row level security;
alter table aman_live.aman_crm_projects enable row level security;
alter table aman_live.aman_crm_resell enable row level security;
alter table aman_live.aman_crm_sections enable row level security;
alter table aman_live.aman_crm_sessions enable row level security;
alter table aman_live.aman_crm_track enable row level security;
alter table aman_live.aman_crm_units enable row level security;
alter table aman_live.aman_crm_usage enable row level security;
alter table aman_live.aman_crm_users enable row level security;

-- triggers
CREATE TRIGGER aman_crm_proj_notify_trg AFTER UPDATE ON aman_live.aman_crm_projects FOR EACH ROW EXECUTE FUNCTION aman_crm_proj_notify();
CREATE TRIGGER aman_crm_unit_notify_trg AFTER UPDATE ON aman_live.aman_crm_units FOR EACH ROW EXECUTE FUNCTION aman_crm_unit_notify();

-- functions (74)
CREATE OR REPLACE FUNCTION aman_live.aman_crm_admin_stats(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  return jsonb_build_object(
   'sales', coalesce((select jsonb_agg(jsonb_build_object(
      'id',s.id,'name',s.name,
      'clients',(select count(*) from aman_live.aman_crm_clients c where c.owner_id=s.id),
      'contacts',(select count(*) from aman_live.aman_crm_logs l where l.by_user=s.id),
      'serious',(select count(*) from aman_live.aman_crm_clients c where c.owner_id=s.id and c.seriousness='serious'),
      'deals',(select count(*) from aman_live.aman_crm_deals d where d.sales_id=s.id),
      'sold',(select coalesce(sum(d.price),0) from aman_live.aman_crm_deals d where d.sales_id=s.id)) order by s.id)
     from aman_live.aman_crm_users s where s.role='sales'),'[]'::jsonb),
   'brokers', coalesce((select jsonb_agg(jsonb_build_object(
      'id',b.id,'name',b.name,'status',b.status,
      'deals',(select count(*) from aman_live.aman_crm_deals d where d.broker_id=b.id),
      'value',(select coalesce(sum(d.price),0) from aman_live.aman_crm_deals d where d.broker_id=b.id)) order by b.id)
     from aman_live.aman_crm_users b where b.role='broker'),'[]'::jsonb),
   'missing', coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'owner',o.name,
      'no_phone',(c.phone is null or length(trim(c.phone))<6),
      'no_project',(c.project_id is null),
      'no_contact',(not exists(select 1 from aman_live.aman_crm_logs l where l.client_id=c.id)),
      'no_level',(c.seriousness is null)) order by c.id)
     from aman_live.aman_crm_clients c left join aman_live.aman_crm_users o on o.id=c.owner_id),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_appt_save(p_token text, p_id bigint, p_client_id bigint, p_name text, p_phone text, p_project_id bigint, p_at timestamp with time zone, p_note text, p_sales_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; nid bigint; own aman_live.aman_crm_appts;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_at is null then raise exception 'حدد ميعاد الموعد'; end if;
  if p_at < now() - interval '1 day' then raise exception 'الميعاد ده فات'; end if;
  if p_id is null then
    insert into aman_live.aman_crm_appts(created_by,sales_id,client_id,client_name,phone,project_id,at,note,status)
    values (me.id, case when me.role='admin' then coalesce(p_sales_id, me.id) else me.id end,
            p_client_id, nullif(trim(coalesce(p_name,'')),''), nullif(trim(coalesce(p_phone,'')),''),
            p_project_id, p_at, nullif(trim(coalesce(p_note,'')),''), 'open')
    returning id into nid;
  else
    select * into own from aman_live.aman_crm_appts where id=p_id;
    if own.id is null then raise exception 'الموعد غير موجود'; end if;
    if me.role='sales' and own.sales_id<>me.id then raise exception 'الموعد ده مش بتاعك' using errcode='42501'; end if;
    update aman_live.aman_crm_appts set client_id=p_client_id,
      client_name=nullif(trim(coalesce(p_name,'')),''), phone=nullif(trim(coalesce(p_phone,'')),''),
      project_id=p_project_id, at=p_at, note=nullif(trim(coalesce(p_note,'')),''),
      sales_id=case when me.role='admin' then coalesce(p_sales_id, sales_id) else sales_id end
      where id=p_id returning id into nid;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_appt_set(p_token text, p_id bigint, p_status text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; a aman_live.aman_crm_appts;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_status not in ('open','done','cancel') then raise exception 'حالة غير معروفة'; end if;
  select * into a from aman_live.aman_crm_appts where id=p_id;
  if a.id is null then raise exception 'الموعد غير موجود'; end if;
  if me.role='sales' and a.sales_id<>me.id then raise exception 'الموعد ده مش بتاعك' using errcode='42501'; end if;
  update aman_live.aman_crm_appts set status=p_status, done_at=case when p_status='done' then now() else null end where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_appts(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; res jsonb;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
    select a.id, a.at, a.status, a.note, a.client_name, a.phone, a.client_id, a.project_id,
           a.sales_id, s.name as sales, p.name as project, a.created_at,
           (a.at < now() and a.status='open') as late
    from aman_live.aman_crm_appts a
    left join aman_live.aman_crm_users s on s.id=a.sales_id
    left join aman_live.aman_crm_projects p on p.id=a.project_id
    where (me.role='admin' or a.sales_id=me.id)
    order by case when a.status='open' then 0 else 1 end, a.at
  ) x;
  return res;
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_att_board(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare me aman_live.aman_crm_users; g aman_live.aman_crm_geo;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  select * into g from aman_live.aman_crm_geo order by id limit 1;
  return jsonb_build_object('office',g.label,'radius',g.radius_m,
    'rows',coalesce((select jsonb_agg(x order by x->>'name') from (
      select jsonb_build_object('user_id',u.id,'name',u.name,'role',u.role,
        'in',to_char(a.check_in at time zone 'Africa/Cairo','HH24:MI'),
        'out',to_char(a.check_out at time zone 'Africa/Cairo','HH24:MI'),
        'in_dist',a.in_dist,
        'hours',case when a.check_in is not null and a.check_out is not null then round(extract(epoch from (a.check_out-a.check_in))/3600.0,1) end,
        'last_at',to_char(t.at at time zone 'Africa/Cairo','MM-DD HH24:MI'),'last_lat',t.lat,'last_lon',t.lon,'last_dist',t.dist
      ) as x
      from aman_live.aman_crm_users u
      left join aman_live.aman_crm_attendance a on a.user_id=u.id and a.work_date=current_date
      left join lateral (select tr.* from aman_live.aman_crm_track tr where tr.user_id=u.id order by tr.at desc limit 1) t on true
      where u.status='approved' and u.role in ('admin','sales_manager','sales','accountant')
    ) s),'[]'::jsonb),
    'leaves',coalesce((select jsonb_agg(jsonb_build_object('id',l.id,'name',u.name,'from',to_char(l.from_date,'YYYY-MM-DD'),
        'to',to_char(l.to_date,'YYYY-MM-DD'),'kind',l.kind,'reason',l.reason,'status',l.status) order by l.id desc)
      from aman_live.aman_crm_leaves l join aman_live.aman_crm_users u on u.id=l.user_id where l.status='pending'),'[]'::jsonb),
    'report',coalesce((select jsonb_agg(jsonb_build_object('name',u.name,'days',c.days,'hours',c.hours,'late',c.late) order by u.name) from (
        select a.user_id, count(*) days, round(sum(case when a.check_in is not null and a.check_out is not null
          then extract(epoch from (a.check_out-a.check_in))/3600.0 else 0 end),1) hours,
          count(*) filter (where (a.check_in at time zone 'Africa/Cairo')::time > time '09:15') late
        from aman_live.aman_crm_attendance a where a.work_date>=current_date-30 group by a.user_id) c
      join aman_live.aman_crm_users u on u.id=c.user_id),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_att_me(p_token text, p_lat numeric DEFAULT NULL::numeric, p_lon numeric DEFAULT NULL::numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare me aman_live.aman_crm_users; g aman_live.aman_crm_geo; rec aman_live.aman_crm_attendance; d numeric;
begin
  me := aman_live.aman_crm_auth(p_token);
  select * into g from aman_live.aman_crm_geo order by id limit 1;
  if p_lat is not null and p_lon is not null then d := round(aman_live.aman_crm_dist(p_lat,p_lon,g.lat,g.lon)); end if;
  select * into rec from aman_live.aman_crm_attendance where user_id=me.id and work_date=current_date;
  return jsonb_build_object(
    'office',g.label,'radius',g.radius_m,'dist',d,'inside',case when d is null then null else d<=g.radius_m end,
    'today',case when rec.id is null then null else jsonb_build_object(
       'in',to_char(rec.check_in at time zone 'Africa/Cairo','HH24:MI'),
       'out',to_char(rec.check_out at time zone 'Africa/Cairo','HH24:MI'),
       'in_dist',rec.in_dist,'out_dist',rec.out_dist,
       'hours',case when rec.check_in is not null and rec.check_out is not null
         then round(extract(epoch from (rec.check_out-rec.check_in))/3600.0,1) end) end,
    'days',coalesce((select jsonb_agg(jsonb_build_object('d',to_char(a.work_date,'YYYY-MM-DD'),
        'in',to_char(a.check_in at time zone 'Africa/Cairo','HH24:MI'),
        'out',to_char(a.check_out at time zone 'Africa/Cairo','HH24:MI'),
        'hours',case when a.check_in is not null and a.check_out is not null
          then round(extract(epoch from (a.check_out-a.check_in))/3600.0,1) end) order by a.work_date desc)
      from aman_live.aman_crm_attendance a where a.user_id=me.id and a.work_date>=current_date-7),'[]'::jsonb),
    'leaves',coalesce((select jsonb_agg(jsonb_build_object('id',l.id,'from',to_char(l.from_date,'YYYY-MM-DD'),
        'to',to_char(l.to_date,'YYYY-MM-DD'),'kind',l.kind,'reason',l.reason,'status',l.status) order by l.id desc)
      from aman_live.aman_crm_leaves l where l.user_id=me.id),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_att_ping(p_token text, p_lat numeric, p_lon numeric, p_acc numeric DEFAULT NULL::numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare me aman_live.aman_crm_users; g aman_live.aman_crm_geo; d numeric; lastat timestamptz;
begin
  me := aman_live.aman_crm_auth(p_token);
  select * into g from aman_live.aman_crm_geo order by id limit 1;
  if p_lat is null or p_lon is null then raise exception 'مفيش إحداثيات'; end if;
  select max(at) into lastat from aman_live.aman_crm_track where user_id=me.id;
  if lastat is not null and now()-lastat < interval '90 seconds' then
    return jsonb_build_object('ok',true,'skipped',true);
  end if;
  d := round(aman_live.aman_crm_dist(p_lat,p_lon,g.lat,g.lon));
  insert into aman_live.aman_crm_track(user_id,lat,lon,acc,dist,kind) values (me.id,p_lat,p_lon,p_acc,d,'ping');
  return jsonb_build_object('ok',true,'dist',d);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_att_punch(p_token text, p_kind text, p_lat numeric, p_lon numeric, p_acc numeric DEFAULT NULL::numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare me aman_live.aman_crm_users; g aman_live.aman_crm_geo; d numeric; rec aman_live.aman_crm_attendance;
begin
  me := aman_live.aman_crm_auth(p_token);
  select * into g from aman_live.aman_crm_geo order by id limit 1;
  if p_kind not in ('in','out') then raise exception 'نوع التسجيل غير معروف'; end if;
  if p_lat is null or p_lon is null then raise exception 'لازم تسمح للمتصفح يعرف مكانك الأول'; end if;
  d := round(aman_live.aman_crm_dist(p_lat,p_lon,g.lat,g.lon));
  if d > g.radius_m then
    raise exception 'أنت برّه نطاق المكتب — المسافة % م والمسموح % م. سجّل وأنت جوّه المكتب.', d, g.radius_m;
  end if;
  select * into rec from aman_live.aman_crm_attendance where user_id=me.id and work_date=current_date;
  if p_kind='in' then
    if rec.check_in is not null then raise exception 'حضرتك مسجّل حضور النهارده الساعة %', to_char(rec.check_in at time zone 'Africa/Cairo','HH24:MI'); end if;
    insert into aman_live.aman_crm_attendance(user_id,work_date,check_in,in_lat,in_lon,in_acc,in_dist)
    values (me.id,current_date,now(),p_lat,p_lon,p_acc,d)
    on conflict (user_id,work_date) do update set check_in=now(), in_lat=excluded.in_lat, in_lon=excluded.in_lon, in_acc=excluded.in_acc, in_dist=excluded.in_dist;
    insert into aman_live.aman_crm_track(user_id,lat,lon,acc,dist,kind) values (me.id,p_lat,p_lon,p_acc,d,'check_in');
    return jsonb_build_object('ok',true,'msg','تم تسجيل الحضور — المسافة من المكتب '||d||' م');
  else
    if rec.check_in is null then raise exception 'مسجّلتش حضور النهارده'; end if;
    if rec.check_out is not null then raise exception 'حضرتك مسجّل انصراف النهارده الساعة %', to_char(rec.check_out at time zone 'Africa/Cairo','HH24:MI'); end if;
    update aman_live.aman_crm_attendance set check_out=now(), out_lat=p_lat, out_lon=p_lon, out_acc=p_acc, out_dist=d
     where user_id=me.id and work_date=current_date;
    insert into aman_live.aman_crm_track(user_id,lat,lon,acc,dist,kind) values (me.id,p_lat,p_lon,p_acc,d,'check_out');
    return jsonb_build_object('ok',true,'msg','تم تسجيل الانصراف — المسافة من المكتب '||d||' م');
  end if;
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_auth(p_token text, p_roles text[] DEFAULT NULL::text[])
 RETURNS aman_crm_users
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  if p_token is null or length(p_token)<10 then raise exception 'سجّل الدخول الأول' using errcode='28000'; end if;
  select us.* into u from aman_live.aman_crm_sessions s join aman_live.aman_crm_users us on us.id=s.user_id
   where s.token=p_token and us.status='approved'
     and coalesce(s.last_seen,s.created_at) > now() - interval '30 days';
  if u.id is null then raise exception 'الجلسة انتهت — سجّل الدخول تاني' using errcode='28000'; end if;
  if p_roles is not null and not (u.role = any(p_roles)) then
    raise exception 'مالكش صلاحية للعملية دي' using errcode='42501';
  end if;
  update aman_live.aman_crm_sessions set last_seen=now() where token=p_token;
  return u;
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_bot_ask(p_sess text, p_msg text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare
  s aman_live.aman_crm_bot_sess; msg text := coalesce(trim(p_msg),''); lmsg text;
  dig text; nm text; reply text; hit record; cnt int;
  price_words boolean; serious_words boolean; proj_words boolean;
begin
  if msg='' then return jsonb_build_object('reply','اكتب سؤالك الأول'); end if;
  lmsg := lower(msg);
  select * into s from aman_live.aman_crm_bot_sess where sess=p_sess;
  if s.sess is null then insert into aman_live.aman_crm_bot_sess(sess) values (p_sess) returning * into s; end if;

  -- ١) استلام بيانات التواصل لما البوت طالبها
  if s.pending then
    dig := (regexp_replace(msg,'[^0-9]','','g'));
    nm  := trim(regexp_replace(msg,'[0-9+]','','g'));
    if length(dig) >= 8 then
      update aman_live.aman_crm_bot_sess set pending=false, phone=dig,
        name=coalesce(nullif(nm,''),name), updated_at=now() where sess=p_sess;
      if coalesce(nullif(nm,''),s.name) is null then
        return jsonb_build_object('reply','تمام، سجلت الرقم. واسم حضرتك إيه؟','pending',true);
      end if;
      insert into aman_live.aman_crm_bot_leads(sess,name,phone,transcript,interest)
      values (p_sess, coalesce(nullif(nm,''),s.name), dig, coalesce(s.last_msg,'')||' | '||msg, s.last_msg);
      insert into aman_live.aman_crm_notifs(title,body,target,target_role)
      values ('عميل جديد من شات بوت أمان',
              'الاسم: '||coalesce(nullif(nm,''),s.name)||' · التليفون: '||dig||' · اهتمامه: '||coalesce(s.last_msg,'-')||' · ملاحظة: الأسعار مع فريق السيلز', 'role','sales_manager');
      insert into aman_live.aman_crm_notifs(title,body,target,target_role)
      values ('عميل جديد من شات بوت أمان',
              'الاسم: '||coalesce(nullif(nm,''),s.name)||' · التليفون: '||dig||' · اهتمامه: '||coalesce(s.last_msg,'-'), 'role','admin');
      return jsonb_build_object('reply','تم يا فندم — بياناتك راحت لفريق السيلز وهيتواصلوا معاك على '||dig||'. الأسعار وخطة السداد معاهم.','done',true);
    end if;
    if coalesce(nullif(nm,''),'')<>'' then
      update aman_live.aman_crm_bot_sess set name=nm, updated_at=now() where sess=p_sess;
      return jsonb_build_object('reply','تمام يا '+nm+'، ابعتلي رقم التليفون للتواصل وأنا أبعت بياناتك لفريق السيلز.','pending',true);
    end if;
    return jsonb_build_object('reply','محتاج اسم حضرتك ورقم تليفون للتواصل مع فريق السيلز.','pending',true);
  end if;

  update aman_live.aman_crm_bot_sess set last_msg=msg, updated_at=now() where sess=p_sess;

  price_words  := lmsg ~ '(سعر|اسعار|أسعار|بكام|كام|تمن|ثمن|مقدم|اقساط|أقساط|قسط|تقسيط|دفع|مليون|جنيه)';
  serious_words:= lmsg ~ '(مهتم|عايز|عاوز|اشتري|أشتري|حابب|جاد|معاينة|زيارة|ميعاد|معاد|حجز|احجز)';
  proj_words   := lmsg ~ '(فرص|فرصة|استثمار|عائد|مشاريع|مشروع|وحدات|وحدة|محل|محلات|مكتب|مكاتب|صيدلي)';

  -- ٢) سؤال عن الأسعار أو نية جدية → تحويل لفريق السيلز مع طلب البيانات
  if price_words or serious_words then
    select count(*) into cnt from aman_live.aman_crm_projects where active;
    update aman_live.aman_crm_bot_sess set pending=true, updated_at=now() where sess=p_sess;
    return jsonb_build_object('reply','الأسعار وخطة السداد بيتكلم فيها فريق السيلز مع حضرتك. ابعتلي اسمك ورقم تليفونك وأنا أحوّل المحادثة لفريق السيلز ومعاها بياناتك.','pending',true);
  end if;

  -- ٣) سؤال عن مشروع بالاسم → بيانات من التطبيق (من غير أسعار)
  select p.id, p.name, p.location, p.descr into hit
    from aman_live.aman_crm_projects p where p.active and (lmsg like '%'||lower(p.name)||'%' or lower(coalesce(p.location,''))<>'' and lmsg like '%'||lower(coalesce(p.location,''))||'%')
    order by p.id limit 1;
  if hit.id is not null then
    select string_agg(t, ' · ') into reply from (
      select x.type||': '||count(*)||' وحدة'||
             case when count(x.area)>0 then ' (مساحات '||min(x.area)::text||case when min(x.area)<>max(x.area) then '–'||max(x.area)::text else '' end||' م²)' else '' end||
             ' · متاح '||count(*) filter (where x.status='available') as t
      from aman_live.aman_crm_units x where x.project_id=hit.id group by x.type order by x.type) z;
    return jsonb_build_object('reply',
      hit.name||case when hit.location is not null then ' — '||hit.location else '' end||E'.\n'||coalesce(hit.descr,'')||E'\n'||coalesce(reply,'مفيش وحدات مسجلة')||E'\nالأسعار وخطة السداد مع فريق السيلز.');
  end if;

  -- ٤) فرص استثمارية (من غير أسعار)
  if lmsg ~ '(فرص|فرصة|استثمار|عائد)' then
    select string_agg('• '||title||' — '||case kind when 'commercial' then 'تجاري' when 'admin' then 'إداري' else 'سكني' end
             ||case when area is not null then ' · '||area::text||' م²' else '' end
             ||case when yield_pct is not null then ' · عائد '||yield_pct::text||'%' else '' end, E'\n')
      into reply from aman_live.aman_crm_opps where active;
    return jsonb_build_object('reply', coalesce(reply,'مفيش فرص معلنة دلوقتي')||E'\nالأسعار مع فريق السيلز.');
  end if;

  -- ٥) قائمة المشاريع
  select string_agg('• '||p.name||case when p.location is not null then ' — '||p.location else '' end
           ||' · متاح '||(select count(*) from aman_live.aman_crm_units x where x.project_id=p.id and x.status='available')||' وحدة', E'\n')
    into reply from aman_live.aman_crm_projects p where p.active;
  return jsonb_build_object('reply','المشروعات المتاحة عندنا:'||E'\n'||coalesce(reply,'')||E'\nاسألني عن أي مشروع أو عن الفرص الاستثمارية. الأسعار وخطة السداد مع فريق السيلز.');
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_broker_add(p_token text, p_name text, p_office text, p_phone text, p_username text, p_password text, p_registered boolean DEFAULT true)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; d aman_live.aman_crm_users; nid bigint;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if me.role='sales' and coalesce(p_registered,true) then
    raise exception 'السيلز بيسجل «بروكر غير مسجل» بس' using errcode='42501';
  end if;
  if coalesce(trim(p_name),'')='' then raise exception 'اكتب اسم البروكر'; end if;
  if coalesce(p_registered,true) then
    if coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' then raise exception 'املأ اسم المستخدم وكلمة المرور'; end if;
    if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  end if;
  select * into d from aman_live.aman_crm_users u where lower(trim(u.name))=lower(trim(p_name)) limit 1;
  if d.id is not null then
    raise exception 'الاسم «%» مسجل بالفعل في بيانات الشركة (%)', d.name, case d.role when 'broker' then 'بروكر' when 'sales' then 'سيلز' else 'مدير' end;
  end if;
  if coalesce(p_registered,true) then
    if exists(select 1 from aman_live.aman_crm_users where lower(username)=lower(trim(p_username))) then
      raise exception 'اسم المستخدم مستخدم قبل كده';
    end if;
    insert into aman_live.aman_crm_users(name,username,pass_hash,role,status,phone,office,is_registered,added_by)
    values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),'broker','approved',
            nullif(trim(coalesce(p_phone,'')),''), nullif(trim(coalesce(p_office,'')),''), true, me.id)
    returning id into nid;
  else
    insert into aman_live.aman_crm_users(name,username,pass_hash,role,status,phone,office,is_registered,added_by)
    values (trim(p_name),null,null,'broker','approved',
            nullif(trim(coalesce(p_phone,'')),''), nullif(trim(coalesce(p_office,'')),''), false, me.id)
    returning id into nid;
  end if;
  return jsonb_build_object('ok',true,'id',nid,'registered',coalesce(p_registered,true));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_broker_update(p_token text, p_id bigint, p_name text, p_office text, p_phone text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; d aman_live.aman_crm_users;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  if coalesce(trim(p_name),'')='' then raise exception 'اكتب اسم البروكر'; end if;
  select * into d from aman_live.aman_crm_users u where lower(trim(u.name))=lower(trim(p_name)) and u.id<>p_id limit 1;
  if d.id is not null then raise exception 'الاسم «%» مسجل بالفعل في بيانات الشركة', d.name; end if;
  update aman_live.aman_crm_users set name=trim(p_name),
    office=nullif(trim(coalesce(p_office,'')),''), phone=nullif(trim(coalesce(p_phone,'')),'')
   where id=p_id and role='broker';
  if not found then raise exception 'البروكر غير موجود'; end if;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_brokers(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; res jsonb;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
    select u.id, u.name, u.office, u.phone, u.username, u.status, u.created_at,
           u.is_registered, u.added_by,
           (select a.name from aman_live.aman_crm_users a where a.id=u.added_by) as added_by_name,
           (select count(*) from aman_live.aman_crm_deals d where d.broker_id=u.id) as deals,
           (select coalesce(sum(d.price),0) from aman_live.aman_crm_deals d where d.broker_id=u.id) as total
    from aman_live.aman_crm_users u where u.role='broker'
    order by u.is_registered desc, u.name
  ) x;
  return res;
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_chat_targets(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users;
begin
  me := aman_live.aman_crm_auth(p_token);
  if me.role='sales_manager' then
    return jsonb_build_object(
      'sales', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                         from aman_live.aman_crm_users u where u.role='sales' and u.status='approved'),'[]'::jsonb),
      'admins', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                          from aman_live.aman_crm_users u where u.role='admin' and u.status='approved'),'[]'::jsonb),
      'brokers','[]'::jsonb);
  end if;
  if me.role='client' then
    return jsonb_build_object(
      'sales','[]'::jsonb,
      'admins', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.id)
                          from aman_live.aman_crm_users u where u.role='admin' and u.status='approved'),'[]'::jsonb),
      'brokers','[]'::jsonb);
  end if;
  if me.role='broker' then
    return jsonb_build_object(
      'sales', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                         from aman_live.aman_crm_users u where u.role='sales' and u.status='approved'),'[]'::jsonb),
      'admins','[]'::jsonb,'brokers','[]'::jsonb);
  end if;
  return jsonb_build_object(
    'sales', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                       from aman_live.aman_crm_users u where u.role='sales' and u.status='approved'),'[]'::jsonb),
    'admins', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) order by u.name)
                        from aman_live.aman_crm_users u where u.role='admin' and u.status='approved'),'[]'::jsonb),
    'brokers', coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.name,'office',u.office) order by u.name)
                         from aman_live.aman_crm_users u where u.role='broker' and u.status='approved' and u.is_registered),'[]'::jsonb)
  );
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_client_accounts(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin']);
  return jsonb_build_object(
    'accounts', coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'username',x.username,'phone',x.phone,'status',x.status) order by x.id)
       from aman_live.aman_crm_users x where x.role='client' and coalesce(x.status,'')<>'deleted'),'[]'::jsonb),
    'links', coalesce((select jsonb_agg(jsonb_build_object('client_id',c.id,'name',c.name,'phone',c.phone,'user_id',c.user_id,'user',(select x.name from aman_live.aman_crm_users x where x.id=c.user_id)) order by c.id)
       from aman_live.aman_crm_clients c),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_client_add(p_token text, p_name text, p_phone text, p_project_id bigint DEFAULT NULL::bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; nid bigint;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if coalesce(trim(p_name),'')='' then raise exception 'اسم العميل مطلوب'; end if;
  insert into aman_live.aman_crm_clients(name,phone,owner_id,project_id)
  values (trim(p_name),p_phone,u.id,p_project_id) returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_client_link(p_token text, p_client_id bigint, p_user_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; t aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin']);
  if not exists(select 1 from aman_live.aman_crm_clients where id=p_client_id) then raise exception 'العميل غير موجود'; end if;
  if p_user_id is not null then
    select * into t from aman_live.aman_crm_users where id=p_user_id;
    if t.id is null or t.role<>'client' then raise exception 'الحساب ده مش حساب عميل'; end if;
    if t.status<>'approved' then raise exception 'حساب العميل لسه مش متفعل — وافق عليه الأول'; end if;
  end if;
  update aman_live.aman_crm_clients set user_id=p_user_id where id=p_client_id;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_client_log_add(p_token text, p_client_id bigint, p_body text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token);
  if coalesce(trim(p_body),'')='' then raise exception 'اكتب نص الملاحظة'; end if;
  if not exists(select 1 from aman_live.aman_crm_clients c where c.id=p_client_id
      and (u.role='admin' or c.owner_id=u.id or p_client_id in (select d.client_id from aman_live.aman_crm_deals d where d.broker_id=u.id))) then
    raise exception 'العميل ده مش عندك' using errcode='42501';
  end if;
  insert into aman_live.aman_crm_logs(client_id,body,by_user) values (p_client_id,trim(p_body),u.id);
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_client_me(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['client']);
  return jsonb_build_object(
    'me', to_jsonb(u)-'pass_hash',
    'records', coalesce((select jsonb_agg(rec order by rec->>'client_id') from (
      select jsonb_build_object(
        'client_id', c.id, 'name', c.name, 'phone', c.phone, 'client_status', c.status, 'seriousness', c.seriousness,
        'project', pr.name, 'project_id', c.project_id, 'project_location', pr.location,
        'units', coalesce((select jsonb_agg(jsonb_build_object(
            'unit_id', x.id, 'no', x.no, 'type', x.type, 'kind', x.kind, 'area', x.area, 'floor', x.floor,
            'status', x.status, 'pay_type', x.pay_type,
            'total', coalesce(x.total, x.price),
            'down_amount', x.down_amount,
            'remaining', coalesce(x.remaining, case when coalesce(x.total,x.price) is not null then coalesce(x.total,x.price)-coalesce(x.down_amount,0) end),
            'down_pct', x.down_pct,
            'inst_count', x.inst_count, 'inst_amount', x.inst_amount, 'inst_system', x.inst_system,
            'years', coalesce(x.years, pr.installment_years),
            'paid', coalesce(x.paid, dl.paid, 0),
            'contract_date', to_char(dl.created_at,'YYYY-MM-DD')
          ) order by x.id)
          from aman_live.aman_crm_units x
          left join lateral (select dd.created_at, dd.paid from aman_live.aman_crm_deals dd
             where dd.client_id=c.id and dd.unit=x.no and dd.project_id=x.project_id order by dd.id desc limit 1) dl on true
          where x.client_id=c.id),'[]'::jsonb)
      ) as rec
      from aman_live.aman_crm_clients c
      left join aman_live.aman_crm_projects pr on pr.id=c.project_id
      where c.user_id=u.id) z),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_client_projects(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['client']);
  return jsonb_build_object(
    'projects', coalesce((select jsonb_agg(jsonb_build_object(
        'id',p.id,'name',p.name,'location',p.location,'price_from',p.price_from,'units',p.units,'descr',p.descr,
        'photo',p.photo,'video',p.video,'status',p.status,'installment_years',p.installment_years,'down_pct',p.down_pct,
        'section_name',(select ss.name from aman_live.aman_crm_sections ss where ss.id=p.section_id),
        'available',(select count(*) from aman_live.aman_crm_units x where x.project_id=p.id and x.status='available'),
        'unit_list', coalesce((select jsonb_agg(jsonb_build_object('no',x.no,'type',x.type,'area',x.area,'floor',x.floor,
            'price',coalesce(x.total,x.price),'inst_count',x.inst_count,'inst_amount',x.inst_amount,'pay_type',x.pay_type) order by x.no::text)
          from aman_live.aman_crm_units x where x.project_id=p.id and x.status='available'),'[]'::jsonb)
      ) order by p.id desc) from aman_live.aman_crm_projects p where p.active),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_client_register(p_name text, p_username text, p_password text, p_phone text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
begin
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' or coalesce(trim(p_phone),'')='' then
    raise exception 'املأ كل الحقول';
  end if;
  if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  if length(regexp_replace(coalesce(p_phone,''),'\D','','g'))<10 then raise exception 'رقم الهاتف لازم ١٠ أرقام على الأقل'; end if;
  if exists(select 1 from aman_live.aman_crm_users where lower(username)=lower(trim(p_username))) then
    raise exception 'اسم المستخدم مستخدم قبل كده';
  end if;
  insert into aman_live.aman_crm_users(name,username,pass_hash,role,status,phone)
  values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),'client','pending',trim(p_phone));
  return jsonb_build_object('ok',true,'msg','تم التسجيل. حسابك بانتظار موافقة الشركة، وبعد الموافقة هتشوف بيانات وحدتك والأقساط.');
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_client_set_seriousness(p_token text, p_id bigint, p_level text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_level is not null and p_level not in ('serious','warm','cold') then raise exception 'تقييم غير معروف'; end if;
  update aman_live.aman_crm_clients set seriousness=p_level where id=p_id and (u.role='admin' or owner_id=u.id);
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_config_set(p_token text, p_key text, p_value text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['platform']);
  insert into aman_live.aman_crm_config(key,value) values (p_key,p_value) on conflict (key) do update set value=excluded.value;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_daily_report(p_token text, p_day date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; d0 timestamptz; d1 timestamptz;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  d0 := coalesce(p_day, (now() at time zone 'Africa/Cairo')::date)::timestamp at time zone 'Africa/Cairo';
  d1 := d0 + interval '1 day';
  return jsonb_build_object(
    'day', to_char(d0 at time zone 'Africa/Cairo','YYYY-MM-DD'),
    'new_clients', (select count(*) from aman_live.aman_crm_clients where created_at>=d0 and created_at<d1),
    'contacts', (select count(*) from aman_live.aman_crm_logs where created_at>=d0 and created_at<d1),
    'notes_sent', (select count(*) from aman_live.aman_crm_notes where created_at>=d0 and created_at<d1),
    'new_deals', (select count(*) from aman_live.aman_crm_deals where created_at>=d0 and created_at<d1),
    'deals_value', (select coalesce(sum(price),0) from aman_live.aman_crm_deals where created_at>=d0 and created_at<d1),
    'collected', (select coalesce(sum(paid),0) from aman_live.aman_crm_deals where updated_at>=d0 and updated_at<d1),
    'new_users', (select count(*) from aman_live.aman_crm_users where created_at>=d0 and created_at<d1),
    'pending_users', (select count(*) from aman_live.aman_crm_users where status='pending'),
    'per_sales', coalesce((select jsonb_agg(jsonb_build_object(
        'name',s.name,
        'contacts',(select count(*) from aman_live.aman_crm_logs l where l.by_user=s.id and l.created_at>=d0 and l.created_at<d1),
        'new_clients',(select count(*) from aman_live.aman_crm_clients c where c.owner_id=s.id and c.created_at>=d0 and c.created_at<d1),
        'deals',(select count(*) from aman_live.aman_crm_deals dd where dd.sales_id=s.id and dd.created_at>=d0 and dd.created_at<d1)) order by s.id)
      from aman_live.aman_crm_users s where s.role='sales'),'[]'::jsonb),
    'open_gaps', (select count(*) from aman_live.aman_crm_clients c
       where c.phone is null or c.project_id is null or c.seriousness is null
          or not exists(select 1 from aman_live.aman_crm_logs l where l.client_id=c.id))
  );
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_data(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; j jsonb;
begin
  u := aman_live.aman_crm_auth(p_token);
  if u.role='client' then
    return jsonb_build_object(
      'me', to_jsonb(u)-'pass_hash',
      'config', coalesce((select jsonb_object_agg(key,value) from aman_live.aman_crm_config),'{}'::jsonb),
      'sections', coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'key',s.key,'name',s.name) order by s.sort,s.id) from aman_live.aman_crm_sections s where s.active),'[]'::jsonb),
      'projects', coalesce((select jsonb_agg(jsonb_build_object(
          'id',p.id,'name',p.name,'location',p.location,'price_from',case when u.role='broker' then null else p.price_from end,'units',p.units,'descr',p.descr,
          'installment_years',p.installment_years,'down_pct',case when u.role='broker' then null else p.down_pct end,'photo',p.photo,'video',p.video,'status',p.status,
          'section',(select ss.key from aman_live.aman_crm_sections ss where ss.id=p.section_id),'section_name',(select ss.name from aman_live.aman_crm_sections ss where ss.id=p.section_id),
          'available',(select count(*) from aman_live.aman_crm_units x where x.project_id=p.id and x.status='available')) order by p.id desc)
        from aman_live.aman_crm_projects p where p.active),'[]'::jsonb),
      'users','[]'::jsonb,'clients','[]'::jsonb,'deals','[]'::jsonb,'notes','[]'::jsonb);
  end if;
  select jsonb_build_object(
    'me', to_jsonb(u)-'pass_hash',
    'config', coalesce((select jsonb_object_agg(key,value) from aman_live.aman_crm_config),'{}'::jsonb),
    'sections', coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'key',s.key,'name',s.name) order by s.sort,s.id) from aman_live.aman_crm_sections s where s.active),'[]'::jsonb),
    'projects', coalesce((select jsonb_agg(jsonb_build_object(
        'id',p.id,'name',p.name,'location',p.location,'price_from',case when u.role='broker' then null else p.price_from end,'units',p.units,'descr',p.descr,'installment_years',p.installment_years,'down_pct',case when u.role='broker' then null else p.down_pct end,'photo',p.photo,'video',p.video,'status',p.status,'sales_id',p.sales_id,'sales',(select su.name from aman_live.aman_crm_users su where su.id=p.sales_id),'section_id',p.section_id,'section',(select ss.key from aman_live.aman_crm_sections ss where ss.id=p.section_id),'section_name',(select ss.name from aman_live.aman_crm_sections ss where ss.id=p.section_id),
        'deals_count',(select count(*) from aman_live.aman_crm_deals d where d.project_id=p.id)) order by p.id desc)
      from aman_live.aman_crm_projects p where p.active),'[]'::jsonb),
    'users', case when u.role in ('admin','sales_manager') then coalesce((select jsonb_agg(to_jsonb(x)-'pass_hash' order by x.id) from aman_live.aman_crm_users x),'[]'::jsonb) else '[]'::jsonb end,
    'clients', coalesce((select jsonb_agg(jsonb_build_object(
        'id',c.id,'name',c.name,'phone',c.phone,'owner',o.name,'owner_id',c.owner_id,'status',c.status,
        'project',p.name,'project_id',c.project_id,
        'logs',coalesce((select jsonb_agg(jsonb_build_object('body',l.body,'at',to_char(l.created_at,'YYYY-MM-DD HH24:MI')) order by l.id desc)
                         from aman_live.aman_crm_logs l where l.client_id=c.id),'[]'::jsonb)) order by c.id desc)
      from aman_live.aman_crm_clients c
      left join aman_live.aman_crm_users o on o.id=c.owner_id
      left join aman_live.aman_crm_projects p on p.id=c.project_id
      where case u.role when 'admin' then true when 'sales_manager' then true when 'sales' then c.owner_id=u.id
        else c.id in (select d.client_id from aman_live.aman_crm_deals d where d.broker_id=u.id and d.client_id is not null) end),'[]'::jsonb),
    'deals', coalesce((select jsonb_agg(jsonb_build_object(
        'id',d.id,'unit',d.unit,'price',d.price,'paid',d.paid,'status',d.status,
        'commission_percent',d.commission_percent,'commission',round(d.price*d.commission_percent/100,2),
        'project',pr.name,'project_id',d.project_id,'client',cl.name,'client_id',d.client_id,
        'broker',b.name,'broker_id',d.broker_id,'sales',s.name,'sales_id',d.sales_id,
        'at',to_char(d.created_at,'YYYY-MM-DD')) order by d.id desc)
      from aman_live.aman_crm_deals d
      left join aman_live.aman_crm_projects pr on pr.id=d.project_id
      left join aman_live.aman_crm_clients cl on cl.id=d.client_id
      left join aman_live.aman_crm_users b on b.id=d.broker_id
      left join aman_live.aman_crm_users s on s.id=d.sales_id
      where case u.role when 'admin' then true when 'sales_manager' then true when 'sales' then d.sales_id=u.id else false end),'[]'::jsonb),
    'notes', coalesce((select jsonb_agg(jsonb_build_object(
        'id',n.id,'body',n.body,'seen',n.seen,'at',to_char(n.created_at,'YYYY-MM-DD HH24:MI'),
        'client',cl.name,'project',pr.name,'from',f.name) order by n.id desc)
      from aman_live.aman_crm_notes n
      left join aman_live.aman_crm_clients cl on cl.id=n.client_id
      left join aman_live.aman_crm_projects pr on pr.id=n.project_id
      left join aman_live.aman_crm_users f on f.id=n.from_user
      where case when u.role='admin' then true else n.to_user=u.id end),'[]'::jsonb)
  ) into j;
  return j;
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_deal_save(p_token text, p_id bigint, p_project_id bigint, p_client_id bigint, p_unit text, p_price numeric, p_paid numeric, p_broker_id bigint, p_status text DEFAULT 'open'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; nid bigint; pct numeric;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  select coalesce(value,'2.5')::numeric into pct from aman_live.aman_crm_config where key='commission_percent';
  pct := coalesce(pct,2.5);
  if coalesce(p_price,0)<=0 then raise exception 'السعر لازم يكون أكبر من صفر'; end if;
  if coalesce(p_paid,0)<0 then raise exception 'المدفوع مش سالب'; end if;
  if coalesce(p_paid,0)>coalesce(p_price,0) then raise exception 'المدفوع أكبر من السعر'; end if;
  if p_id is null then
    insert into aman_live.aman_crm_deals(project_id,client_id,unit,price,paid,broker_id,sales_id,commission_percent,status)
    values (p_project_id,p_client_id,p_unit,p_price,coalesce(p_paid,0),p_broker_id,u.id,pct,coalesce(p_status,'open'))
    returning id into nid;
  else
    update aman_live.aman_crm_deals set project_id=p_project_id,client_id=p_client_id,unit=p_unit,price=p_price,
      paid=coalesce(p_paid,0),broker_id=p_broker_id,status=coalesce(p_status,'open'),updated_at=now()
      where id=p_id and (u.role='admin' or sales_id=u.id) returning id into nid;
    if nid is null then raise exception 'الصفقة مش عندك' using errcode='42501'; end if;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_dist(p_lat numeric, p_lon numeric, p_lat2 numeric, p_lon2 numeric)
 RETURNS numeric
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select 6371000*2*asin(sqrt(power(sin(radians(p_lat2-p_lat)/2),2)
    +cos(radians(p_lat))*cos(radians(p_lat2))*power(sin(radians(p_lon2-p_lon)/2),2)));
$function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_heartbeat(p_token text, p_seconds integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; s int;
begin
  me := aman_live.aman_crm_auth(p_token);
  s := greatest(0, least(coalesce(p_seconds,30), 120));
  insert into aman_live.aman_crm_usage(user_id,day,seconds) values (me.id, current_date, s)
    on conflict (user_id,day) do update set seconds = aman_live.aman_crm_usage.seconds + excluded.seconds;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_installment_scan(p_token text, p_days integer DEFAULT 7)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare u aman_live.aman_crm_users; r record; step int; k int; d date; n int := 0;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  if coalesce(p_days,7) < 0 then raise exception 'عدد الأيام غلط'; end if;
  for r in
    select x.id, x.no, x.inst_count, x.inst_amount, x.inst_system, c.user_id, pr.name as project,
           (select dd.created_at::date from aman_live.aman_crm_deals dd
             where dd.client_id=x.client_id and dd.unit=x.no and dd.project_id=x.project_id
             order by dd.id desc limit 1) as contract
      from aman_live.aman_crm_units x
      join aman_live.aman_crm_clients c on c.id=x.client_id
      left join aman_live.aman_crm_projects pr on pr.id=x.project_id
     where c.user_id is not null and x.inst_count is not null and x.inst_count>0 and x.inst_amount is not null
  loop
    if r.contract is null then continue; end if;
    step := case when r.inst_system='semi' then 6 else 3 end;
    for k in 1..r.inst_count loop
      d := (r.contract + (((k*step)::text)||' months')::interval)::date;
      if d >= current_date then
        if (d - current_date) <= coalesce(p_days,7) then
          if not exists (select 1 from aman_live.aman_crm_notifs nn
                          where nn.target_user=r.user_id and nn.created_at::date=current_date
                            and nn.title='تذكير بقسط قريب' and nn.body like '%وحدة '||coalesce(r.no,'')||' %') then
            insert into aman_live.aman_crm_notifs(title,body,target,target_user,from_user)
            values ('تذكير بقسط قريب',
                    'قسط وحدة '||coalesce(r.no,'')||' في '||coalesce(r.project,'')||' مستحق '||to_char(d,'YYYY-MM-DD')||
                    ' بمبلغ '||to_char(r.inst_amount,'FM999999990.00')||' ج.م', 'user', r.user_id, null);
            n := n+1;
          end if;
        end if;
        exit;
      end if;
    end loop;
  end loop;
  return jsonb_build_object('ok',true,'sent',n,'days',coalesce(p_days,7));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_leave_req(p_token text, p_from date, p_to date, p_kind text, p_reason text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare me aman_live.aman_crm_users; nid bigint;
begin
  me := aman_live.aman_crm_auth(p_token);
  if p_from is null or p_to is null or p_to<p_from then raise exception 'حدد تاريخ الإجازة صح'; end if;
  insert into aman_live.aman_crm_leaves(user_id,from_date,to_date,kind,reason,status)
  values (me.id,p_from,p_to,coalesce(nullif(p_kind,''),'annual'),p_reason,'pending') returning id into nid;
  insert into aman_live.aman_crm_notifs(title,body,target,target_role)
  values ('طلب إجازة جديد','الاسم: '||me.name||' · من '||to_char(p_from,'YYYY-MM-DD')||' إلى '||to_char(p_to,'YYYY-MM-DD')
    ||coalesce(' · السبب: '||p_reason,'')||' · طلب #'||nid,'role','admin');
  insert into aman_live.aman_crm_notifs(title,body,target,target_role)
  values ('طلب إجازة جديد','الاسم: '||me.name||' · من '||to_char(p_from,'YYYY-MM-DD')||' إلى '||to_char(p_to,'YYYY-MM-DD')||' · طلب #'||nid,'role','sales_manager');
  return jsonb_build_object('ok',true,'id',nid,'msg','تم إرسال طلب الإجازة للموافقة');
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_leave_set(p_token text, p_id bigint, p_status text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare me aman_live.aman_crm_users; l aman_live.aman_crm_leaves;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  if p_status not in ('approved','rejected') then raise exception 'حالة غير معروفة'; end if;
  select * into l from aman_live.aman_crm_leaves where id=p_id;
  if l.id is null then raise exception 'الطلب غير موجود'; end if;
  update aman_live.aman_crm_leaves set status=p_status, decided_by=me.id, decided_at=now() where id=p_id;
  insert into aman_live.aman_crm_notifs(title,body,target,target_user)
  values (case when p_status='approved' then 'اتوافق على طلب الإجازة' else 'طلب الإجازة اترفض' end,
          case when p_status='approved' then 'الإجازة من '||to_char(l.from_date,'YYYY-MM-DD')||' إلى '||to_char(l.to_date,'YYYY-MM-DD')||' اتوافق عليها.'
               else 'الإجازة من '||to_char(l.from_date,'YYYY-MM-DD')||' إلى '||to_char(l.to_date,'YYYY-MM-DD')||' اترفضت — كلّم الإدارة.' end,
          'user', l.user_id);
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_login(p_username text, p_password text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; t text; k text; f aman_live.aman_crm_login_fails; mins int; nf int;
begin
  k := lower(trim(coalesce(p_username,'')));
  select * into f from aman_live.aman_crm_login_fails where username=k;
  if f.username is not null and f.locked_until is not null and f.locked_until > now() then
    mins := greatest(1, ceil(extract(epoch from (f.locked_until - now()))/60)::int);
    return jsonb_build_object('error','محاولات دخول غلط كتير — استنى '||mins||' دقيقة وجرب تاني','locked',true);
  end if;
  select * into u from aman_live.aman_crm_users where lower(username)=k;
  if u.id is null or u.pass_hash is null or u.pass_hash <> extensions.crypt(p_password, u.pass_hash) then
    insert into aman_live.aman_crm_login_fails(username,fails,last_fail,locked_until)
    values (k,1,now(),null)
    on conflict (username) do update set
      fails = case when aman_live.aman_crm_login_fails.last_fail < now() - interval '15 minutes' then 1
                   else aman_live.aman_crm_login_fails.fails + 1 end,
      last_fail = now()
    returning fails into nf;
    if nf >= 5 then
      update aman_live.aman_crm_login_fails set locked_until = now() + interval '15 minutes' where username=k;
      return jsonb_build_object('error','محاولات دخول غلط كتير — الحساب مقفول ١٥ دقيقة','locked',true);
    end if;
    return jsonb_build_object('error','اسم المستخدم أو كلمة المرور غلط','fails',nf,'left',5-nf);
  end if;
  if u.role='platform' then raise exception 'الحساب ده مش بتاع تطبيق الشركة' using errcode='42501'; end if;
  if u.status='pending' then raise exception 'حسابك بانتظار موافقة المدير' using errcode='28000'; end if;
  if u.status='blocked' then raise exception 'الحساب موقوف — كلّم المدير' using errcode='28000'; end if;
  if u.status not in ('approved','pending','blocked') then
    raise exception 'الحساب محذوف — كلّم المدير' using errcode='28000';
  end if;
  delete from aman_live.aman_crm_login_fails where username=k;
  t := encode(extensions.gen_random_bytes(24),'hex');
  insert into aman_live.aman_crm_sessions(token,user_id) values (t,u.id);
  return jsonb_build_object('token',t,'user',to_jsonb(u)-'pass_hash');
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_logout(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
begin
  delete from aman_live.aman_crm_sessions where token=p_token;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_msg_send(p_token text, p_body text, p_to_user bigint, p_grp text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; t aman_live.aman_crm_users; nid bigint;
begin
  me := aman_live.aman_crm_auth(p_token);
  if coalesce(trim(p_body),'')='' then raise exception 'اكتب الرسالة الأول'; end if;
  if p_grp is not null then
    if p_grp<>'work' then raise exception 'جروب غير معروف'; end if;
    if me.role not in ('admin','sales','sales_manager') then raise exception 'جروب العمل للمدير والسيلز بس' using errcode='42501'; end if;
    insert into aman_live.aman_crm_msgs(from_user,grp,body) values (me.id,'work',trim(p_body)) returning id into nid;
  elsif p_to_user is not null then
    select * into t from aman_live.aman_crm_users where id=p_to_user and status='approved';
    if t.id is null then raise exception 'المستخدم غير موجود'; end if;
    if t.role='broker' and not coalesce(t.is_registered,true) then raise exception 'البروكر ده مش مسجل في التطبيق'; end if;
    if t.id=me.id then raise exception 'مش ممكن تبعت لنفسك'; end if;
    if me.role='broker' and t.role<>'sales' then raise exception 'البروكر بيكلم السيلز بس' using errcode='42501'; end if;
    if me.role='client' and t.role<>'admin' then raise exception 'العميل بيكلم إدارة الشركة بس' using errcode='42501'; end if;
    if me.role='sales_manager' and t.role not in ('sales','admin') then raise exception 'مدير المبيعات بيكلم السيلز والمدير بس' using errcode='42501'; end if;
    if me.role='sales' and t.role not in ('broker','admin') then raise exception 'السيلز بيكلم البروكرات أو المدير بس' using errcode='42501'; end if;
    insert into aman_live.aman_crm_msgs(from_user,to_user,body) values (me.id,t.id,trim(p_body)) returning id into nid;
  else
    raise exception 'حدد جروب أو مستلم';
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_msgs(p_token text, p_grp text, p_with bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; res jsonb;
begin
  me := aman_live.aman_crm_auth(p_token);
  if p_grp='work' then
    if me.role not in ('admin','sales','sales_manager') then raise exception 'جروب العمل للمدير والسيلز بس' using errcode='42501'; end if;
    insert into aman_live.aman_crm_msg_reads(msg_id,user_id)
      select m.id, me.id from aman_live.aman_crm_msgs m where m.grp='work' and m.from_user<>me.id
      on conflict do nothing;
    select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
      select m.id, m.body, m.created_at, m.from_user, u.name as from_name, u.role as from_role,
             (select count(*) from aman_live.aman_crm_msg_reads r where r.msg_id=m.id) as readers,
             (m.from_user=me.id) as mine
      from aman_live.aman_crm_msgs m join aman_live.aman_crm_users u on u.id=m.from_user
      where m.grp='work' order by m.id desc limit 200
    ) x;
  elsif p_with is not null then
    insert into aman_live.aman_crm_msg_reads(msg_id,user_id)
      select m.id, me.id from aman_live.aman_crm_msgs m
      where m.to_user=me.id and m.from_user=p_with
      on conflict do nothing;
    select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
      select m.id, m.body, m.created_at, m.from_user, u.name as from_name, u.role as from_role,
             (select count(*) from aman_live.aman_crm_msg_reads r where r.msg_id=m.id and r.user_id=m.to_user) as readers,
             (m.from_user=me.id) as mine
      from aman_live.aman_crm_msgs m join aman_live.aman_crm_users u on u.id=m.from_user
      where (m.from_user=me.id and m.to_user=p_with) or (m.from_user=p_with and m.to_user=me.id)
      order by m.id desc limit 200
    ) x;
  else
    raise exception 'حدد جروب أو محادثة';
  end if;
  return res;
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_name_check(p_token text, p_name text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; d aman_live.aman_crm_users;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if coalesce(trim(p_name),'')='' then return jsonb_build_object('taken',false); end if;
  select * into d from aman_live.aman_crm_users u where lower(trim(u.name))=lower(trim(p_name)) limit 1;
  if d.id is null then return jsonb_build_object('taken',false); end if;
  return jsonb_build_object('taken',true,'name',d.name,'role',d.role,'status',d.status);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_note_seen(p_token text, p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token);
  update aman_live.aman_crm_notes set seen=true where id=p_id and (to_user=u.id or u.role='admin');
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_note_send(p_token text, p_client_id bigint, p_to_user bigint, p_project_id bigint, p_body text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; r record;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  select name,role into r from aman_live.aman_crm_users where id=p_to_user;
  if r.role is null or r.role<>'broker' then raise exception 'اختر بروكر'; end if;
  insert into aman_live.aman_crm_notes(to_user,from_user,client_id,project_id,body)
  values (p_to_user,u.id,p_client_id,p_project_id,p_body);
  return jsonb_build_object('ok',true,'msg','تم إرسال الإشعار للبروكر '||r.name);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_notif_read(p_token text, p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; ok boolean;
begin
  me := aman_live.aman_crm_auth(p_token);
  select exists(select 1 from aman_live.aman_crm_notifs n where n.id=p_id
    and ((n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role))) into ok;
  if not ok then raise exception 'الإشعار ده مش بتاعك' using errcode='42501'; end if;
  insert into aman_live.aman_crm_notif_reads(notif_id,user_id) values (p_id,me.id) on conflict do nothing;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_notif_send(p_token text, p_title text, p_body text, p_role text, p_user bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; t aman_live.aman_crm_users; nid bigint;
begin
  me := aman_live.aman_crm_auth(p_token);
  if me.role not in ('admin','sales','sales_manager') then raise exception 'مالكش صلاحية للعملية دي' using errcode='42501'; end if;
  if coalesce(trim(p_title),'')='' then raise exception 'اكتب عنوان الرسالة'; end if;
  if p_user is not null then
    select * into t from aman_live.aman_crm_users where id=p_user and status='approved';
    if t.id is null then raise exception 'المستخدم غير موجود أو مش مفعّل'; end if;
    if me.role='sales' and t.role<>'broker' then raise exception 'السيلز يبعت للبروكرات بس' using errcode='42501'; end if;
  elsif p_role is not null then
    if p_role not in ('admin','sales','broker','sales_manager') then raise exception 'دور غير معروف'; end if;
    if me.role='sales' and p_role<>'broker' then raise exception 'السيلز يبعت للبروكرات بس' using errcode='42501'; end if;
  else raise exception 'حدد مين هيوصله الإشعار'; end if;
  insert into aman_live.aman_crm_notifs(from_user,target,target_user,target_role,title,body)
  values (me.id, case when p_user is null then 'role' else 'user' end, p_user, p_role, trim(p_title), nullif(trim(coalesce(p_body,'')),''))
  returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_notifs(p_token text, p_limit integer DEFAULT 80)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; res jsonb; unread int;
begin
  me := aman_live.aman_crm_auth(p_token);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
    select n.id, n.created_at, n.title, n.body,
           (r.user_id is not null) as is_read,
           fu.name as from_name, fu.role as from_role,
           (select count(*) from aman_live.aman_crm_notif_reads rr where rr.notif_id=n.id) as readers,
           (select count(*) from aman_live.aman_crm_users uu where uu.status='approved' and ((n.target='user' and uu.id=n.target_user) or (n.target='role' and uu.role=n.target_role))) as total_targets
    from aman_live.aman_crm_notifs n
    left join aman_live.aman_crm_notif_reads r on r.notif_id=n.id and r.user_id=me.id
    left join aman_live.aman_crm_users fu on fu.id=n.from_user
    where (n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role)
    order by n.created_at desc limit greatest(1,least(p_limit,200))
  ) x;
  select count(*) into unread from aman_live.aman_crm_notifs n
    left join aman_live.aman_crm_notif_reads r on r.notif_id=n.id and r.user_id=me.id
    where r.user_id is null and ((n.target='user' and n.target_user=me.id) or (n.target='role' and n.target_role=me.role));
  return jsonb_build_object('items',res,'unread',unread);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_opp_del(p_token text, p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  update aman_live.aman_crm_opps set active=false, updated_at=now() where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_opp_save(p_token text, p_id bigint, p_title text, p_kind text, p_project_id bigint, p_location text, p_area numeric, p_price numeric, p_yield_pct numeric, p_note text, p_img text, p_featured boolean DEFAULT NULL::boolean, p_sort integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare u aman_live.aman_crm_users; nid bigint; ft boolean; sr int;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales_manager','sales']);
  if coalesce(trim(p_title),'')='' then raise exception 'عنوان الفرصة مطلوب'; end if;
  if coalesce(p_kind,'') not in ('commercial','residential','admin') then raise exception 'نوع الفرصة غلط'; end if;
  if p_yield_pct is not null and (p_yield_pct<0 or p_yield_pct>100) then raise exception 'العائد لازم بين ٠ و١٠٠'; end if;
  -- الترتيب والتثبيت في المقدمة للمدير ومدير المبيعات بس
  if u.role in ('admin','sales_manager') then ft := p_featured; sr := p_sort; end if;
  if p_id is null then
    insert into aman_live.aman_crm_opps(title,kind,project_id,location,area,price,yield_pct,note,img,featured,sort,created_by)
    values (trim(p_title),p_kind,p_project_id,p_location,p_area,p_price,p_yield_pct,p_note,p_img,coalesce(ft,false),coalesce(sr,0),u.id)
    returning id into nid;
  else
    update aman_live.aman_crm_opps set title=trim(p_title), kind=p_kind, project_id=p_project_id, location=p_location,
      area=p_area, price=p_price, yield_pct=p_yield_pct, note=p_note, img=p_img,
      featured=coalesce(ft,featured), sort=coalesce(sr,sort), updated_at=now()
     where id=p_id returning id into nid;
    if nid is null then raise exception 'الفرصة غير موجودة'; end if;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_opps(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token);
  return jsonb_build_object('can_edit', u.role in ('admin','sales_manager','sales'),
    'can_order', u.role in ('admin','sales_manager'),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id',o.id,'title',o.title,'kind',o.kind,'project',pr.name,'project_id',o.project_id,
        'location',o.location,'area',o.area,'price',o.price,'yield_pct',o.yield_pct,'note',o.note,'img',o.img,
        'featured',o.featured,'sort',o.sort,'active',o.active,
        'created_by_name',cu.name,'at',to_char(o.created_at,'YYYY-MM-DD')) order by o.featured desc, o.sort, o.id desc)
      from aman_live.aman_crm_opps o
      left join aman_live.aman_crm_projects pr on pr.id=o.project_id
      left join aman_live.aman_crm_users cu on cu.id=o.created_by
      where o.active),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_platform_data(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['platform']);
  return jsonb_build_object(
    'me', to_jsonb(u)-'pass_hash',
    'config', coalesce((select jsonb_object_agg(key,value) from aman_live.aman_crm_config),'{}'::jsonb),
    'sections', coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'key',s.key,'name',s.name,'sort',s.sort,'active',s.active,
        'projects',(select count(*) from aman_live.aman_crm_projects p where p.section_id=s.id)) order by s.sort,s.id)
      from aman_live.aman_crm_sections s),'[]'::jsonb),
    'projects', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'section_id',p.section_id,'active',p.active) order by p.id desc)
      from aman_live.aman_crm_projects p),'[]'::jsonb),
    'users', coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'username',x.username,'role',x.role,'status',x.status) order by x.id)
      from aman_live.aman_crm_users x),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_platform_login(p_username text, p_password text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; t text;
begin
  select * into u from aman_live.aman_crm_users where lower(username)=lower(trim(p_username));
  if u.id is null or u.pass_hash <> extensions.crypt(p_password, u.pass_hash) or u.role<>'platform' then
    raise exception 'بيانات دخول لوحة الإدارة غلط' using errcode='28P01';
  end if;
  if u.status<>'approved' then raise exception 'الحساب مش مفعّل' using errcode='28000'; end if;
  t := encode(extensions.gen_random_bytes(24),'hex');
  insert into aman_live.aman_crm_sessions(token,user_id) values (t,u.id);
  return jsonb_build_object('token',t,'user',to_jsonb(u)-'pass_hash');
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_platform_project_section(p_token text, p_project_id bigint, p_section_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['platform']);
  update aman_live.aman_crm_projects set section_id=p_section_id where id=p_project_id;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_platform_section_delete(p_token text, p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; n integer;
begin
  u := aman_live.aman_crm_auth(p_token, array['platform']);
  select count(*) into n from aman_live.aman_crm_projects where section_id=p_id;
  if n>0 then raise exception 'القسم فيه % مشروع — انقلهم لقسم تاني الأول', n; end if;
  delete from aman_live.aman_crm_sections where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_platform_section_save(p_token text, p_id bigint, p_name text, p_key text, p_sort integer, p_active boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; nid bigint;
begin
  u := aman_live.aman_crm_auth(p_token, array['platform']);
  if coalesce(trim(p_name),'')='' then raise exception 'اكتب اسم القسم'; end if;
  if p_id is null then
    insert into aman_live.aman_crm_sections(key,name,sort,active)
    values (lower(regexp_replace(coalesce(nullif(trim(p_key),''),trim(p_name)),'\s+','-','g')), trim(p_name), coalesce(p_sort,100), coalesce(p_active,true))
    returning id into nid;
  else
    update aman_live.aman_crm_sections set name=trim(p_name),
      key=coalesce(nullif(lower(trim(p_key)),''),key), sort=coalesce(p_sort,sort), active=coalesce(p_active,active)
    where id=p_id returning id into nid;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_platform_user_add(p_token text, p_name text, p_username text, p_password text, p_role text, p_phone text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; nid bigint;
begin
  u := aman_live.aman_crm_auth(p_token, array['platform']);
  if p_role not in ('admin','sales','broker','platform') then raise exception 'دور غير معروف'; end if;
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' then raise exception 'املأ الاسم واسم المستخدم وكلمة المرور'; end if;
  if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  if exists(select 1 from aman_live.aman_crm_users where lower(username)=lower(trim(p_username))) then raise exception 'اسم المستخدم مستخدم قبل كده'; end if;
  insert into aman_live.aman_crm_users(name,username,pass_hash,role,status,phone)
  values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),p_role,'approved',nullif(trim(coalesce(p_phone,'')),''))
  returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_proj_notify()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare t text[] := array[]::text[];
begin
  if coalesce(new.active,false) is not true then return new; end if;
  if new.price_from is distinct from old.price_from then t := array_append(t,'اتغير سعر البداية'); end if;
  if new.photo is distinct from old.photo then t := array_append(t,'فيه صور جديدة'); end if;
  if new.descr is distinct from old.descr then t := array_append(t,'اتغير وصف المشروع'); end if;
  if coalesce(array_length(t,1),0)=0 then return new; end if;
  insert into aman_live.aman_crm_notifs(title,body,target,target_user,from_user)
  select 'تحديث في مشروع '||coalesce(new.name,''), array_to_string(t,' · '), 'user', c.user_id, null
  from aman_live.aman_crm_clients c
  where c.user_id is not null and coalesce(c.status,'')<>'deleted'
    and (c.project_id=new.id or exists(select 1 from aman_live.aman_crm_units u where u.project_id=new.id and u.client_id=c.id));
  return new;
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_project_archive(p_token text, p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  update aman_live.aman_crm_projects set active=false where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_project_sales(p_token text, p_id bigint, p_sales_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  update aman_live.aman_crm_projects set sales_id=p_sales_id where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_project_save(p_token text, p_id bigint, p_name text, p_location text, p_price_from numeric, p_units integer, p_descr text, p_section_id bigint DEFAULT NULL::bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; nid bigint;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_id is not null and u.role not in ('admin','sales_manager') then
    raise exception 'تعديل المشروع للمدير فقط' using errcode='42501';
  end if;
  if coalesce(trim(p_name),'')='' then raise exception 'اسم المشروع مطلوب'; end if;
  if p_id is null then
    insert into aman_live.aman_crm_projects(name,location,price_from,units,descr,created_by,section_id)
    values (trim(p_name),p_location,p_price_from,p_units,p_descr,u.id,
            coalesce(p_section_id,(select id from aman_live.aman_crm_sections where key='malls')))
    returning id into nid;
  else
    update aman_live.aman_crm_projects set name=trim(p_name),location=p_location,price_from=p_price_from,
      units=p_units,descr=p_descr,section_id=coalesce(p_section_id,section_id) where id=p_id returning id into nid;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_project_video(p_token text, p_id bigint, p_video text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  update aman_live.aman_crm_projects set video=nullif(trim(coalesce(p_video,'')),'') where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_public()
 RETURNS jsonb
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
  select jsonb_build_object(
    'company', coalesce((select value from aman_live.aman_crm_config where key='company'),'شركة أمان'),
    'about', (select value from aman_live.aman_crm_config where key='about'),
    'tagline', (select value from aman_live.aman_crm_config where key='tagline'),
    'phone', (select value from aman_live.aman_crm_config where key='phone'),
    'whatsapp', (select value from aman_live.aman_crm_config where key='whatsapp'),
    'cover', (select value from aman_live.aman_crm_config where key='cover'),
    'since', (select value from aman_live.aman_crm_config where key='since'),
    'features', coalesce((select value::jsonb from aman_live.aman_crm_config where key='features'),'[]'::jsonb),
    'sections', coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'key',s.key,'name',s.name) order by s.sort,s.id)
                          from aman_live.aman_crm_sections s where s.active),'[]'::jsonb),
    'projects', coalesce((select jsonb_agg(jsonb_build_object(
        'id',p.id,'name',p.name,'location',p.location,'descr',p.descr,'units',p.units,
        'photo',p.photo,'status',p.status,
        'section_id',p.section_id,
        'section',(select s.key from aman_live.aman_crm_sections s where s.id=p.section_id)) order by p.id)
      from aman_live.aman_crm_projects p where p.active),'[]'::jsonb));
$function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_public_project(p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare p aman_live.aman_crm_projects; s aman_live.aman_crm_users; j jsonb;
begin
  select * into p from aman_live.aman_crm_projects where id=p_id and active;
  if p.id is null then raise exception 'المشروع غير موجود'; end if;
  select u.* into s from aman_live.aman_crm_users u
   where u.role='sales' and u.status='approved' and coalesce(u.phone,'')<>''
     and (p.sales_id is null or u.id=p.sales_id)
   order by (u.id=p.sales_id) desc, u.id limit 1;
  select jsonb_build_object(
    'id',p.id,'name',p.name,'descr',p.descr,'location',p.location,'photo',p.photo,'video',p.video,
    'status',p.status,'installment_years',p.installment_years,'down_pct',p.down_pct,
    'units', coalesce((select jsonb_agg(jsonb_build_object('no',x.no,'type',x.type,'area',x.area,'status',x.status,
        'img',x.img,'pay_type',x.pay_type,'years',x.years,'inst_system',x.inst_system) order by x.id)
       from aman_live.aman_crm_units x where x.project_id=p.id),'[]'::jsonb),
    'sales', case when s.id is null then null else jsonb_build_object('name',s.name,'phone',s.phone) end
  ) into j;
  return j;
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_register(p_name text, p_username text, p_password text, p_phone text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
begin
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' then
    raise exception 'املأ كل الحقول';
  end if;
  if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  if exists(select 1 from aman_live.aman_crm_users where lower(username)=lower(trim(p_username))) then
    raise exception 'اسم المستخدم مستخدم قبل كده';
  end if;
  insert into aman_live.aman_crm_users(name,username,pass_hash,role,status,phone)
  values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),'broker','pending',p_phone);
  return jsonb_build_object('ok',true,'msg','تم التسجيل. حسابك بانتظار موافقة المدير.');
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_resell_list(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare me aman_live.aman_crm_users; can boolean := false;
begin
  if p_token is not null and length(p_token)>10 then
    begin select * into me from aman_live.aman_crm_auth(p_token); exception when others then me.id := null; end;
  end if;
  can := coalesce(me.role in ('admin','sales_manager'),false);
  return jsonb_build_object(
    'can_moderate', can,
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id',r.id,'kind',r.kind,'project',pr.name,'project_id',r.project_id,'unit_no',r.unit_no,
        'area',r.area,'price',r.price,'note',r.note,'img',r.img,
        'seller_name',r.seller_name,'seller_phone',case when can then r.seller_phone end,
        'status',r.status,'at',to_char(r.created_at,'YYYY-MM-DD HH24:MI'),
        'sales_name',(select su.name from aman_live.aman_crm_users su where su.id=pr.sales_id),
        'sales_phone',(select su.phone from aman_live.aman_crm_users su where su.id=pr.sales_id)
      ) order by (r.status='pending') desc, r.id desc)
      from aman_live.aman_crm_resell r left join aman_live.aman_crm_projects pr on pr.id=r.project_id
      where (can and r.status in ('pending','approved')) or (not can and r.status='approved')),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_resell_set(p_token text, p_id bigint, p_status text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare me aman_live.aman_crm_users; r aman_live.aman_crm_resell;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  if p_status not in ('approved','rejected') then raise exception 'حالة غير معروفة'; end if;
  select * into r from aman_live.aman_crm_resell where id=p_id;
  if r.id is null then raise exception 'الطلب غير موجود'; end if;
  update aman_live.aman_crm_resell set status=p_status, approved_by=me.id, approved_at=now() where id=p_id;
  if r.seller_user_id is not null then
    insert into aman_live.aman_crm_notifs(title,body,target,target_user)
    values (case when p_status='approved' then 'تمت الموافقة على إعلان الريسيل' else 'إعلان الريسيل ما اتنشرش' end,
            case when p_status='approved' then 'إعلانك بقى ظاهر في قسم الريسيل على صفحة الشركة.' else 'الشركة راجعت الإعلان ومحتاج تعديل — كلّمنا للتفاصيل.' end,
            'user', r.seller_user_id);
  end if;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_resell_submit(p_token text, p_project_id bigint, p_unit_no text, p_kind text, p_area numeric, p_price numeric, p_note text, p_name text DEFAULT NULL::text, p_phone text DEFAULT NULL::text, p_img text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare me aman_live.aman_crm_users; nid bigint; pr text; vname text; vphone text;
begin
  me := aman_live.aman_crm_auth(p_token);
  if coalesce(p_kind,'') not in ('commercial','residential') then raise exception 'حدد نوع الوحدة: تجاري أو سكني'; end if;
  vname := coalesce(nullif(trim(coalesce(me.name,'')),''), nullif(trim(coalesce(p_name,'')),''));
  vphone := coalesce(nullif(trim(coalesce(me.phone,'')),''), nullif(trim(coalesce(p_phone,'')),''));
  if vname is null then raise exception 'الاسم مش متسجل في حسابك'; end if;
  if length(regexp_replace(coalesce(vphone,''),'\D','','g'))<8 then
    raise exception 'رقم التليفون مش متسجل في حسابك — كلّم إدارة أمان';
  end if;
  if coalesce(p_price,0)<=0 then raise exception 'اكتب سعر البيع'; end if;
  select name into pr from aman_live.aman_crm_projects where id=p_project_id;
  insert into aman_live.aman_crm_resell(project_id,unit_no,kind,area,price,note,img,seller_name,seller_phone,seller_user_id,status)
  values (p_project_id,p_unit_no,p_kind,p_area,p_price,p_note,p_img,vname,vphone,me.id,'pending')
  returning id into nid;
  insert into aman_live.aman_crm_notifs(title,body,target,target_role)
  values ('طلب ريسيل جديد محتاج موافقة',
          'الاسم: '||vname||' · التليفون: '||vphone||' · النوع: '||case p_kind when 'commercial' then 'تجاري' else 'سكني' end
          ||coalesce(' · المشروع: '||pr,'')||coalesce(' · الوحدة: '||p_unit_no,'')||coalesce(' · المساحة: '||p_area::text||' م²','')
          ||' · السعر: '||p_price::text||' ج.م · رقم الطلب #'||nid, 'role','sales_manager');
  insert into aman_live.aman_crm_notifs(title,body,target,target_role)
  values ('طلب ريسيل جديد محتاج موافقة',
          'الاسم: '||vname||' · التليفون: '||vphone||' · النوع: '||case p_kind when 'commercial' then 'تجاري' else 'سكني' end
          ||coalesce(' · المشروع: '||pr,'')||coalesce(' · الوحدة: '||p_unit_no,'')||' · السعر: '||p_price::text||' ج.م · رقم الطلب #'||nid, 'role','admin');
  return jsonb_build_object('ok',true,'id',nid,'msg','تم رفع طلبك للموافقة — هيظهر في القسم بعد موافقة الشركة.');
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_set_password(p_token text, p_old text, p_new text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token);
  if u.pass_hash <> extensions.crypt(p_old, u.pass_hash) then raise exception 'كلمة المرور الحالية غلط'; end if;
  if length(p_new)<6 then raise exception 'كلمة المرور الجديدة ٦ حروف على الأقل'; end if;
  update aman_live.aman_crm_users set pass_hash=extensions.crypt(p_new,extensions.gen_salt('bf')) where id=u.id;
  delete from aman_live.aman_crm_sessions where user_id=u.id and token<>p_token;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_threads(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; res jsonb := '[]'::jsonb; g jsonb; others jsonb;
begin
  me := aman_live.aman_crm_auth(p_token);
  if me.role in ('admin','sales','sales_manager') then
    select jsonb_build_object(
      'grp','work','title','جروب العمل','last',(select body from aman_live.aman_crm_msgs where grp='work' order by id desc limit 1),
      'last_at',(select created_at from aman_live.aman_crm_msgs where grp='work' order by id desc limit 1),
      'unread',(select count(*) from aman_live.aman_crm_msgs m where m.grp='work' and m.from_user<>me.id
                and not exists(select 1 from aman_live.aman_crm_msg_reads r where r.msg_id=m.id and r.user_id=me.id))
    ) into g;
    res := res || jsonb_build_array(g);
  end if;
  select coalesce(jsonb_agg(x order by x.last_at desc nulls last),'[]'::jsonb) into others from (
    select o.id as user_id, o.name, o.role,
      (select m.body from aman_live.aman_crm_msgs m where (m.from_user=me.id and m.to_user=o.id) or (m.from_user=o.id and m.to_user=me.id) order by m.id desc limit 1) as last,
      (select m.created_at from aman_live.aman_crm_msgs m where (m.from_user=me.id and m.to_user=o.id) or (m.from_user=o.id and m.to_user=me.id) order by m.id desc limit 1) as last_at,
      (select count(*) from aman_live.aman_crm_msgs m where m.from_user=o.id and m.to_user=me.id
        and not exists(select 1 from aman_live.aman_crm_msg_reads r where r.msg_id=m.id and r.user_id=me.id)) as unread
    from aman_live.aman_crm_users o
    where o.status='approved' and o.id<>me.id and (o.role<>'broker' or coalesce(o.is_registered,true))
      and ( (me.role='broker' and o.role='sales')
         or (me.role='sales' and o.role in ('broker','admin'))
         or (me.role in ('admin','sales_manager'))
         or (me.role='client' and o.role='admin') )
  ) x;
  return jsonb_build_object('group', (case when me.role in ('admin','sales','sales_manager') then g else null end), 'threads', others);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_track_day(p_token text, p_user_id bigint, p_day date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare me aman_live.aman_crm_users; dd date := coalesce(p_day, current_date);
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales_manager','accountant']);
  return jsonb_build_object('day',dd,'user',(select name from aman_live.aman_crm_users where id=p_user_id),
    'points',coalesce((select jsonb_agg(jsonb_build_object('at',to_char(t.at at time zone 'Africa/Cairo','HH24:MI'),
        'lat',t.lat,'lon',t.lon,'dist',t.dist,'kind',t.kind) order by t.at)
      from aman_live.aman_crm_track t where t.user_id=p_user_id
      and t.at >= dd::timestamptz and t.at < (dd+1)::timestamptz),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_unit_notify()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live'
AS $function$
declare lbl text;
begin
  if new.status is not distinct from old.status then return new; end if;
  if new.client_id is null then return new; end if;
  lbl := case new.status when 'available' then 'متاحة' when 'reserved' then 'محجوزة' when 'sold' then 'تم بيعها' when 'unavailable' then 'غير متاحة' else coalesce(new.status,'') end;
  insert into aman_live.aman_crm_notifs(title,body,target,target_user,from_user)
  select 'تحديث في وحدتك', 'وحدة '||coalesce(new.no,'')||' بقت '||lbl, 'user', c.user_id, null
  from aman_live.aman_crm_clients c where c.id=new.client_id and c.user_id is not null;
  return new;
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_unit_save(p_token text, p_id bigint, p_project_id bigint, p_no text, p_kind text, p_type text, p_area numeric, p_price numeric, p_status text, p_note text, p_img text, p_pay_type text DEFAULT NULL::text, p_price_m2 numeric DEFAULT NULL::numeric, p_floor text DEFAULT NULL::text, p_plot_no text DEFAULT NULL::text, p_jawar_no text DEFAULT NULL::text, p_years integer DEFAULT NULL::integer, p_inst_system text DEFAULT NULL::text, p_garden_area numeric DEFAULT NULL::numeric, p_garden_price_m2 numeric DEFAULT NULL::numeric, p_down_pct numeric DEFAULT NULL::numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; nid bigint;
  v_area numeric := coalesce(p_area,0);
  v_garea numeric := coalesce(p_garden_area,0);
  v_total numeric; v_down numeric; v_rem numeric; v_n integer; v_inst numeric;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_id is not null and u.role<>'admin' then
    raise exception 'تعديل الوحدة للمدير فقط' using errcode='42501';
  end if;
  if coalesce(trim(p_no),'')='' then raise exception 'اكتب رقم الوحدة'; end if;

  v_total := round(coalesce(p_price_m2,0) * v_area + coalesce(p_garden_price_m2,0) * v_garea, 2);
  if v_total = 0 then v_total := coalesce(p_price,0); end if;

  if coalesce(p_pay_type,'cash')='install' then
    if coalesce(p_years,0) <= 0 then raise exception 'اكتب مدة التقسيط بالسنوات'; end if;
    if coalesce(p_inst_system,'quarter') not in ('quarter','semi') then raise exception 'نظام التقسيط ربع سنوي أو نصف سنوي'; end if;
    v_n := p_years * (case when p_inst_system='semi' then 2 else 4 end);
    v_down := round(v_total * coalesce(p_down_pct,0) / 100, 2);
    v_rem := v_total - v_down;
    v_inst := round(v_rem / v_n, 2);
  else
    v_n := null; v_down := null; v_rem := null; v_inst := null;
  end if;

  if p_id is null then
    insert into aman_live.aman_crm_units(project_id,no,kind,type,area,price,status,note,img,
      pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,
      total,down_amount,remaining,inst_count,inst_amount)
    values (p_project_id,trim(p_no),coalesce(p_kind,'unit'),p_type,v_area,v_total,coalesce(p_status,'available'),p_note,p_img,
      coalesce(p_pay_type,'cash'),p_price_m2,p_floor,p_plot_no,p_jawar_no,p_years,p_inst_system,v_garea,p_garden_price_m2,p_down_pct,
      v_total,v_down,v_rem,v_n,v_inst)
    returning id into nid;
  else
    update aman_live.aman_crm_units set project_id=coalesce(p_project_id,project_id),no=trim(p_no),type=p_type,area=v_area,
      price=v_total,status=coalesce(p_status,status),note=p_note,img=coalesce(p_img,img),
      pay_type=coalesce(p_pay_type,pay_type),price_m2=p_price_m2,floor=p_floor,plot_no=p_plot_no,jawar_no=p_jawar_no,
      years=p_years,inst_system=p_inst_system,garden_area=v_garea,garden_price_m2=p_garden_price_m2,down_pct=p_down_pct,
      total=v_total,down_amount=v_down,remaining=v_rem,inst_count=v_n,inst_amount=v_inst,updated_at=now()
    where id=p_id returning id into nid;
  end if;

  return jsonb_build_object('ok',true,'id',nid,'total',v_total,'down',v_down,'remaining',v_rem,'inst_count',v_n,'inst_amount',v_inst);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_unit_sell(p_token text, p_id bigint, p_client_id bigint, p_broker_id bigint, p_price numeric, p_paid numeric, p_status text DEFAULT 'reserved'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if coalesce(p_paid,0) > coalesce(p_price,0) then raise exception 'المدفوع أكبر من السعر'; end if;
  update aman_live.aman_crm_units set client_id=p_client_id, broker_id=p_broker_id, price=coalesce(p_price,price),
    paid=coalesce(p_paid,0), status=coalesce(p_status,status), sales_id=coalesce(sales_id,u.id), updated_at=now()
   where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_unit_set_status(p_token text, p_id bigint, p_status text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales','sales_manager']);
  if p_status not in ('available','reserved','sold','unavailable') then raise exception 'حالة غير معروفة'; end if;
  update aman_live.aman_crm_units set status=p_status, updated_at=now() where id=p_id;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_units(p_token text, p_project_id bigint DEFAULT NULL::bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; see_price boolean;
begin
  u := aman_live.aman_crm_auth(p_token);
  see_price := u.role in ('admin','sales','sales_manager');
  return jsonb_build_object(
   'see_price', see_price,
   'units', coalesce((select jsonb_agg(jsonb_build_object(
      'id',x.id,'project_id',x.project_id,'project',pr.name,'no',x.no,'kind',x.kind,'type',x.type,
      'area',x.area,'status',x.status,'img',x.img,'note',x.note,'paid',case when see_price then x.paid end,
      'price', case when see_price then x.price end,
      'down', case when see_price then x.down end,
      'pay_type',x.pay_type,'price_m2',case when see_price then x.price_m2 end,
      'floor',x.floor,'plot_no',x.plot_no,'jawar_no',x.jawar_no,
      'years',x.years,'inst_system',x.inst_system,
      'garden_area',x.garden_area,'garden_price_m2',case when see_price then x.garden_price_m2 end,
      'down_pct',x.down_pct,'total',case when see_price then x.total end,
      'down_amount',case when see_price then x.down_amount end,
      'remaining',case when see_price then x.remaining end,
      'inst_count',x.inst_count,'inst_amount',case when see_price then x.inst_amount end,
      'client', cl.name, 'client_id', x.client_id, 'broker', b.name, 'broker_id', x.broker_id,
      'at',to_char(x.updated_at,'YYYY-MM-DD')) order by x.project_id, x.no::text)
    from aman_live.aman_crm_units x
    join aman_live.aman_crm_projects pr on pr.id=x.project_id
    left join aman_live.aman_crm_clients cl on cl.id=x.client_id
    left join aman_live.aman_crm_users b on b.id=x.broker_id
    where (p_project_id is null or x.project_id=p_project_id)
      and (u.role<>'broker' or x.status<>'unavailable')
      and (u.role<>'client' or x.client_id in (select cc.id from aman_live.aman_crm_clients cc where cc.user_id=u.id))),'[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_usage_report(p_token text, p_days integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare me aman_live.aman_crm_users; res jsonb;
begin
  me := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  select coalesce(jsonb_agg(x order by x.week_seconds desc),'[]'::jsonb) into res from (
    select u.id, u.name, u.role,
      coalesce(sum(case when g.day=current_date then g.seconds else 0 end),0) as today_seconds,
      coalesce(sum(g.seconds),0) as week_seconds,
      coalesce(sum(case when g.day=current_date - 1 then g.seconds else 0 end),0) as yesterday_seconds
    from aman_live.aman_crm_users u
    left join aman_live.aman_crm_usage g on g.user_id=u.id and g.day > current_date - greatest(1,least(coalesce(p_days,7),60))
    where u.role in ('admin','sales') and u.status='approved'
    group by u.id,u.name,u.role
  ) x;
  return res;
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_user_add(p_token text, p_name text, p_username text, p_password text, p_role text, p_phone text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; nid bigint;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  if p_role not in ('admin','sales','sales_manager','broker','client') then raise exception 'دور غير معروف'; end if;
  if u.role='sales_manager' and p_role not in ('sales','broker','client') then raise exception 'مالكش صلاحية تعمل حساب بالدور ده'; end if;
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' or coalesce(p_password,'')='' then
    raise exception 'املأ كل الحقول';
  end if;
  if length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  if exists(select 1 from aman_live.aman_crm_users where lower(username)=lower(trim(p_username))) then
    raise exception 'اسم المستخدم مستخدم قبل كده';
  end if;
  insert into aman_live.aman_crm_users(name,username,pass_hash,role,status,phone)
  values (trim(p_name),trim(p_username),extensions.crypt(p_password,extensions.gen_salt('bf')),p_role,'approved',p_phone)
  returning id into nid;
  return jsonb_build_object('ok',true,'id',nid);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_user_delete(p_token text, p_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; t aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin']);
  select * into t from aman_live.aman_crm_users where id=p_id;
  if t.id is null then raise exception 'المستخدم غير موجود'; end if;
  if t.role='admin' then raise exception 'حساب المدير مش بيتحذف من هنا'; end if;
  if t.id=u.id then raise exception 'متقدرش تحذف حسابك انت'; end if;
  update aman_live.aman_crm_users
     set status='deleted', pass_hash=null,
         username = case when position('#del' in coalesce(username,''))>0 then username else coalesce(username,'user')||'#del'||p_id end
   where id=p_id;
  delete from aman_live.aman_crm_sessions where user_id=p_id;
  return jsonb_build_object('ok',true,'id',p_id);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_user_set_status(p_token text, p_id bigint, p_status text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin']);
  if p_status not in ('approved','pending','blocked') then raise exception 'حالة غير معروفة'; end if;
  if p_id=u.id then raise exception 'متقدرش تغيّر حالة حسابك انت'; end if;
  update aman_live.aman_crm_users set status=p_status where id=p_id;
  if p_status<>'approved' then delete from aman_live.aman_crm_sessions where user_id=p_id; end if;
  return jsonb_build_object('ok',true);
end $function$;
CREATE OR REPLACE FUNCTION aman_live.aman_crm_user_update(p_token text, p_id bigint, p_name text, p_phone text, p_username text, p_role text, p_password text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'aman_live', 'extensions'
AS $function$
declare u aman_live.aman_crm_users; t aman_live.aman_crm_users;
begin
  u := aman_live.aman_crm_auth(p_token, array['admin','sales_manager']);
  select * into t from aman_live.aman_crm_users where id=p_id;
  if t.id is null then raise exception 'المستخدم غير موجود'; end if;
  if t.role='admin' then raise exception 'حساب المدير بيتعدل من لوحة المنصة'; end if;
  if t.status='deleted' then raise exception 'الحساب محذوف'; end if;
  if u.role='sales_manager' and t.role not in ('sales','broker','client') then raise exception 'الحساب ده مش من صلاحيتك'; end if;
  if p_role not in ('sales','sales_manager','broker','client') then raise exception 'دور غير معروف'; end if;
  if u.role='sales_manager' and p_role not in ('sales','broker','client') then raise exception 'مالكش صلاحية تحوّل الحساب للدور ده'; end if;
  if coalesce(trim(p_name),'')='' or coalesce(trim(p_username),'')='' then raise exception 'املأ الاسم واسم المستخدم'; end if;
  if exists(select 1 from aman_live.aman_crm_users where lower(username)=lower(trim(p_username)) and id<>p_id) then
    raise exception 'اسم المستخدم مستخدم قبل كده';
  end if;
  if coalesce(p_password,'')<>'' and length(p_password)<6 then raise exception 'كلمة المرور ٦ حروف على الأقل'; end if;
  update aman_live.aman_crm_users set name=trim(p_name), phone=p_phone, username=trim(p_username), role=p_role,
    pass_hash = case when coalesce(p_password,'')<>'' then extensions.crypt(p_password, extensions.gen_salt('bf')) else pass_hash end
   where id=p_id;
  if coalesce(p_password,'')<>'' then delete from aman_live.aman_crm_sessions where user_id=p_id; end if;
  return jsonb_build_object('ok',true,'id',p_id);
end $function$;

-- grants (كل الوصول عن طريق الدوال، مفيش وصول مباشر للجداول)
grant usage on schema aman_live to anon, authenticated;
grant execute on all functions in schema aman_live to anon, authenticated;

-- بيانات أساسية (حقيقية، من الستيدج)
insert into aman_live.aman_crm_config(key,value) values ('about','شركة أمان للتطوير العقاري: منذ عام 2015 تعمل الشركة على تقديم مشروعات عقارية بمواقع مميزة في سوهاج الجديدة، نحو مجتمعات عمرانية متكاملة وفرص استثمارية واعدة.') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_config(key,value) values ('commission_percent','2.5') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_config(key,value) values ('company','شركة أمان') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_config(key,value) values ('cover','/co/aman/about1.jpg') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_config(key,value) values ('currency','ج.م') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_config(key,value) values ('demo_mode','off') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_config(key,value) values ('features','["مواقع استراتيجية","تصميمات عصرية","تنوع في الوحدات والأنشطة","فرص استثمارية واعدة"]') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_config(key,value) values ('phone','01112303616') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_config(key,value) values ('since','2015') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_config(key,value) values ('tagline','أمان... معنا أنت في أمان') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_config(key,value) values ('whatsapp','201112303616') on conflict (key) do update set value=excluded.value;
insert into aman_live.aman_crm_sections(id,key,name,sort,active) values (1,'malls','المولات التجارية',1,true) on conflict (id) do nothing;
insert into aman_live.aman_crm_sections(id,key,name,sort,active) values (2,'residential','السكني',2,true) on conflict (id) do nothing;
insert into aman_live.aman_crm_geo(id,label,lat,lon,radius_m) values (1,'مقر شركة أمان — سوهاج الجديدة',26.4391439,31.6654633,150) on conflict (id) do nothing;

-- المشاريع الحقيقية فقط (المشروع التجريبي 11 مستبعد)
insert into aman_live.aman_crm_projects(id,name,location,price_from,units,descr,active,created_by,created_at,installment_years,down_pct,photo,status,video,sales_id,section_id) values (4,'مول الجامعة','أمام جامعة ريفال الخاصة وبجانب نادي المحامين — طريق رئيسي، سوهاج الجديدة','250000',45,'مول تجاري وإداري: محلات تجارية ومكاتب إدارية. مقدم ٥٪ وتقسيط حتى ٥ سنوات.',true,1,'2026-12-10 23:31:08.130901+00:00',5,'5','/co/aman/flyer.jpg','متاح للحجز','/co/aman/mall.mp4',null,1) on conflict (id) do nothing;
insert into aman_live.aman_crm_projects(id,name,location,price_from,units,descr,active,created_by,created_at,installment_years,down_pct,photo,status,video,sales_id,section_id) values (5,'أيكون مول (ديار)','سوهاج الجديدة','159000',40,'مول تجاري (محلات وصيدليات) — مشروع شركة ديار سوهاج. مقدم ٥٪ وتقسيط حتى ٥ سنوات.',true,1,'2026-12-10 23:31:08.130901+00:00',5,'5','/co/diyar/hero-ground.jpg','بيانات التسليم بانتظار المطور',null,null,1) on conflict (id) do nothing;
-- وحدات المشروعين الحقيقيين (105 وحدة)
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (1,5,'1','primary','محل','19.57','3173000','159000','available',null,null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (2,5,'2','primary','pharm','21.78','3336000','167000','available','/co/diyar/s2.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (3,5,'3','primary','محل','24.46','3648000','183000','available','/co/diyar/s3.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (4,5,'4','primary','محل','27.86','4089000','205000','available','/co/diyar/s4.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (5,5,'5','primary','محل','20','3049000','153000','available','/co/diyar/s5.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (6,5,'6','primary','محل','22.18','4275000','214000','available',null,null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (7,5,'7','primary','محل','20.31','2903000','146000','available','/co/diyar/s7.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (8,5,'8','primary','محل','30.72','4255000','213000','available','/co/diyar/s8.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (9,5,'9','primary','محل','30.74','4255000','213000','available','/co/diyar/s9.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (10,5,'10','primary','محل','30.76','4255000','213000','available','/co/diyar/s10.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (11,5,'11','primary','محل','30.77','4255000','213000','available','/co/diyar/s11.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (12,5,'12','primary','محل','30.79','4255000','213000','available','/co/diyar/s12.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (13,5,'14','primary','محل','30.83','4255000','213000','available','/co/diyar/s14.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (14,5,'15','primary','محل','20.45','2774000','139000','available','/co/diyar/p15.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (15,5,'16','primary','محل','15.07','2670000','134000','available','/co/diyar/s16.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (16,5,'17','primary','محل','20.86','2898000','145000','available','/co/diyar/p17.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (17,5,'18','primary','محل','20.37','2799000','140000','available','/co/diyar/s18.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (18,5,'19','primary','محل','20.4','2799000','140000','available','/co/diyar/s19.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (19,5,'20','primary','محل','21.3','2898000','145000','available','/co/diyar/s20.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (20,5,'21','primary','محل','30.79','3861000','194000','sold','/co/diyar/s21.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (21,5,'22','primary','محل','19.57','2475000','124000','sold','/co/diyar/s22.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (22,5,'23','primary','محل','30.74','3861000','194000','sold','/co/diyar/s23.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (23,5,'24','primary','محل','30.65','3861000','194000','sold','/co/diyar/s24.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (24,5,'25','primary','محل','30.65','3861000','194000','sold','/co/diyar/s25.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (25,5,'26','primary','محل','23.57','3345000','168000','available','/co/diyar/s26.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (26,5,'27','primary','محل','24.84','3568000','179000','available','/co/diyar/s27.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (27,5,'28','primary','محل','24.75','3469000','174000','available','/co/diyar/s28.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (28,5,'29','primary','محل','24.65','3469000','174000','available','/co/diyar/s29.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (29,5,'30','primary','محل','24.56','3469000','174000','available','/co/diyar/s30.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (30,5,'31','primary','محل','24.46','3469000','174000','available','/co/diyar/s31.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (31,5,'32','primary','محل','24.37','3469000','174000','available','/co/diyar/s32.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (32,5,'33','primary','محل','24.27','3469000','174000','available','/co/diyar/s33.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (33,5,'34','primary','محل','24.18','3469000','174000','available','/co/diyar/s34.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (34,5,'35','primary','محل','24.51','3469000','174000','available','/co/diyar/s35.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (35,5,'36','primary','محل','32.8','4459000','223000','available','/co/diyar/s36.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (36,5,'37','primary','محل','39.32','5375000','269000','available','/co/diyar/s37.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (37,5,'38','primary','محل','35.4','4880000','244000','available','/co/diyar/s38.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (38,5,'39','primary','محل','31.48','4385000','220000','available','/co/diyar/s39.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (39,5,'40','primary','محل','31.49','4385000','220000','available','/co/diyar/s40.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (40,5,'41','primary','محل','27.58','3890000','195000','available','/co/diyar/s41.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (41,5,'42','primary','محل','23.66','3395000','170000','available','/co/diyar/s42.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (42,5,'43','primary','محل','19.74','2900000','145000','available','/co/diyar/s43.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (43,5,'44','primary','محل','15.82','2405000','121000','available','/co/diyar/s44.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (44,5,'45','primary','محل','20','2405000','121000','available',null,null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (45,5,'46','primary','محل','19.51','2900000','145000','available','/co/diyar/s46.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (46,5,'47','primary','محل','15.59','2405000','121000','available','/co/diyar/s47.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (47,5,'48','primary','محل','32.47','4984000','250000','available','/co/diyar/s48.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (48,5,'49','primary','محل','28.55','4489000','225000','available','/co/diyar/s49.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (49,5,'50','primary','محل','24.57','3994000','200000','available','/co/diyar/s50.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (50,5,'51','primary','محل','21.68','5700000','285000','available','/co/diyar/s51.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (51,5,'52','primary','محل','20.8','3203000','161000','available','/co/diyar/s52.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (52,5,'53','primary','محل','20.8','3203000','161000','available','/co/diyar/s53.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (53,5,'55','primary','محل','39.1','5694000','285000','available','/co/diyar/s55.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (54,5,'56','primary','محل','37','5386000','270000','available',null,null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (55,5,'57','primary','محل','37','5386000','270000','available','/co/diyar/s57.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (56,5,'58','primary','محل','37','5386000','270000','available','/co/diyar/s58.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (57,5,'59','primary','محل','37','5386000','270000','available','/co/diyar/s59.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (58,5,'60','primary','محل','37','5386000','270000','available','/co/diyar/s60.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (59,5,'61','primary','محل','40.94','5906000','296000','available','/co/diyar/s61.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (60,5,'62','primary','محل','40.94','5906000','296000','available','/co/diyar/s62.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (61,5,'63','primary','محل','40.94','5906000','296000','available','/co/diyar/s63.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (62,5,'64','primary','محل','27.24','4139000','207000','available','/co/diyar/s64.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (63,5,'65','primary','محل','27.18','4035000','202000','available','/co/diyar/s65.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (64,5,'66','primary','محل','27.33','4139000','207000','available','/co/diyar/s66.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (65,5,'67','primary','محل','27.3','4139000','207000','available','/co/diyar/s67.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (66,5,'68','primary','محل','27.34','4139000','207000','available','/co/diyar/s68.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (67,5,'69','primary','محل','27.38','4139000','207000','available','/co/diyar/s69.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (68,5,'70','primary','محل','21.85','3311000','166000','available','/co/diyar/s70.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (69,5,'71','primary','محل','11.42','2160000','108000','available','/co/diyar/s71.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (70,5,'72','primary','محل','27.5','4139000','207000','available','/co/diyar/s72.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (71,5,'73','primary','محل','27.53','4139000','207000','available','/co/diyar/s73.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (72,5,'74','primary','محل','27.6','4139000','207000','available','/co/diyar/s74.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (73,5,'75','primary','محل','23.95','3792000','190000','available',null,null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (74,5,'76','primary','محل','21.85','2772000','139000','sold','/co/diyar/s76.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (75,5,'77','primary','محل','21.85','2772000','139000','sold','/co/diyar/s77.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (76,5,'13','primary','محل','35.49','4655000','233000','available','/co/diyar/p13.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (77,5,'54','primary','pharm','41.18','8200000','410000','available',null,null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (78,4,'3','primary','محل','25','5000000','2500000','available','/co/aman/s3.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (79,4,'5','primary','محل','58','9200000','460000','available','/co/aman/s5.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (80,4,'6','primary','محل','63','9950000','497500','available','/co/aman/s6.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (81,4,'11','primary','محل','50','7925000','396250','available','/co/aman/s11.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (82,4,'13','primary','محل','58','9125000','456250','available','/co/aman/s13.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (83,4,'15','primary','محل','56','8825000','441250','available','/co/aman/s15.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (84,4,'16','primary','محل','50','7925000','396250','available','/co/aman/s16.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (85,4,'17','primary','محل','66','10325000','516250','available','/co/aman/s17.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (86,4,'28','primary','محل','56','8825000','441250','available','/co/aman/s28.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (87,4,'29','primary','محل','56','8800000','440000','available','/co/aman/s29.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (88,4,'30','primary','محل','62','9625000','481250','available','/co/aman/s30.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (89,4,'31','primary','محل','51','7900000','395000','available','/co/aman/s31.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (90,4,'32','primary','محل','61','9400000','470000','available','/co/aman/s32.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (91,4,'33','primary','محل','54','8350000','417500','available','/co/aman/s33.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (92,4,'34','primary','محل','58','8950000','447500','available','/co/aman/s34.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (93,4,'35','primary','محل','48','7450000','372500','available','/co/aman/s35.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (94,4,'1','primary','مكتب','58','4060000','203000','available','/co/aman/o1.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (95,4,'2','primary','مكتب','51','3570000','178500','available','/co/aman/o2.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (96,4,'3','primary','مكتب','104','7580000','379000','available','/co/aman/o3.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (97,4,'4','primary','مكتب','91','6795000','339750','available','/co/aman/o4.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (98,4,'5','primary','مكتب','85','6375000','318750','available','/co/aman/o5.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (99,4,'6','primary','مكتب','105','7775000','388750','available','/co/aman/o6.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (100,4,'7','primary','مكتب','107','7915000','395750','available','/co/aman/o7.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (101,4,'8','primary','مكتب','107','7490000','374500','available','/co/aman/o8.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (102,4,'9','primary','مكتب','81','5670000','283500','available','/co/aman/o9.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (103,4,'10','primary','مكتب','96','6720000','336000','available','/co/aman/o10.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (104,4,'11','primary','مكتب','36','2520000','126000','available','/co/aman/o11.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;
insert into aman_live.aman_crm_units(id,project_id,no,kind,type,area,price,down,status,img,note,client_id,broker_id,sales_id,paid,created_at,updated_at,pay_type,price_m2,floor,plot_no,jawar_no,years,inst_system,garden_area,garden_price_m2,down_pct,total,down_amount,remaining,inst_count,inst_amount) values (105,4,'12','primary','مكتب','36','2520000','126000','available','/co/aman/o12.jpg',null,null,null,null,'0','2026-12-11 00:09:49.918120+00:00','2026-12-11 00:09:49.918120+00:00',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null) on conflict (id) do nothing;

-- تسلسل المعرّفات بعد الإدخال
select setval('aman_live.aman_crm_appts_id_seq', coalesce((select max(id) from aman_live.aman_crm_appts), 1), true);
select setval('aman_live.aman_crm_attendance_id_seq', coalesce((select max(id) from aman_live.aman_crm_attendance), 1), true);
select setval('aman_live.aman_crm_bot_leads_id_seq', coalesce((select max(id) from aman_live.aman_crm_bot_leads), 1), true);
select setval('aman_live.aman_crm_clients_id_seq', coalesce((select max(id) from aman_live.aman_crm_clients), 1), true);
select setval('aman_live.aman_crm_deals_id_seq', coalesce((select max(id) from aman_live.aman_crm_deals), 1), true);
select setval('aman_live.aman_crm_geo_id_seq', coalesce((select max(id) from aman_live.aman_crm_geo), 1), true);
select setval('aman_live.aman_crm_leaves_id_seq', coalesce((select max(id) from aman_live.aman_crm_leaves), 1), true);
select setval('aman_live.aman_crm_logs_id_seq', coalesce((select max(id) from aman_live.aman_crm_logs), 1), true);
select setval('aman_live.aman_crm_msgs_id_seq', coalesce((select max(id) from aman_live.aman_crm_msgs), 1), true);
select setval('aman_live.aman_crm_notes_id_seq', coalesce((select max(id) from aman_live.aman_crm_notes), 1), true);
select setval('aman_live.aman_crm_notifs_id_seq', coalesce((select max(id) from aman_live.aman_crm_notifs), 1), true);
select setval('aman_live.aman_crm_opps_id_seq', coalesce((select max(id) from aman_live.aman_crm_opps), 1), true);
select setval('aman_live.aman_crm_projects_id_seq', coalesce((select max(id) from aman_live.aman_crm_projects), 1), true);
select setval('aman_live.aman_crm_resell_id_seq', coalesce((select max(id) from aman_live.aman_crm_resell), 1), true);
select setval('aman_live.aman_crm_sections_id_seq', coalesce((select max(id) from aman_live.aman_crm_sections), 1), true);
select setval('aman_live.aman_crm_track_id_seq', coalesce((select max(id) from aman_live.aman_crm_track), 1), true);
select setval('aman_live.aman_crm_units_id_seq', coalesce((select max(id) from aman_live.aman_crm_units), 1), true);
select setval('aman_live.aman_crm_users_id_seq', coalesce((select max(id) from aman_live.aman_crm_users), 1), true);

-- حساب مدير واحد فقط
insert into aman_live.aman_crm_users(name,username,pass_hash,role,status,is_registered)
values ('مدير أمان','admin',extensions.crypt('fP0faMzKE9e3Tg', extensions.gen_salt('bf')),'admin','approved',true)
on conflict do nothing;

notify pgrst, 'reload schema';
