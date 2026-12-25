-- mig8: مواعيد العملاء + تذكير (أمان CRM) — إضافات فقط
create table if not exists public.aman_crm_appts(
  id bigserial primary key,
  created_at timestamptz not null default now(),
  created_by bigint,
  sales_id bigint,
  client_id bigint,
  client_name text,
  phone text,
  project_id bigint,
  at timestamptz not null,
  note text,
  status text not null default 'open',
  done_at timestamptz
);
alter table public.aman_crm_appts enable row level security;
revoke all on public.aman_crm_appts from anon, authenticated;
revoke all on sequence public.aman_crm_appts_id_seq from anon, authenticated;

create or replace function public.aman_crm_appt_save(p_token text, p_id bigint, p_client_id bigint, p_name text, p_phone text, p_project_id bigint, p_at timestamptz, p_note text, p_sales_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; nid bigint; own public.aman_crm_appts;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales']);
  if p_at is null then raise exception 'حدد ميعاد الموعد'; end if;
  if p_at < now() - interval '1 day' then raise exception 'الميعاد ده فات'; end if;
  if p_id is null then
    insert into public.aman_crm_appts(created_by,sales_id,client_id,client_name,phone,project_id,at,note,status)
    values (me.id, case when me.role='admin' then coalesce(p_sales_id, me.id) else me.id end,
            p_client_id, nullif(trim(coalesce(p_name,'')),''), nullif(trim(coalesce(p_phone,'')),''),
            p_project_id, p_at, nullif(trim(coalesce(p_note,'')),''), 'open')
    returning id into nid;
  else
    select * into own from public.aman_crm_appts where id=p_id;
    if own.id is null then raise exception 'الموعد غير موجود'; end if;
    if me.role='sales' and own.sales_id<>me.id then raise exception 'الموعد ده مش بتاعك' using errcode='42501'; end if;
    update public.aman_crm_appts set client_id=p_client_id,
      client_name=nullif(trim(coalesce(p_name,'')),''), phone=nullif(trim(coalesce(p_phone,'')),''),
      project_id=p_project_id, at=p_at, note=nullif(trim(coalesce(p_note,'')),''),
      sales_id=case when me.role='admin' then coalesce(p_sales_id, sales_id) else sales_id end
      where id=p_id returning id into nid;
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $$;

create or replace function public.aman_crm_appt_set(p_token text, p_id bigint, p_status text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; a public.aman_crm_appts;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales']);
  if p_status not in ('open','done','cancel') then raise exception 'حالة غير معروفة'; end if;
  select * into a from public.aman_crm_appts where id=p_id;
  if a.id is null then raise exception 'الموعد غير موجود'; end if;
  if me.role='sales' and a.sales_id<>me.id then raise exception 'الموعد ده مش بتاعك' using errcode='42501'; end if;
  update public.aman_crm_appts set status=p_status, done_at=case when p_status='done' then now() else null end where id=p_id;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.aman_crm_appts(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; res jsonb;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales']);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
    select a.id, a.at, a.status, a.note, a.client_name, a.phone, a.client_id, a.project_id,
           a.sales_id, s.name as sales, p.name as project, a.created_at,
           (a.at < now() and a.status='open') as late
    from public.aman_crm_appts a
    left join public.aman_crm_users s on s.id=a.sales_id
    left join public.aman_crm_projects p on p.id=a.project_id
    where (me.role='admin' or a.sales_id=me.id)
    order by case when a.status='open' then 0 else 1 end, a.at
  ) x;
  return res;
end $$;

grant execute on function public.aman_crm_appt_save(text,bigint,bigint,text,text,bigint,timestamptz,text,bigint) to anon, authenticated;
grant execute on function public.aman_crm_appt_set(text,bigint,text) to anon, authenticated;
grant execute on function public.aman_crm_appts(text) to anon, authenticated;
