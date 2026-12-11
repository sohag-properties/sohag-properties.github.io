-- mig38: ربط مصدرين بدالة الإشعارات الواحدة — رسالة شات جديدة + حساب جديد بانتظار الموافقة
-- (تريجرز، من غير أي تعديل على الدوال الموجودة)

create or replace function public.tr_aman_crm_msg_notify()
returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare nm text;
begin
  if new.to_user is null then return new; end if;   -- رسائل الجروبات: تُربط في خطوة تانية
  select name into nm from public.aman_crm_users where id = new.from_user;
  perform public.aman_crm_notify_user(new.to_user, 'chat',
    'رسالة جديدة من ' || coalesce(nm,'مستخدم'),
    left(coalesce(new.body,''), 140), new.from_user);
  return new;
exception when others then return new;
end $f$;

drop trigger if exists aman_crm_msg_notify on public.aman_crm_msgs;
create trigger aman_crm_msg_notify after insert on public.aman_crm_msgs
for each row execute function public.tr_aman_crm_msg_notify();

create or replace function public.tr_aman_crm_user_pending_notify()
returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare lbl text;
begin
  if new.status <> 'pending' then return new; end if;
  if new.role not in ('client','broker') then return new; end if;
  lbl := case new.role when 'client' then 'عميل جديد' else 'بروكر جديد' end;
  perform public.aman_crm_notify_role('admin','client_request', lbl || ' بانتظار الموافقة',
    coalesce(new.name,'') || coalesce(' · ' || new.phone,''), null);
  perform public.aman_crm_notify_role('sales_manager','client_request', lbl || ' بانتظار الموافقة',
    coalesce(new.name,'') || coalesce(' · ' || new.phone,''), null);
  return new;
exception when others then return new;
end $f$;

drop trigger if exists aman_crm_user_pending on public.aman_crm_users;
create trigger aman_crm_user_pending after insert on public.aman_crm_users
for each row execute function public.tr_aman_crm_user_pending_notify();

notify pgrst, 'reload schema';
