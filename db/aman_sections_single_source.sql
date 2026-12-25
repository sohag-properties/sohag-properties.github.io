-- مصدر واحد للأقسام: أي قسم يتضاف في إدارة الأقسام يظهر في كل القوايم
create or replace function public.aman_crm_sections_list(p_token text default null)
returns jsonb language sql stable security definer set search_path to 'pg_catalog' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'key',s.key,'name',s.name,'sort',s.sort) order by s.sort,s.id),'[]'::jsonb)
 from public.aman_crm_sections s where s.active
$$;
grant execute on function public.aman_crm_sections_list(text) to anon, authenticated;
