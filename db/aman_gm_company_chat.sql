begin;
create function aman_gm_private.chat_allowed(p_actor bigint,p_from bigint,p_to bigint,p_group text)
returns boolean stable language sql set search_path=pg_catalog as $$
 select p_group='work' or (p_group is null and p_to is not null and
  (p_from=p_actor or p_to=p_actor or (exists(select 1 from public.aman_crm_users where id=p_from and role in ('admin','general_manager','sales_manager','sales','accountant')) and exists(select 1 from public.aman_crm_users where id=p_to and role in ('admin','general_manager','sales_manager','sales','accountant')))));
$$;
revoke all on function aman_gm_private.chat_allowed(bigint,bigint,bigint,text) from public,anon,authenticated;
alter table aman_gm_private.moderation_log add column if not exists actor_name text;
alter table aman_gm_private.moderation_log add column if not exists replacement text;
create function public.aman_gm_chat_threads(p_token text,p_before bigint default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare actor bigint; rows jsonb;
begin
 actor:=aman_gm_private.require_gm(p_token);
 with pair_heads as (
  select distinct on (least(from_user,to_user),greatest(from_user,to_user))
   least(from_user,to_user) a,greatest(from_user,to_user) b,id,created_at
  from public.aman_crm_msgs where grp is null and to_user is not null and aman_gm_private.chat_allowed(actor,from_user,to_user,grp)
  order by least(from_user,to_user),greatest(from_user,to_user),id desc
 ), page as (
  select h.id,h.a,h.b,h.created_at, coalesce(u.name,'حساب غير متاح') a_name,coalesce(v.name,'حساب غير متاح') b_name
  from pair_heads h left join public.aman_crm_users u on u.id=h.a left join public.aman_crm_users v on v.id=h.b
  where p_before is null or h.id<p_before order by id desc limit 51
 )
 select coalesce(jsonb_agg(to_jsonb(page) order by id desc),'[]'::jsonb) into rows from page;
 return jsonb_build_object('threads',case when jsonb_array_length(rows)>50 then rows-50 else rows end,'next',case when jsonb_array_length(rows)>50 then (rows->49->>'id')::bigint end);
end $$;
create function public.aman_gm_chat_read(p_token text,p_a bigint default null,p_b bigint default null,p_work boolean default false,p_before bigint default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare actor bigint; rows jsonb;
begin
 actor:=aman_gm_private.require_gm(p_token);
 if p_work is null or (p_work and (p_a is not null or p_b is not null)) or (not p_work and (p_a is null or p_b is null)) then raise exception 'حدد المحادثة' using errcode='22023'; end if;
 select coalesce(jsonb_agg(to_jsonb(x) order by id desc),'[]'::jsonb) into rows from (
  select m.id,m.body,m.created_at,coalesce(u.name,'حساب غير متاح') from_name,(m.from_user=actor) mine
  from public.aman_crm_msgs m left join public.aman_crm_users u on u.id=m.from_user
  where aman_gm_private.chat_allowed(actor,m.from_user,m.to_user,m.grp) and (p_before is null or m.id<p_before) and ((p_work and m.grp='work') or (not p_work and m.grp is null and ((m.from_user=p_a and m.to_user=p_b) or (m.from_user=p_b and m.to_user=p_a)))) order by m.id desc limit 101
 ) x;
 return jsonb_build_object('messages',case when jsonb_array_length(rows)>100 then rows-100 else rows end,'next',case when jsonb_array_length(rows)>100 then (rows->99->>'id')::bigint end);
end $$;
create or replace function public.aman_gm_moderate(p_token text,p_kind text,p_id bigint,p_operation text,p_body text default null) returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare actor bigint; note public.aman_crm_logs; msg public.aman_crm_msgs; original jsonb; b text:=btrim(coalesce(p_body,''));
begin
 actor:=aman_gm_private.require_gm(p_token);
 if p_operation is null or p_operation not in ('edit','delete') or (p_operation='edit' and length(b) not between 1 and 4000) then raise exception 'اختار العملية واكتب نص صحيح' using errcode='22023'; end if;
 if p_kind='client_note' then
  select * into note from public.aman_crm_logs where id=p_id and client_id is not null for update;
  if not found then raise exception 'الملاحظة مش موجودة' using errcode='22023'; end if;
  original:=to_jsonb(note)-'request_id';
  if p_operation='delete' then delete from public.aman_crm_logs where id=p_id; else update public.aman_crm_logs set body=b where id=p_id; end if;
 elsif p_kind='message' then
  select * into msg from public.aman_crm_msgs where id=p_id and aman_gm_private.chat_allowed(actor,from_user,to_user,grp) for update;
  if not found then raise exception 'الرسالة مش متاحة' using errcode='42501'; end if;
  original:=to_jsonb(msg);
  if p_operation='delete' then
   original:=original||jsonb_build_object('read_receipts',coalesce((select jsonb_agg(to_jsonb(r)) from public.aman_crm_msg_reads r where r.msg_id=p_id),'[]'::jsonb));
   delete from public.aman_crm_msg_reads where msg_id=p_id;delete from public.aman_crm_msgs where id=p_id;
  else update public.aman_crm_msgs set body=b where id=p_id; end if;
 else raise exception 'نوع سجل غير معروف' using errcode='22023'; end if;
 insert into aman_gm_private.moderation_log(actor,actor_name,kind,operation,target,original,replacement) values(actor,(select name from public.aman_crm_users where id=actor),p_kind,p_operation,p_id,original,case when p_operation='edit' then b end);
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.aman_gm_chat_threads(text,bigint),public.aman_gm_chat_read(text,bigint,bigint,boolean,bigint) from public;
grant execute on function public.aman_gm_chat_threads(text,bigint),public.aman_gm_chat_read(text,bigint,bigint,boolean,bigint) to anon,authenticated;
commit;
