-- mig20: تنبيه القسط قبل ميعاده — بيدور على القسط الجاي لكل عميل مربوط وبيبعت إشعار لو فاضل له أيام قليلة
-- التواريخ محسوبة من تاريخ التعاقد على نظام تقسيط الوحدة؛ لو مفيش تاريخ تعاقد مفيش تنبيه (مفيش تاريخ مخترع)
CREATE OR REPLACE FUNCTION public.aman_crm_installment_scan(p_token text, p_days integer DEFAULT 7)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare u public.aman_crm_users; r record; step int; k int; d date; n int := 0;
begin
  u := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  if coalesce(p_days,7) < 0 then raise exception 'عدد الأيام غلط'; end if;
  for r in
    select x.id, x.no, x.inst_count, x.inst_amount, x.inst_system, c.user_id, pr.name as project,
           (select dd.created_at::date from public.aman_crm_deals dd
             where dd.client_id=x.client_id and dd.unit=x.no and dd.project_id=x.project_id
             order by dd.id desc limit 1) as contract
      from public.aman_crm_units x
      join public.aman_crm_clients c on c.id=x.client_id
      left join public.aman_crm_projects pr on pr.id=x.project_id
     where c.user_id is not null and x.inst_count is not null and x.inst_count>0 and x.inst_amount is not null
  loop
    if r.contract is null then continue; end if;
    step := case when r.inst_system='semi' then 6 else 3 end;
    for k in 1..r.inst_count loop
      d := (r.contract + (((k*step)::text)||' months')::interval)::date;
      if d >= current_date then
        if (d - current_date) <= coalesce(p_days,7) then
          if not exists (select 1 from public.aman_crm_notifs nn
                          where nn.target_user=r.user_id and nn.created_at::date=current_date
                            and nn.title='تذكير بقسط قريب' and nn.body like '%وحدة '||coalesce(r.no,'')||' %') then
            insert into public.aman_crm_notifs(title,body,target,target_user,from_user)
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

notify pgrst, 'reload schema';
