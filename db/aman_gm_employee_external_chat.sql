begin;
create or replace function aman_gm_private.chat_allowed(p_actor bigint,p_from bigint,p_to bigint,p_group text)
returns boolean stable language sql set search_path=pg_catalog as $$
 select p_group='work' or (p_group is null and p_to is not null and (
  p_from=p_actor or p_to=p_actor or exists (
   select 1 from public.aman_crm_users a cross join public.aman_crm_users b
   where a.id=p_from and b.id=p_to and (
    (a.role in ('admin','general_manager','sales_manager','sales','accountant') and b.role in ('admin','general_manager','sales_manager','sales','accountant','client','broker')) or
    (b.role in ('admin','general_manager','sales_manager','sales','accountant') and a.role in ('client','broker'))))));
$$;
revoke all on function aman_gm_private.chat_allowed(bigint,bigint,bigint,text) from public,anon,authenticated;
commit;
