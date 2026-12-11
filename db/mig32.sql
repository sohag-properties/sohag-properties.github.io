-- mig32: دور المحاسب — إضافة 'accountant' لقيد الأدوار
alter table public.aman_crm_users drop constraint if exists aman_crm_users_role_check;
alter table public.aman_crm_users add constraint aman_crm_users_role_check
  check (role = any (array['admin','sales','sales_manager','accountant','broker','client','platform']));

insert into public.aman_crm_users(name,username,pass_hash,role,status,is_registered)
values ('محاسب أمان (تجريبي)','accountant1',extensions.crypt('123456', extensions.gen_salt('bf')),'accountant','approved',true)
on conflict (username) do update set role='accountant', name=excluded.name, status='approved';

notify pgrst, 'reload schema';
