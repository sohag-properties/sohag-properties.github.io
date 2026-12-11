-- mig45: المساعد بيحوّل الـ lead للسيلز المسؤول (أو مدير المبيعات) + تقرير يومي ٦م
alter table public.aman_crm_bot_leads add column if not exists client_user bigint;
alter table public.aman_crm_bot_leads add column if not exists sales_id bigint;
alter table public.aman_crm_bot_leads add column if not exists route text;

-- نفس منطق البوت، بس بيعرف مين العميل اللي بيكلمه (لو مسجّل) ويحوّل لسيلزه
create or replace function public.aman_crm_bot_ask(p_sess text, p_msg text, p_token text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare
  s public.aman_crm_bot_sess; msg text := coalesce(trim(p_msg),''); lmsg text;
  dig text; nm text; reply text; hit record; cnt int;
  price_words boolean; serious_words boolean;
  me public.aman_crm_users; cuid bigint; sid bigint; lead_id bigint; who text;
begin
  if msg='' then return jsonb_build_object('reply','اكتب سؤالك الأول'); end if;
  lmsg := lower(msg);
  -- العميل المسجّل (لو التوكن متمرر)
  if p_token is not null and length(p_token)>10 then
    begin select * into me from public.aman_crm_auth(p_token); cuid := me.id; exception when others then cuid := null; end;
  end if;
  select * into s from public.aman_crm_bot_sess where sess=p_sess;
  if s.sess is null then insert into public.aman_crm_bot_sess(sess) values (p_sess) returning * into s; end if;

  if s.pending then
    dig := (regexp_replace(msg,'[^0-9]','','g'));
    nm  := trim(regexp_replace(msg,'[0-9+]','','g'));
    if length(dig) >= 8 then
      update public.aman_crm_bot_sess set pending=false, phone=dig,
        name=coalesce(nullif(nm,''),name), updated_at=now() where sess=p_sess;
      if coalesce(nullif(nm,''),s.name) is null then
        return jsonb_build_object('reply','تمام، سجلت الرقم. واسم حضرتك إيه؟','pending',true);
      end if;
      sid := case when cuid is not null then public.aman_crm_client_sales(cuid) else null end;
      insert into public.aman_crm_bot_leads(sess,name,phone,transcript,interest,client_user,sales_id)
      values (p_sess, coalesce(nullif(nm,''),s.name), dig, coalesce(s.last_msg,'')||' | '||msg, coalesce(s.last_msg,msg), cuid, sid)
      returning id into lead_id;
      who := 'الاسم: '||coalesce(nullif(nm,''),s.name)||' · التليفون: '||dig
             ||' · طلبه: '||coalesce(s.last_msg,msg)
             ||' · ملخص المحادثة: '||left(coalesce(s.last_msg,'')||' | '||msg, 300);
      if sid is not null then
        perform public.aman_crm_notify_user(sid, 'lead', 'عميل جديد من مساعد أمان', who, null, 'clients');
      else
        insert into public.aman_crm_notifs(title,body,target,target_role,route)
        values ('عميل جديد من مساعد أمان', who||' · (مفيش سيلز مربوط — يتربط قبل المتابعة)', 'role','sales_manager','clients');
      end if;
      insert into public.aman_crm_notifs(title,body,target,target_role,route)
      values ('عميل جديد من مساعد أمان', who, 'role','admin','clients');
      return jsonb_build_object('reply',
        'تم يا فندم — بياناتك راحت '||case when sid is not null then 'للسيلز المسؤول عنك' else 'لفريق المبيعات' end
        ||' وهيتواصلوا معاك على '||dig||'. الأسعار وخطة السداد معاهم.', 'done',true,'lead',lead_id);
    end if;
    if coalesce(nullif(nm,''),'')<>'' then
      update public.aman_crm_bot_sess set name=nm, updated_at=now() where sess=p_sess;
      return jsonb_build_object('reply','تمام يا '+nm+'، ابعتلي رقم التليفون للتواصل وأنا أبعت بياناتك لفريق السيلز.','pending',true);
    end if;
    return jsonb_build_object('reply','محتاج اسم حضرتك ورقم تليفون للتواصل مع فريق السيلز.','pending',true);
  end if;

  update public.aman_crm_bot_sess set last_msg=msg, updated_at=now() where sess=p_sess;

  price_words  := lmsg ~ '(سعر|اسعار|أسعار|بكام|كام|تمن|ثمن|مقدم|اقساط|أقساط|قسط|تقسيط|دفع|مليون|جنيه)';
  serious_words:= lmsg ~ '(مهتم|عايز|عاوز|اشتري|أشتري|حابب|جاد|معاينة|زيارة|ميعاد|معاد|حجز|احجز)';

  if price_words or serious_words then
    update public.aman_crm_bot_sess set pending=true, updated_at=now() where sess=p_sess;
    return jsonb_build_object('reply','الأسعار وخطة السداد بيتكلم فيها فريق السيلز مع حضرتك. ابعتلي اسمك ورقم تليفونك وأنا أحوّل المحادثة لفريق السيلز ومعاها بياناتك.','pending',true);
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
end $f$;

-- تقرير يومي (نص جاهز للإرسال) — للمدير بس
create or replace function public.aman_crm_daily_report(p_token text, p_day date default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; d date; t text;
  v_all int; v_uniq int; deals_n int; deals_val numeric; collected numeric;
  contacts int; leads_n int; msgs_n int; new_clients int; pend int;
  sales_txt text; leads_txt text;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  d := coalesce(p_day, (now() at time zone 'Africa/Cairo')::date);

  select count(*), count(distinct sid) into v_all, v_uniq from public.aman_crm_visits where at::date = d;
  select count(*), coalesce(sum(price),0) into deals_n, deals_val from public.aman_crm_deals where created_at::date = d;
  select coalesce(sum(paid),0) into collected from public.aman_crm_deals where updated_at::date = d;
  select count(*) into new_clients from public.aman_crm_clients where created_at::date = d;
  select count(*) into contacts from public.aman_crm_notes where created_at::date = d;
  select count(*) into msgs_n from public.aman_crm_msgs where created_at::date = d;
  select count(*) into leads_n from public.aman_crm_bot_leads where created_at::date = d;
  select count(*) into pend from public.aman_crm_users where status='pending';

  select string_agg('- '||u.name||': عملاء '||coalesce(c.n,0)||' · تواصل '||coalesce(n.n,0)||' · مبيعات '||coalesce(dl.n,0), E'\n')
    into sales_txt from public.aman_crm_users u
    left join (select owner_id oid, count(*) n from public.aman_crm_clients where created_at::date=d group by 1) c on c.oid=u.id
    left join (select from_user uid, count(*) n from public.aman_crm_notes where created_at::date=d group by 1) n on n.uid=u.id
    left join (select sales_id sid, count(*) n from public.aman_crm_deals where created_at::date=d group by 1) dl on dl.sid=u.id
   where u.role='sales' and u.status='approved'
     and (coalesce(c.n,0)+coalesce(n.n,0)+coalesce(dl.n,0))>0;

  select string_agg('- '||name||' · '||phone||' · '||left(coalesce(interest,''),60), E'\n') into leads_txt
    from public.aman_crm_bot_leads where created_at::date=d;

  t := 'تقرير أمان اليومي — '||to_char(d,'YYYY-MM-DD')||E'\n'
    ||E'\n— الزيارات —\n'||'زيارات التطبيق: '||v_all||' · زوار فريدين: '||v_uniq
    ||E'\n\n— المعاملات —\n'||'مبيعات جديدة: '||deals_n||' · قيمتها: '||to_char(deals_val,'FM999G999G999G999')||' ج.م'
    ||E'\n'||'محصّل: '||to_char(collected,'FM999G999G999G999')||' ج.م'
    ||E'\n'||'عملاء جدد: '||new_clients||' · تواصلات مسجلة: '||contacts||' · رسايل شات: '||msgs_n
    ||E'\n\n— حركة السيلز —\n'||coalesce(sales_txt,'مفيش حركة مسجلة النهارده')
    ||E'\n\n— مساعد أمان —\n'||'محادثات حوّلت لعميل: '||leads_n
    ||case when leads_txt is not null then E'\n'||leads_txt else '' end
    ||E'\n\n— إجراءات مفتوحة —\n'||'حسابات بانتظار الموافقة: '||pend;

  return jsonb_build_object('ok',true,'day',to_char(d,'YYYY-MM-DD'),'text',t);
end $f$;

notify pgrst, 'reload schema';
