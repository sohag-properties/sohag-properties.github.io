-- mig46: تقرير ٦م تلقائي — pg_cron يكتب في aman_crm_daily_out، والمنصة تبعت على واتساب
create table if not exists public.aman_crm_daily_out(
  id bigserial primary key,
  day date not null unique,
  body text not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  sent_to text
);

-- نص التقرير (من غير توكن) — بيستخدمه التقرير اليدوي والكرون
create or replace function public.aman_crm_daily_text(p_day date)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare d date := coalesce(p_day,(now() at time zone 'Africa/Cairo')::date);
  t text; v_all int; v_uniq int; deals_n int; deals_val numeric; collected numeric;
  contacts int; leads_n int; msgs_n int; new_clients int; pend int; sales_txt text; leads_txt text;
begin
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
   where u.role='sales' and u.status='approved' and (coalesce(c.n,0)+coalesce(n.n,0)+coalesce(dl.n,0))>0;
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
  return t;
end $f$;

-- التقرير اليدوي (للمدير) بيستخدم نفس النص
create or replace function public.aman_crm_daily_report(p_token text, p_day date default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users; d date;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  d := coalesce(p_day,(now() at time zone 'Africa/Cairo')::date);
  return jsonb_build_object('ok',true,'day',to_char(d,'YYYY-MM-DD'),'text',public.aman_crm_daily_text(d));
end $f$;

-- يبني تقرير اليوم (بتاع الكرون) — لو موجود مايعملش حاجة
create or replace function public.aman_crm_daily_out_build(p_day date default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare d date := coalesce(p_day,(now() at time zone 'Africa/Cairo')::date); t text; n int;
begin
  insert into public.aman_crm_daily_out(day,body)
  values (d, public.aman_crm_daily_text(d))
  on conflict (day) do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('ok',true,'day',to_char(d,'YYYY-MM-DD'),'inserted',n);
end $f$;

-- قراءة التقارير غير المُرسلة + تعليمها مُرسلة (للمدير/المنصة)
create or replace function public.aman_crm_daily_out_list(p_token text default null, p_only_new boolean default true)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
begin
  return jsonb_build_object('items', coalesce((select jsonb_agg(jsonb_build_object(
      'id',o.id,'day',to_char(o.day,'YYYY-MM-DD'),'body',o.body,
      'sent',(o.sent_at is not null),'sent_to',o.sent_to) order by o.day desc)
    from public.aman_crm_daily_out o
    where (not p_only_new) or o.sent_at is null), '[]'::jsonb));
end $f$;

create or replace function public.aman_crm_daily_out_mark(p_token text, p_id bigint, p_to text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare me public.aman_crm_users;
begin
  me := public.aman_crm_auth(p_token, array['admin','sales_manager']);
  update public.aman_crm_daily_out set sent_at=now(), sent_to=left(coalesce(p_to,''),80) where id=p_id;
  return jsonb_build_object('ok',true);
end $f$;

-- كل يوم ٦م بتوقيت القاهرة = 15:00 UTC (شتاء)
select cron.unschedule('aman-daily-6pm') where exists (select 1 from cron.job where jobname='aman-daily-6pm');
select cron.schedule('aman-daily-6pm', '0 15 * * *', $$select public.aman_crm_daily_out_build()$$);

notify pgrst, 'reload schema';
