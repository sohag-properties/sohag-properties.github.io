-- mig-cust-1226.sql — حسابات العملاء على السيرفر (٢٦ ديسمبر ٢٠٢٦)
-- إضافي فقط: CREATE TABLE IF NOT EXISTS · ADD COLUMN IF NOT EXISTS · CREATE OR REPLACE FUNCTION · Grants.
-- مفيش DROP ولا DELETE ولا TRUNCATE ولا تغيير نوع عمود، ومفيش أي لمس لبيانات موجودة.
-- الأساس: public.customer_profiles (mig14) — عليها ٠ صف حالياً.
-- أساس المشتركين: public.premium_subs (٢٥ صف · ٢١ نشط) + public.premium_plans (٣).

-- ============ ١) أعمدة جديدة على جدول العملاء ============
alter table public.customer_profiles add column if not exists avatar_url        text;
alter table public.customer_profiles add column if not exists preferred_plan_id integer;
alter table public.customer_profiles add column if not exists updated_at        timestamptz not null default now();

-- ============ ٢) جلسات العملاء (توكن بدل ما الـPIN يفضل على الجهاز) ============
create table if not exists public.customer_sessions (
  tok         uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customer_profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  last_seen   timestamptz not null default now()
);
create index if not exists customer_sessions_cust_idx on public.customer_sessions (customer_id);
alter table public.customer_sessions enable row level security;
revoke all on public.customer_sessions from anon, authenticated;

-- ============ ٣) هل الرقم ده عنده اشتراك ذهبي؟ (بالربط على رقم التليفون) ============
create or replace function public.cust_golden_for(p_phone text)
returns json language sql stable security definer set search_path = public as $$
  select coalesce((
    select json_build_object(
      'active',   (s.status = 'active' and s.end_at > now()),
      'plan',     p.name,
      'days',     p.days,
      'start_at', s.start_at,
      'end_at',   s.end_at,
      'status',   s.status,
      'paid_egp', s.paid_egp)
    from public.premium_subs s
    left join public.premium_plans p on p.id = s.plan_id
    where public.cust_norm_phone(s.phone) = public.cust_norm_phone(p_phone)
    order by s.end_at desc nulls last
    limit 1
  ), json_build_object('active', false));
$$;

-- ============ ٤) دخول يرجّع توكن جلسة ============
create or replace function public.cust_login2(p_phone text, p_pin text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare
  v_phone text := public.cust_norm_phone(p_phone);
  r       public.customer_profiles;
  v_tok   uuid;
begin
  select * into r from public.customer_profiles where phone = v_phone;
  if not found then raise exception 'NO_ACCOUNT'; end if;
  if r.status <> 'active' then raise exception 'BLOCKED'; end if;
  if r.pin_hash <> extensions.crypt(p_pin, r.pin_hash) then raise exception 'PIN_WRONG'; end if;
  insert into public.customer_sessions (customer_id) values (r.id) returning tok into v_tok;
  update public.customer_profiles set last_login = now() where id = r.id;
  return json_build_object(
    'ok', true, 'token', v_tok, 'id', r.id, 'name', r.name, 'phone', r.phone,
    'avatar_url', r.avatar_url, 'preferred_plan_id', r.preferred_plan_id,
    'created_at', r.created_at, 'golden', public.cust_golden_for(r.phone));
end; $$;

-- ============ ٥) قراءة البروفايل بالتوكن ============
create or replace function public.cust_me(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare r public.customer_profiles;
begin
  select c.* into r
    from public.customer_sessions s join public.customer_profiles c on c.id = s.customer_id
   where s.tok = p_token;
  if not found then return json_build_object('ok', false, 'error', 'SESSION'); end if;
  update public.customer_sessions set last_seen = now() where tok = p_token;
  return json_build_object(
    'ok', true, 'id', r.id, 'name', r.name, 'phone', r.phone,
    'avatar_url', r.avatar_url, 'preferred_plan_id', r.preferred_plan_id,
    'status', r.status, 'created_at', r.created_at, 'last_login', r.last_login,
    'golden', public.cust_golden_for(r.phone));
end; $$;

-- ============ ٦) حفظ الاسم / الصورة ============
create or replace function public.cust_profile_save(p_token uuid, p_name text, p_avatar text)
returns json language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  select customer_id into v_id from public.customer_sessions where tok = p_token;
  if v_id is null then raise exception 'SESSION'; end if;
  if p_name is not null and length(btrim(p_name)) >= 3 then
    update public.customer_profiles set name = btrim(p_name), updated_at = now() where id = v_id;
  end if;
  if p_avatar is not null and length(p_avatar) > 0 then
    update public.customer_profiles set avatar_url = p_avatar, updated_at = now() where id = v_id;
  end if;
  return json_build_object('ok', true);
end; $$;

-- ============ ٧) خروج ============
create or replace function public.cust_logout(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
begin
  delete from public.customer_sessions where tok = p_token;
  return json_build_object('ok', true);
end; $$;

-- ============ ٨) بوابة الإدارة (بالـJWT بتاع اللوحة) ============
create or replace function public.cust_admin_ok()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'email', '') in ('admin@sohag-new.app', 'admin-sohag@sohag-new.app');
$$;

-- قايمة العملاء العاديين (بيانات كاملة + عدد إعلاناتهم + هل ليهم اشتراك ذهبي)
create or replace function public.cust_admin_list2()
returns json language plpgsql security definer set search_path = public as $$
begin
  if not public.cust_admin_ok() then raise exception 'FORBIDDEN'; end if;
  return coalesce((
    select json_agg(json_build_object(
      'id', c.id, 'name', c.name, 'phone', c.phone, 'status', c.status,
      'avatar_url', c.avatar_url, 'created_at', c.created_at, 'last_login', c.last_login,
      'fav_count', c.fav_count, 'migrated', c.migrated,
      'golden', public.cust_golden_for(c.phone)
    ) order by c.created_at desc)
    from public.customer_profiles c
  ), '[]'::json);
end; $$;

-- إيقاف / تشغيل حساب عميل
create or replace function public.cust_admin_set(p_id uuid, p_status text)
returns json language plpgsql security definer set search_path = public as $$
begin
  if not public.cust_admin_ok() then raise exception 'FORBIDDEN'; end if;
  if p_status not in ('active', 'blocked') then raise exception 'BAD_STATUS'; end if;
  update public.customer_profiles set status = p_status, updated_at = now() where id = p_id;
  if p_status = 'blocked' then
    delete from public.customer_sessions where customer_id = p_id;
  end if;
  return json_build_object('ok', true, 'id', p_id, 'status', p_status);
end; $$;

-- ============ ٩) إدارة مشتركي القسم الذهبي من نفس اللوحة ============
-- تعديل البيانات الظاهرة
create or replace function public.admin_prem_sub_edit(p_id uuid, p_display text)
returns json language plpgsql security definer set search_path = public as $$
begin
  if not public.cust_admin_ok() then raise exception 'FORBIDDEN'; end if;
  if p_display is null or length(btrim(p_display)) < 2 then raise exception 'BAD_NAME'; end if;
  update public.premium_subs set display_name = btrim(p_display), updated_at = now() where id = p_id;
  insert into public.prem_admin_audit (actor, action, target, detail)
  values (coalesce(auth.jwt() ->> 'email', 'admin'), 'sub_edit', p_id::text, json_build_object('display', btrim(p_display)));
  return json_build_object('ok', true, 'id', p_id);
end; $$;

-- حذف ناعم: بيوقف الاشتراك ويقفل نهايته — الصف بيفضل في الداتابيز (مفيش DELETE)
create or replace function public.admin_prem_sub_delete(p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
begin
  if not public.cust_admin_ok() then raise exception 'FORBIDDEN'; end if;
  update public.premium_subs
     set status = 'suspended', end_at = least(coalesce(end_at, now()), now()), updated_at = now()
   where id = p_id;
  insert into public.prem_admin_audit (actor, action, target, detail)
  values (coalesce(auth.jwt() ->> 'email', 'admin'), 'sub_soft_delete', p_id::text, json_build_object('end_at', now()));
  return json_build_object('ok', true, 'id', p_id, 'soft', true);
end; $$;

-- ============ ١٠) صلاحيات التنفيذ ============
grant execute on function public.cust_golden_for(text)            to anon, authenticated;
grant execute on function public.cust_login2(text, text)          to anon, authenticated;
grant execute on function public.cust_me(uuid)                    to anon, authenticated;
grant execute on function public.cust_profile_save(uuid, text, text) to anon, authenticated;
grant execute on function public.cust_logout(uuid)                to anon, authenticated;
grant execute on function public.cust_admin_ok()                  to authenticated;
grant execute on function public.cust_admin_list2()               to authenticated;
grant execute on function public.cust_admin_set(uuid, text)       to authenticated;
grant execute on function public.admin_prem_sub_edit(uuid, text)  to authenticated;
grant execute on function public.admin_prem_sub_delete(uuid)      to authenticated;
