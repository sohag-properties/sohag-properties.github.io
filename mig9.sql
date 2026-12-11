-- mig9: شات داخلي (جروب العمل + محادثات فردية بروكر↔سيلز) — إضافات فقط
create table if not exists public.aman_crm_msgs(
  id bigserial primary key,
  created_at timestamptz not null default now(),
  from_user bigint not null,
  to_user bigint,
  grp text,
  body text not null
);
create table if not exists public.aman_crm_msg_reads(
  msg_id bigint not null,
  user_id bigint not null,
  read_at timestamptz not null default now(),
  primary key (msg_id,user_id)
);
alter table public.aman_crm_msgs enable row level security;
alter table public.aman_crm_msg_reads enable row level security;
revoke all on public.aman_crm_msgs from anon, authenticated;
revoke all on public.aman_crm_msg_reads from anon, authenticated;
revoke all on sequence public.aman_crm_msgs_id_seq from anon, authenticated;
create index if not exists aman_crm_msgs_from_idx on public.aman_crm_msgs(from_user,to_user,id desc);
create index if not exists aman_crm_msgs_grp_idx on public.aman_crm_msgs(grp,id desc);

create or replace function public.aman_crm_msg_send(p_token text, p_body text, p_to_user bigint, p_grp text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; t public.aman_crm_users; nid bigint;
begin
  me := public.aman_crm_auth(p_token);
  if coalesce(trim(p_body),'')='' then raise exception 'اكتب الرسالة الأول'; end if;
  if p_grp is not null then
    if p_grp<>'work' then raise exception 'جروب غير معروف'; end if;
    if me.role not in ('admin','sales') then raise exception 'جروب العمل للمدير والسيلز بس' using errcode='42501'; end if;
    insert into public.aman_crm_msgs(from_user,grp,body) values (me.id,'work',trim(p_body)) returning id into nid;
  elsif p_to_user is not null then
    select * into t from public.aman_crm_users where id=p_to_user and status='approved';
    if t.id is null then raise exception 'المستخدم غير موجود'; end if;
    if t.id=me.id then raise exception 'مش ممكن تبعت لنفسك'; end if;
    if me.role='broker' and t.role not in ('sales','admin') then raise exception 'البروكر بيكلم السيلز أو المدير بس' using errcode='42501'; end if;
    if me.role='sales' and t.role not in ('broker','admin') then raise exception 'السيلز بيكلم البروكرات أو المدير بس' using errcode='42501'; end if;
    insert into public.aman_crm_msgs(from_user,to_user,body) values (me.id,t.id,trim(p_body)) returning id into nid;
  else
    raise exception 'حدد جروب أو مستلم';
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $$;

-- محادثة: جروب العمل أو محادثة فردية مع شخص
create or replace function public.aman_crm_msgs(p_token text, p_grp text, p_with bigint)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; res jsonb;
begin
  me := public.aman_crm_auth(p_token);
  if p_grp='work' then
    if me.role not in ('admin','sales') then raise exception 'جروب العمل للمدير والسيلز بس' using errcode='42501'; end if;
    insert into public.aman_crm_msg_reads(msg_id,user_id)
      select m.id, me.id from public.aman_crm_msgs m where m.grp='work' and m.from_user<>me.id
      on conflict do nothing;
    select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
      select m.id, m.body, m.created_at, m.from_user, u.name as from_name, u.role as from_role,
             (select count(*) from public.aman_crm_msg_reads r where r.msg_id=m.id) as readers,
             (m.from_user=me.id) as mine
      from public.aman_crm_msgs m join public.aman_crm_users u on u.id=m.from_user
      where m.grp='work' order by m.id desc limit 200
    ) x;
  elsif p_with is not null then
    insert into public.aman_crm_msg_reads(msg_id,user_id)
      select m.id, me.id from public.aman_crm_msgs m
      where m.to_user=me.id and m.from_user=p_with
      on conflict do nothing;
    select coalesce(jsonb_agg(x),'[]'::jsonb) into res from (
      select m.id, m.body, m.created_at, m.from_user, u.name as from_name, u.role as from_role,
             (select count(*) from public.aman_crm_msg_reads r where r.msg_id=m.id and r.user_id=m.to_user) as readers,
             (m.from_user=me.id) as mine
      from public.aman_crm_msgs m join public.aman_crm_users u on u.id=m.from_user
      where (m.from_user=me.id and m.to_user=p_with) or (m.from_user=p_with and m.to_user=me.id)
      order by m.id desc limit 200
    ) x;
  else
    raise exception 'حدد جروب أو محادثة';
  end if;
  return res;
end $$;

-- قايمة المحادثات: جروب العمل (للمدير والسيلز) + المحادثات الفردية مع عدد غير المقروء
create or replace function public.aman_crm_threads(p_token text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare me public.aman_crm_users; res jsonb := '[]'::jsonb; g jsonb; others jsonb;
begin
  me := public.aman_crm_auth(p_token);
  if me.role in ('admin','sales') then
    select jsonb_build_object(
      'grp','work','title','جروب العمل','last',(select body from public.aman_crm_msgs where grp='work' order by id desc limit 1),
      'last_at',(select created_at from public.aman_crm_msgs where grp='work' order by id desc limit 1),
      'unread',(select count(*) from public.aman_crm_msgs m where m.grp='work' and m.from_user<>me.id
                and not exists(select 1 from public.aman_crm_msg_reads r where r.msg_id=m.id and r.user_id=me.id))
    ) into g;
    res := res || jsonb_build_array(g);
  end if;
  select coalesce(jsonb_agg(x order by x.last_at desc nulls last),'[]'::jsonb) into others from (
    select o.id as user_id, o.name, o.role,
      (select m.body from public.aman_crm_msgs m where (m.from_user=me.id and m.to_user=o.id) or (m.from_user=o.id and m.to_user=me.id) order by m.id desc limit 1) as last,
      (select m.created_at from public.aman_crm_msgs m where (m.from_user=me.id and m.to_user=o.id) or (m.from_user=o.id and m.to_user=me.id) order by m.id desc limit 1) as last_at,
      (select count(*) from public.aman_crm_msgs m where m.from_user=o.id and m.to_user=me.id
        and not exists(select 1 from public.aman_crm_msg_reads r where r.msg_id=m.id and r.user_id=me.id)) as unread
    from public.aman_crm_users o
    where o.status='approved' and o.id<>me.id
      and ( (me.role='broker' and o.role in ('sales','admin'))
         or (me.role='sales' and o.role in ('broker','admin'))
         or (me.role='admin') )
  ) x;
  return jsonb_build_object('group', (case when me.role in ('admin','sales') then g else null end), 'threads', others);
end $$;

grant execute on function public.aman_crm_msg_send(text,text,bigint,text) to anon, authenticated;
grant execute on function public.aman_crm_msgs(text,text,bigint) to anon, authenticated;
grant execute on function public.aman_crm_threads(text) to anon, authenticated;
