-- mig24: شات بوت «اسأل أمان» — ردود من بيانات التطبيق بس، من غير أسعار، وتحويل لفريق السيلز ببيانات العميل


-- mig24: شات بوت «اسأل أمان» — ردود من بيانات التطبيق بس، من غير أي أسعار، وتحويل لفريق السيلز ببيانات العميل
create table if not exists public.aman_crm_bot_sess(
  sess text primary key,
  pending boolean not null default false,
  name text,
  phone text,
  last_msg text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);
alter table public.aman_crm_bot_sess enable row level security;

create table if not exists public.aman_crm_bot_leads(
  id bigserial primary key,
  sess text,
  name text,
  phone text,
  transcript text,
  interest text,
  created_at timestamp with time zone not null default now()
);
alter table public.aman_crm_bot_leads enable row level security;

create or replace function public.aman_crm_bot_ask(p_sess text, p_msg text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare
  s public.aman_crm_bot_sess; msg text := coalesce(trim(p_msg),''); lmsg text;
  dig text; nm text; reply text; hit record; cnt int;
  price_words boolean; serious_words boolean; proj_words boolean;
begin
  if msg='' then return jsonb_build_object('reply','اكتب سؤالك الأول'); end if;
  lmsg := lower(msg);
  select * into s from public.aman_crm_bot_sess where sess=p_sess;
  if s.sess is null then insert into public.aman_crm_bot_sess(sess) values (p_sess) returning * into s; end if;

  -- ١) استلام بيانات التواصل لما البوت طالبها
  if s.pending then
    dig := (regexp_replace(msg,'[^0-9]','','g'));
    nm  := trim(regexp_replace(msg,'[0-9+]','','g'));
    if length(dig) >= 8 then
      update public.aman_crm_bot_sess set pending=false, phone=dig,
        name=coalesce(nullif(nm,''),name), updated_at=now() where sess=p_sess;
      if coalesce(nullif(nm,''),s.name) is null then
        return jsonb_build_object('reply','تمام، سجلت الرقم. واسم حضرتك إيه؟','pending',true);
      end if;
      insert into public.aman_crm_bot_leads(sess,name,phone,transcript,interest)
      values (p_sess, coalesce(nullif(nm,''),s.name), dig, coalesce(s.last_msg,'')||' | '||msg, s.last_msg);
      insert into public.aman_crm_notifs(title,body,target,target_role)
      values ('عميل جديد من شات بوت أمان',
              'الاسم: '||coalesce(nullif(nm,''),s.name)||' · التليفون: '||dig||' · اهتمامه: '||coalesce(s.last_msg,'-')||' · ملاحظة: الأسعار مع فريق السيلز', 'role','sales_manager');
      insert into public.aman_crm_notifs(title,body,target,target_role)
      values ('عميل جديد من شات بوت أمان',
              'الاسم: '||coalesce(nullif(nm,''),s.name)||' · التليفون: '||dig||' · اهتمامه: '||coalesce(s.last_msg,'-'), 'role','admin');
      return jsonb_build_object('reply','تم يا فندم — بياناتك راحت لفريق السيلز وهيتواصلوا معاك على '||dig||'. الأسعار وخطة السداد معاهم.','done',true);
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
  proj_words   := lmsg ~ '(فرص|فرصة|استثمار|عائد|مشاريع|مشروع|وحدات|وحدة|محل|محلات|مكتب|مكاتب|صيدلي)';

  -- ٢) سؤال عن الأسعار أو نية جدية → تحويل لفريق السيلز مع طلب البيانات
  if price_words or serious_words then
    select count(*) into cnt from public.aman_crm_projects where active;
    update public.aman_crm_bot_sess set pending=true, updated_at=now() where sess=p_sess;
    return jsonb_build_object('reply','الأسعار وخطة السداد بيتكلم فيها فريق السيلز مع حضرتك. ابعتلي اسمك ورقم تليفونك وأنا أحوّل المحادثة لفريق السيلز ومعاها بياناتك.','pending',true);
  end if;

  -- ٣) سؤال عن مشروع بالاسم → بيانات من التطبيق (من غير أسعار)
  select p.id, p.name, p.location, p.descr into hit
    from public.aman_crm_projects p where p.active and (lmsg like '%'||lower(p.name)||'%' or lower(coalesce(p.location,''))<>'' and lmsg like '%'||lower(coalesce(p.location,''))||'%')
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

  -- ٤) فرص استثمارية (من غير أسعار)
  if lmsg ~ '(فرص|فرصة|استثمار|عائد)' then
    select string_agg('• '||title||' — '||case kind when 'commercial' then 'تجاري' when 'admin' then 'إداري' else 'سكني' end
             ||case when area is not null then ' · '||area::text||' م²' else '' end
             ||case when yield_pct is not null then ' · عائد '||yield_pct::text||'%' else '' end, E'\n')
      into reply from public.aman_crm_opps where active;
    return jsonb_build_object('reply', coalesce(reply,'مفيش فرص معلنة دلوقتي')||E'\nالأسعار مع فريق السيلز.');
  end if;

  -- ٥) قائمة المشاريع
  select string_agg('• '||p.name||case when p.location is not null then ' — '||p.location else '' end
           ||' · متاح '||(select count(*) from public.aman_crm_units x where x.project_id=p.id and x.status='available')||' وحدة', E'\n')
    into reply from public.aman_crm_projects p where p.active;
  return jsonb_build_object('reply','المشروعات المتاحة عندنا:'||E'\n'||coalesce(reply,'')||E'\nاسألني عن أي مشروع أو عن الفرص الاستثمارية. الأسعار وخطة السداد مع فريق السيلز.');
end $f$;

