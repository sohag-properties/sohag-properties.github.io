alter table public.aman_crm_users drop constraint if exists aman_crm_users_status_check;
alter table public.aman_crm_users add constraint aman_crm_users_status_check
  check (status in ('approved','pending','blocked','deleted'));
notify pgrst, 'reload schema';
