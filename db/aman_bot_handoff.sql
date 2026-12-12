begin;
CREATE OR REPLACE FUNCTION public.aman_crm_bot_chat(p_sess text, p_msg text, p_token text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  s public.aman_crm_bot_sess; msg text := left(coalesce(trim(p_msg),''),1200); lmsg text;
  dig text; nm text; reply text; hit record; cnt int;
  price_words boolean; serious_words boolean;
  me public.aman_crm_users; cuid bigint; sid bigint; lead_id bigint; who text;
begin
  if p_sess is null or p_sess !~ '^s[a-z0-9-]{12,110}$' then raise exception 'الجلسة غير صالحة'; end if;
  if msg='' then return jsonb_build_object('reply','اكتب سؤالك الأول'); end if;
  lmsg := lower(msg);
  -- العميل المسجّل (لو التوكن متمرر)
  if p_token is not null and length(p_token)>10 then
    begin me := public.aman_crm_auth(p_token); if me.role='client' then cuid:=me.id; end if; exception when others then cuid:=null; end;
  end if;
  insert into public.aman_crm_bot_sess(sess) values (p_sess) on conflict do nothing;
  select * into s from public.aman_crm_bot_sess where sess=p_sess for update;
  if s.pending then
    dig := regexp_replace(translate(msg,'٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹','01234567890123456789'),'[^0-9]','','g');
    nm := left(trim(regexp_replace(msg,'[0-9٠-٩۰-۹+().،,;:!-]','','g')),100);
    if msg in ('إلغاء','الغاء','مش عايز أكمل') then
      update public.aman_crm_bot_sess set pending=false,name=null,phone=null,updated_at=now() where sess=p_sess;
      return jsonb_build_object('reply','تم إلغاء طلب التواصل. تقدر تسألني عن المشروعات.');
    end if;
    if length(dig) between 10 and 15 then
      update public.aman_crm_bot_sess set phone=dig,name=coalesce(nullif(nm,''),s.name),updated_at=now() where sess=p_sess returning * into s;
    elsif dig='' and nm<>'' then
      update public.aman_crm_bot_sess set name=nm,updated_at=now() where sess=p_sess returning * into s;
    else
      return jsonb_build_object('reply','رقم التليفون لازم يكون من 10 إلى 15 رقم. ابعته تاني أو اكتب إلغاء.','pending',true);
    end if;
    if coalesce(s.name,'')='' or coalesce(s.phone,'')='' then
      return jsonb_build_object('reply',case when coalesce(s.name,'')='' then 'سجلت الرقم. ابعت اسمك لو موافق إن فريق المبيعات يتواصل معاك.' else 'سجلت الاسم. ابعت رقم التليفون لو موافق إن فريق المبيعات يتواصل معاك.' end,'pending',true);
    end if;
    if cuid is not null then
      select u.id into sid from public.aman_crm_users u where u.id=public.aman_crm_client_sales(cuid) and u.role='sales' and u.status='approved';
    else
      select u.id into sid from public.aman_crm_users u where u.role='sales' and u.status='approved'
      order by (select count(*) from public.aman_crm_bot_leads l where l.sales_id=u.id and l.created_at>=now()-interval '7 days'),u.id limit 1;
    end if;
    insert into public.aman_crm_bot_leads(sess,name,phone,transcript,interest,client_user,sales_id)
      values(p_sess,s.name,s.phone,left(coalesce(s.last_msg,''),300),left(coalesce(s.last_msg,''),300),cuid,sid) returning id into lead_id;
    who := 'الاسم: '||s.name||' · التليفون: '||s.phone||' · الطلب: '||left(coalesce(s.last_msg,'طلب تواصل'),300);
    if sid is not null then
      perform public.aman_crm_notify_user(sid,'lead','طلب تواصل من مساعد أمان',who,null,'notifs');
    else
      insert into public.aman_crm_notifs(title,body,target,target_role,route)
      values ('طلب تواصل يحتاج إسناد',who,'role','admin','notifs'), ('طلب تواصل يحتاج إسناد',who,'role','sales_manager','notifs');
    end if;
    update public.aman_crm_bot_sess set pending=false,name=null,phone=null,updated_at=now() where sess=p_sess;
    return jsonb_build_object('reply',case when sid is not null then 'تم تسجيل طلبك وإرساله للسيلز.' else 'تم تسجيل طلبك للإدارة لإسناده لسيلز.' end,'done',true,
      'chat_sales_id',case when cuid is not null then sid else null end);
  end if;

  update public.aman_crm_bot_sess set last_msg=msg, updated_at=now() where sess=p_sess;

  price_words  := lmsg ~ '(سعر|اسعار|أسعار|بكام|كام|تمن|ثمن|مقدم|اقساط|أقساط|قسط|تقسيط|دفع|مليون|جنيه)';
  serious_words:= lmsg ~ '(مهتم|عايز|عاوز|اشتري|أشتري|حابب|جاد|معاينة|زيارة|ميعاد|معاد|حجز|احجز)';

  if price_words or serious_words or msg='تواصل مع السيلز' then
    if cuid is not null then
      select u.id into sid from public.aman_crm_users u where u.id=public.aman_crm_client_sales(cuid) and u.role='sales' and u.status='approved';
      if sid is not null then
        return jsonb_build_object('reply','تقدر تفتح المحادثة مع السيلز المسؤول عنك من الزر تحت.','chat_sales_id',sid);
      end if;
    end if;
    update public.aman_crm_bot_sess set pending=true, updated_at=now() where sess=p_sess;
    return jsonb_build_object('reply','لو موافق إن فريق المبيعات يتواصل معاك، ابعت اسمك ورقم تليفونك. هنبعت البيانات دي وموضوع طلبك لسيلز واحد للمتابعة. تقدر تكتب إلغاء.','pending',true);
  end if;

  select p.id, p.name, p.location, p.descr into hit
    from public.aman_crm_projects p where p.active and (lmsg like '%'||lower(p.name)||'%' or (coalesce(p.location,'')<>'' and lmsg like '%'||lower(coalesce(p.location,''))||'%'))
    order by p.id limit 1;
  if hit.id is not null then
    select string_agg(t, ' · ') into reply from (
      select x.type||': '||count(*)||' وحدة'||
             case when count(x.area)>0 then ' (مساحات '||min(x.area)::text||case when min(x.area)<>max(x.area) then '–'||max(x.area)::text else '' end||' م²)' else '' end||
             ' · متاح '||count(*) filter (where x.status='available') as t
      from public.aman_crm_units x where x.project_id=hit.id group by x.type order by x.type) z;
    return jsonb_build_object('reply',
      hit.name||case when hit.location is not null then ' — '||hit.location else '' end||E'.\n'||coalesce(hit.descr,'')||E'\n'||coalesce(reply,'مفيش وحدات مسجلة')||E'\nالأسعار وخطة السداد مع فريق السيلز.');
  end if;

  if lmsg ~ '(فرص|فرصة|استثمار|عائد)' then
    select string_agg('• '||title||' — '||case kind when 'commercial' then 'تجاري' when 'admin' then 'إداري' else 'سكني' end
             ||case when area is not null then ' · '||area::text||' م²' else '' end
             ||case when yield_pct is not null then ' · عائد '||yield_pct::text||'%' else '' end, E'\n')
      into reply from public.aman_crm_opps where active;
    return jsonb_build_object('reply', coalesce(reply,'مفيش فرص معلنة دلوقتي')||E'\nالأسعار مع فريق السيلز.');
  end if;

  select string_agg('• '||p.name||case when p.location is not null then ' — '||p.location else '' end
           ||' · متاح '||(select count(*) from public.aman_crm_units x where x.project_id=p.id and x.status='available')||' وحدة', E'\n')
    into reply from public.aman_crm_projects p where p.active;
  return jsonb_build_object('reply','المشروعات المتاحة عندنا:'||E'\n'||coalesce(reply,'')||E'\nاسألني عن أي مشروع أو عن الفرص الاستثمارية. الأسعار وخطة السداد مع فريق السيلز.');
end $function$;
revoke all on function public.aman_crm_bot_chat(text,text,text) from public;
grant execute on function public.aman_crm_bot_chat(text,text,text) to anon,authenticated;
commit;
