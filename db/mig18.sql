-- mig18: إشعار تلقائي للعميل عند تحديث المشروع أو تغيّر حالة وحدته
-- (سعر البداية / الصور / الوصف / حالة الوحدة) — زي ما المالك حدد في س٧
create or replace function public.aman_crm_proj_notify() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare t text[] := array[]::text[];
begin
  if coalesce(new.active,false) is not true then return new; end if;
  if new.price_from is distinct from old.price_from then t := array_append(t,'اتغير سعر البداية'); end if;
  if new.photo is distinct from old.photo then t := array_append(t,'فيه صور جديدة'); end if;
  if new.descr is distinct from old.descr then t := array_append(t,'اتغير وصف المشروع'); end if;
  if coalesce(array_length(t,1),0)=0 then return new; end if;
  insert into public.aman_crm_notifs(title,body,target,target_user,from_user)
  select 'تحديث في مشروع '||coalesce(new.name,''), array_to_string(t,' · '), 'user', c.user_id, null
  from public.aman_crm_clients c
  where c.user_id is not null and coalesce(c.status,'')<>'deleted'
    and (c.project_id=new.id or exists(select 1 from public.aman_crm_units u where u.project_id=new.id and u.client_id=c.id));
  return new;
end $f$;
drop trigger if exists aman_crm_proj_notify_trg on public.aman_crm_projects;
create trigger aman_crm_proj_notify_trg after update on public.aman_crm_projects for each row execute function public.aman_crm_proj_notify();

create or replace function public.aman_crm_unit_notify() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare lbl text;
begin
  if new.status is not distinct from old.status then return new; end if;
  if new.client_id is null then return new; end if;
  lbl := case new.status when 'available' then 'متاحة' when 'reserved' then 'محجوزة' when 'sold' then 'تم بيعها' when 'unavailable' then 'غير متاحة' else coalesce(new.status,'') end;
  insert into public.aman_crm_notifs(title,body,target,target_user,from_user)
  select 'تحديث في وحدتك', 'وحدة '||coalesce(new.no,'')||' بقت '||lbl, 'user', c.user_id, null
  from public.aman_crm_clients c where c.id=new.client_id and c.user_id is not null;
  return new;
end $f$;
drop trigger if exists aman_crm_unit_notify_trg on public.aman_crm_units;
create trigger aman_crm_unit_notify_trg after update on public.aman_crm_units for each row execute function public.aman_crm_unit_notify();
notify pgrst, 'reload schema';
