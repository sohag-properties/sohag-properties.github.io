-- mig14: حسابات العملاء (ستيدج — يتنفذ في SQL Editor بمفتاح service role)
-- الهدف: جدول عملاء حقيقي بدل localStorage، PIN مشفّر، مفضلة، وقايمة للمالك من اللوحة.
-- ملاحظة: ينفَّذ على نفس مشروع Supabase (ddjdejmzuucdbsprigbz) — مجاني، مفيش خدمة مدفوعة.

create extension if not exists pgcrypto;

-- ===== ١) جدول العملاء =====
create table if not exists public.customer_profiles (
  id          uuid primary key default gen_random_uuid(),
  phone       text not null unique,              -- 01xxxxxxxxx (محلي، من غير كود الدولة)
  name        text not null default '',
  pin_hash    text not null,                     -- bcrypt عبر crypt() — مفيش نص صريح
  status      text not null default 'active',    -- active | blocked
  created_at  timestamptz not null default now(),
  last_login  timestamptz,
  migrated    boolean not null default false,    -- اترحّل من localStorage
  fav_count   integer not null default 0
);
create index if not exists customer_profiles_phone_idx on public.customer_profiles (phone);

-- ===== ٢) المفضلة =====
create table if not exists public.customer_favorites (
  customer_id uuid not null references public.customer_profiles(id) on delete cascade,
  listing_id  text not null,
  created_at  timestamptz not null default now(),
  primary key (customer_id, listing_id)
);

-- ===== ٣) تشفير الـPIN =====
-- ٤ أرقام زي ما هي (تجربة العميل ما تتغيرش)، بس متخزنة bcrypt.
-- ملاحظة: pgcrypto مثبّت في سكيما extensions على Supabase، فلازم نداء مؤهّل
create or replace function public.cust_hash_pin(p_pin text) returns text
language sql immutable as $$
  select extensions.crypt(p_pin, extensions.gen_salt('bf', 10));
$$;

create or replace function public.cust_norm_phone(p text) returns text
language sql immutable as $$
  select case
    when regexp_replace(coalesce(p,''), '\D', '', 'g') ~ '^20[0-9]{10}$'
      then '0' || substr(regexp_replace(p, '\D', '', 'g'), 3)
    when regexp_replace(coalesce(p,''), '\D', '', 'g') ~ '^1[0-9]{9}$'
      then '0' || regexp_replace(p, '\D', '', 'g')
    else regexp_replace(coalesce(p,''), '\D', '', 'g')
  end;
$$;

-- ===== ٤) تسجيل / ترحيل =====
create or replace function public.cust_register(
  p_phone text, p_name text, p_pin text, p_migrated boolean default false
) returns json
language plpgsql security definer set search_path = public as $$
declare
  v_phone text := cust_norm_phone(p_phone);
  v_id uuid;
  v_exists boolean;
begin
  if length(v_phone) <> 11 or left(v_phone,2) <> '01' then
    raise exception 'PHONE_INVALID';
  end if;
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    raise exception 'PIN_INVALID';
  end if;

  select id into v_id from customer_profiles where phone = v_phone;
  v_exists := v_id is not null;

  if v_exists then
    -- موجود: منعملش overwrite للاسم/PIN من غير تحقق — الترحيل بيكمّل الناقص بس
    update customer_profiles
       set name = case when coalesce(name,'') = '' then coalesce(p_name,'') else name end,
           last_login = now()
     where id = v_id;
  else
    insert into customer_profiles (phone, name, pin_hash, migrated)
    values (v_phone, coalesce(p_name,''), cust_hash_pin(p_pin), coalesce(p_migrated,false))
    returning id into v_id;
  end if;

  return json_build_object('ok', true, 'customer_id', v_id, 'created', not v_exists);
end;
$$;

-- ===== ٥) دخول =====
create or replace function public.cust_login(p_phone text, p_pin text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_phone text := cust_norm_phone(p_phone);
  r customer_profiles;
begin
  select * into r from customer_profiles where phone = v_phone;
  if not found then raise exception 'NO_ACCOUNT'; end if;
  if r.status <> 'active' then raise exception 'BLOCKED'; end if;
  if r.pin_hash <> extensions.crypt(p_pin, r.pin_hash) then raise exception 'PIN_WRONG'; end if;
  update customer_profiles set last_login = now() where id = r.id;
  return json_build_object('ok', true, 'customer_id', r.id, 'name', r.name, 'phone', r.phone);
end;
$$;

-- ===== ٦) قايمة العملاء للمالك =====
-- مفتاح إداري: غيّره لقيمة عشوائية طويلة وحطه في اللوحة مرة واحدة.
create table if not exists public.cust_admin_keys (
  k text primary key,
  created_at timestamptz not null default now()
);
insert into public.cust_admin_keys (k)
values ('CHANGE-ME-acc-2026-' || substr(md5(random()::text), 1, 24))
on conflict do nothing;

create or replace function public.cust_list(p_key text) returns json
language plpgsql security definer set search_path = public as $$
declare v_ok boolean;
begin
  select exists(select 1 from cust_admin_keys where k = p_key) into v_ok;
  if not v_ok then raise exception 'FORBIDDEN'; end if;
  return coalesce((
    select json_agg(json_build_object(
      'name', name, 'phone', phone, 'status', status,
      'created_at', created_at, 'last_login', last_login,
      'fav_count', fav_count, 'migrated', migrated
    ) order by created_at desc)
    from customer_profiles
  ), '[]'::json);
end;
$$;

-- ===== ٧) المفضلة =====
create or replace function public.cust_fav_toggle(p_customer uuid, p_listing text) returns json
language plpgsql security definer set search_path = public as $$
declare v_exists boolean;
begin
  select exists(select 1 from customer_favorites where customer_id = p_customer and listing_id = p_listing) into v_exists;
  if v_exists then
    delete from customer_favorites where customer_id = p_customer and listing_id = p_listing;
  else
    insert into customer_favorites (customer_id, listing_id) values (p_customer, p_listing);
  end if;
  update customer_profiles set fav_count = (select count(*) from customer_favorites where customer_id = p_customer) where id = p_customer;
  return json_build_object('ok', true, 'added', not v_exists);
end;
$$;

create or replace function public.cust_favs(p_customer uuid) returns json
language sql security definer set search_path = public as $$
  select coalesce(json_agg(listing_id order by created_at desc), '[]'::json)
  from customer_favorites where customer_id = p_customer;
$$;

-- ===== ٨) RLS =====
alter table public.customer_profiles  enable row level security;
alter table public.customer_favorites enable row level security;
alter table public.cust_admin_keys    enable row level security;

-- مفيش أي وصول مباشر للجداول من anon. كل الوصول عبر الدوال security definer.
revoke all on public.customer_profiles  from anon, authenticated;
revoke all on public.customer_favorites from anon, authenticated;
revoke all on public.cust_admin_keys    from anon, authenticated;

grant execute on function public.cust_register(text,text,text,boolean) to anon, authenticated;
grant execute on function public.cust_login(text,text)                to anon, authenticated;
grant execute on function public.cust_list(text)                      to anon, authenticated;
grant execute on function public.cust_fav_toggle(uuid,text)           to anon, authenticated;
grant execute on function public.cust_favs(uuid)                      to anon, authenticated;

-- للتحقق بعد التنفيذ:
--   select cust_register('01000000009','تجربة','1234',false);
--   select cust_login('01000000009','1234');
--   select cust_list((select k from cust_admin_keys limit 1));
--   select phone, left(pin_hash,7) as hash_head from customer_profiles;
