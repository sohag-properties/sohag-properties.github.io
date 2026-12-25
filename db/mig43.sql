-- mig43: الشات — العميل بيتواصل مع السيلز بتاعه بس، والمدير/المحاسب مش أطراف محادثة مع عميل

create or replace function public.aman_crm_chat_allowed(a text, b text)
returns boolean language sql immutable as $f$
  select case
    when a is null or b is null or a=b then false
    when a='admin' then b in ('sales','sales_manager','accountant','broker')
    when b='admin' then a in ('sales','sales_manager','accountant','broker')
    when a='sales_manager' then b in ('sales','accountant')
    when b='sales_manager' then a in ('sales','accountant')
    when a='accountant' then b in ('sales_manager')
    when b='accountant' then a in ('sales_manager')
    when a='sales' then b in ('broker','client')
    when b='sales' then a in ('broker','client')
    when a='client' then b='sales'
    when b='client' then a='sales'
    else false
  end;
$f$;

-- السيلز المسؤول عن العميل: من ملف العميل، أو من سيلز الوحدة/المشروع بتاعه
create or replace function public.aman_crm_client_sales(p_client_user bigint)
returns bigint language sql stable security definer set search_path to 'public' as $f$
  select coalesce(
    (select c.owner_id from public.aman_crm_clients c
      join public.aman_crm_users u on u.id=c.owner_id and u.role='sales'
     where c.user_id=p_client_user order by c.id limit 1),
    (select un.sales_id from public.aman_crm_units un
      join public.aman_crm_clients c on c.id=un.client_id
     where c.user_id=p_client_user and un.sales_id is not null order by un.id desc limit 1)
  );
$f$;

create or replace function public.aman_crm_msg_send(p_token text, p_body text, p_to_user bigint, p_grp text)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $f$
declare me public.aman_crm_users; t public.aman_crm_users; nid bigint; own bigint;
begin
  me := public.aman_crm_auth(p_token);
  if coalesce(trim(p_body),'')='' then raise exception 'اكتب الرسالة الأول'; end if;
  if p_grp is not null then
    if p_grp<>'work' then raise exception 'جروب غير معروف'; end if;
    if me.role not in ('admin','sales','sales_manager') then raise exception 'جروب العمل للمدير والسيلز بس' using errcode='42501'; end if;
    insert into public.aman_crm_msgs(from_user,grp,body) values (me.id,'work',trim(p_body)) returning id into nid;
  elsif p_to_user is not null then
    select * into t from public.aman_crm_users where id=p_to_user and status='approved';
    if t.id is null then raise exception 'المستخدم غير موجود'; end if;
    if t.role='broker' and not coalesce(t.is_registered,true) then raise exception 'البروكر ده مش مسجل في التطبيق'; end if;
    if t.id=me.id then raise exception 'مش ممكن تبعت لنفسك'; end if;
    if not public.aman_crm_chat_allowed(me.role, t.role) then
      raise exception 'مش مسموح لك تبعت للدور ده: %', t.role using errcode='42501';
    end if;
    -- العميل: السيلز بتاعه بس
    if me.role='client' then
      own := public.aman_crm_client_sales(me.id);
      if own is null then raise exception 'مفيش سيلز متخصص لسه — كلّم الإدارة';
      elsif own <> t.id then raise exception 'ده مش السيلز المسؤول عن حسابك — كلّم السيلز بتاعك';
      end if;
    end if;
    -- السيلز: يبعت للعميل اللي هو مسؤوله بس
    if me.role='sales' and t.role='client' then
      own := public.aman_crm_client_sales(t.id);
      if own is null or own <> me.id then raise exception 'العميل ده مش تحت مسؤوليتك'; end if;
    end if;
    insert into public.aman_crm_msgs(from_user,to_user,body) values (me.id,t.id,trim(p_body)) returning id into nid;
  else
    raise exception 'حدد جروب أو مستلم';
  end if;
  return jsonb_build_object('ok',true,'id',nid);
end $f$;

notify pgrst, 'reload schema';
