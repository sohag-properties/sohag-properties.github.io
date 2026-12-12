-- أمان: ملف العميل الكامل + تسجيل وحدة لعميل + استثناء تكرار الرقم لنفس الشخص
-- ١) تواريخ العقد والاستلام المتوقع على الوحدة
alter table public.aman_crm_units add column if not exists contract_date date;
alter table public.aman_crm_units add column if not exists delivery_date date;

-- ٢) حماية الأرقام: نفس الشخص (ملف عميل + حساب مستخدم بنفس الرقم) مسموح + ربط تلقائي
create or replace function public.aman_crm_phone_guard() returns trigger
language plpgsql as $fn$
declare n text; o record; k text := TG_ARGV[0];
begin
  n := public.aman_crm_phone_norm(NEW.phone);
  if n is null then return NEW; end if;
  select * into o from public.aman_crm_phone_registry where phone_norm=n;
  if o.phone_norm is not null and not (o.kind = k and o.ref_id = NEW.id) then
    if k='client' and o.kind='user' then
      if exists(select 1 from public.aman_crm_clients c
                 where c.id is distinct from NEW.id and public.aman_crm_phone_norm(c.phone)=n) then
        raise exception 'الرقم ده مسجل عند %', coalesce(nullif(o.owner_name,''),'مستخدم تاني') using errcode='23505';
      end if;
      if NEW.user_id is null then NEW.user_id := o.ref_id; end if;
      return NEW;
    elsif k='user' and o.kind='client' then
      if exists(select 1 from public.aman_crm_users u
                 where u.id <> NEW.id and public.aman_crm_phone_norm(u.phone)=n) then
        raise exception 'الرقم ده مسجل عند %', coalesce(nullif(o.owner_name,''),'مستخدم تاني') using errcode='23505';
      end if;
      update public.aman_crm_clients set user_id=NEW.id where id=o.ref_id and (user_id is null or user_id=NEW.id);
      return NEW;
    end if;
    raise exception 'الرقم ده مسجل عند %', coalesce(nullif(o.owner_name,''),'مستخدم تاني') using errcode='23505';
  end if;
  insert into public.aman_crm_phone_registry(phone_norm,owner_name,kind,ref_id)
  values(n, coalesce(NEW.name,''), k, NEW.id)
  on conflict (phone_norm) do update set owner_name=excluded.owner_name
   where public.aman_crm_phone_registry.kind=excluded.kind and public.aman_crm_phone_registry.ref_id=excluded.ref_id;
  return NEW;
end $fn$;

drop trigger if exists trg_phone_guard_clients on public.aman_crm_clients;
create trigger trg_phone_guard_clients before insert or update of phone on public.aman_crm_clients
for each row execute function public.aman_crm_phone_guard('client');
drop trigger if exists trg_phone_guard_users on public.aman_crm_users;
create trigger trg_phone_guard_users before insert or update of phone on public.aman_crm_users
for each row execute function public.aman_crm_phone_guard('user');

-- ٣) ملف العميل الكامل (للعميل نفسه)
create or replace function public.aman_crm_client_file(p_token text) returns jsonb
language plpgsql security definer set search_path to 'public','extensions' as $fn$
declare u public.aman_crm_users; j jsonb;
begin
  u := public.aman_crm_auth(p_token, array['client']);
  select jsonb_build_object(
    'me', to_jsonb(u)-'pass_hash',
    'client', (
      select jsonb_build_object('id',c.id,'name',c.name,'phone',c.phone,'status',c.status,
        'seriousness',c.seriousness,'project_id',c.project_id,'project',pr.name,
        'project_location',pr.location,'registered_at',to_char(c.created_at,'YYYY-MM-DD'))
      from public.aman_crm_clients c left join public.aman_crm_projects pr on pr.id=c.project_id
      where c.user_id=u.id order by c.id limit 1),
    'units', coalesce((
      select jsonb_agg(x.j order by x.uid) from (
        select un.id as uid, jsonb_build_object(
          'unit_id',un.id,'no',un.no,'type',un.type,'kind',un.kind,'area',un.area,'floor',un.floor,
          'project',pr.name,'project_location',pr.location,
          'price',un.price,'total',coalesce(un.total,un.price),
          'down_amount',coalesce(un.down_amount,0),
          'remaining',coalesce(un.remaining, coalesce(un.total,un.price)-coalesce(un.down_amount,0)),
          'paid',coalesce(un.paid,0),
          'inst_count',un.inst_count,'inst_amount',un.inst_amount,'years',coalesce(un.years,pr.installment_years),
          'contract_date',to_char(un.contract_date,'YYYY-MM-DD'),
          'delivery_date',to_char(un.delivery_date,'YYYY-MM-DD'),
          'sale',(select jsonb_build_object('id',s.id,'code',s.code,'total',s.total_value,'upfront',s.paid_upfront,
                    'inst_total',s.installments_total,'period',s.period_months,'first_due',to_char(s.first_due,'YYYY-MM-DD'))
                  from public.aman_acc_sales s
                  where s.client_id=un.client_id and s.project_id=un.project_id and coalesce(s.unit_label,'')=coalesce(un.no,'')
                  order by s.id desc limit 1),
          'installments',coalesce((select jsonb_agg(jsonb_build_object('seq',i.seq,'due_date',to_char(i.due_date,'YYYY-MM-DD'),
                    'amount',i.amount,'status',i.status,'paid_at',to_char(coalesce(i.confirmed_at,i.received_at),'YYYY-MM-DD')) order by i.seq)
                  from public.aman_acc_installments i
                  where i.sale_id=(select s2.id from public.aman_acc_sales s2
                     where s2.client_id=un.client_id and s2.project_id=un.project_id and coalesce(s2.unit_label,'')=coalesce(un.no,'')
                     order by s2.id desc limit 1)),'[]'::jsonb),
          'paid_total',coalesce((select sum(i.amount) from public.aman_acc_installments i
                  where i.status in ('received','paid','confirmed') and i.sale_id=(select s3.id from public.aman_acc_sales s3
                     where s3.client_id=un.client_id and s3.project_id=un.project_id and coalesce(s3.unit_label,'')=coalesce(un.no,'')
                     order by s3.id desc limit 1)),0),
          'pending_total',coalesce((select sum(i.amount) from public.aman_acc_installments i
                  where i.status not in ('received','paid','confirmed') and i.sale_id=(select s4.id from public.aman_acc_sales s4
                     where s4.client_id=un.client_id and s4.project_id=un.project_id and coalesce(s4.unit_label,'')=coalesce(un.no,'')
                     order by s4.id desc limit 1)),0)
        ) as j
        from public.aman_crm_units un
        join public.aman_crm_clients c on c.id=un.client_id
        left join public.aman_crm_projects pr on pr.id=un.project_id
        where c.user_id=u.id
      ) x),'[]'::jsonb)
  ) into j;
  return j;
end $fn$;

-- ٤) تسجيل وحدة لعميل (مدير عام / مدير) + توليد جدول الأقساط في المحاسبة
create or replace function public.aman_crm_unit_assign(
  p_token text, p_client_id bigint, p_client_name text, p_client_phone text,
  p_project_id bigint, p_unit_id bigint, p_no text, p_type text, p_area numeric, p_price numeric, p_floor text,
  p_total numeric, p_down_amount numeric, p_inst_count integer, p_period_months integer, p_first_due date,
  p_contract_date date, p_delivery_date date, p_note text) returns jsonb
language plpgsql security definer set search_path to 'public' as $fn$
declare me public.aman_crm_users; cid bigint; uid bigint; s public.aman_acc_sales; code text;
        tot numeric; down numeric; n int; remaining numeric; amt numeric; last_amt numeric; i int; d date;
begin
  me := public.aman_crm_auth(p_token, array['admin','general_manager']);
  if p_project_id is null then raise exception 'اختار المشروع'; end if;
  tot := coalesce(p_total, p_price);
  if coalesce(tot,0) <= 0 then raise exception 'اكتب سعر الوحدة أو الإجمالي'; end if;
  down := coalesce(p_down_amount,0);
  if down < 0 then raise exception 'المقدم مينفعش يكون بالسالب'; end if;
  if down > tot then raise exception 'المقدم أكبر من الإجمالي'; end if;
  n := coalesce(p_inst_count,0);
  if n < 0 then raise exception 'عدد الأقساط غلط'; end if;
  if n > 0 and p_first_due is null then raise exception 'اكتب تاريخ أول قسط'; end if;

  if p_client_id is null then
    if coalesce(trim(p_client_name),'')='' then raise exception 'اكتب اسم العميل'; end if;
    insert into public.aman_crm_clients(name,phone,owner_id,project_id)
    values (trim(p_client_name), nullif(trim(p_client_phone),''), me.id, p_project_id) returning id into cid;
  else
    select id into cid from public.aman_crm_clients where id=p_client_id;
    if cid is null then raise exception 'العميل مش موجود'; end if;
  end if;

  if p_unit_id is not null then
    update public.aman_crm_units set client_id=cid, project_id=p_project_id,
      no=coalesce(nullif(trim(p_no),''),no), type=coalesce(nullif(trim(p_type),''),type),
      area=coalesce(p_area,area), price=coalesce(p_price,price), floor=coalesce(nullif(trim(p_floor),''),floor),
      total=tot, down_amount=down, remaining=tot-down, inst_count=n, status='sold',
      contract_date=coalesce(p_contract_date,contract_date), delivery_date=coalesce(p_delivery_date,delivery_date),
      updated_at=now()
    where id=p_unit_id returning id into uid;
    if uid is null then raise exception 'الوحدة مش موجودة'; end if;
  else
    insert into public.aman_crm_units(project_id,no,type,area,price,floor,status,client_id,total,down_amount,remaining,inst_count,contract_date,delivery_date)
    values (p_project_id, nullif(trim(p_no),''), nullif(trim(p_type),''), p_area, coalesce(p_price,tot), nullif(trim(p_floor),''),
            'sold', cid, tot, down, tot-down, n, p_contract_date, p_delivery_date) returning id into uid;
  end if;

  if n > 0 then
    code := public.aman_acc_next_code();
    insert into public.aman_acc_sales(code,kind,project_id,unit_label,client_id,client_name,client_phone,
      total_value,paid_upfront,installments_total,installments_passed,period_months,first_due,note,created_by,updated_by)
    select code,'new',p_project_id,coalesce(nullif(trim(p_no),''),''),cid,c.name,c.phone,
      tot,down,n,0,coalesce(p_period_months,1),p_first_due,p_note,me.id,me.id
    from public.aman_crm_clients c where c.id=cid
    returning * into s;
    remaining := tot - down;
    if remaining > 0 then
      amt := round(remaining / n, 2);
      last_amt := remaining - amt * (n-1);
      for i in 1..n loop
        d := (p_first_due + ((i-1) * coalesce(s.period_months,1) || ' months')::interval)::date;
        insert into public.aman_acc_installments(sale_id,seq,due_date,amount)
        values (s.id, i, d, case when i=n then last_amt else amt end);
      end loop;
      update public.aman_crm_units set inst_amount=amt where id=uid;
    end if;
    perform public.aman_acc_audit_add(me,'sale',s.id,'create',null,to_jsonb(s),p_note);
  end if;

  return jsonb_build_object('ok',true,'client_id',cid,'unit_id',uid,'sale_id',s.id,'code',s.code,
    'msg','اتسجلت الوحدة على العميل'||case when n>0 then ' واتولد '||n||' قسط' else '' end);
end $fn$;
