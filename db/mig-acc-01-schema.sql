-- =====================================================================
-- موديول المحاسب — أمان CRM — ١/٣: الجداول
-- ملف ترحيل مرقّم. بيتنفّذ مرة واحدة على قاعدة النظام (public).
-- مبني على سكيما aman_crm_* الموجودة. مفيش أي سر أو كلمة مرور جوه الملف.
--
-- مبادئ ثابتة:
--   * مفيش مسح خالص: كل جدول عليه trigger بيرفض DELETE.
--   * كل تعديل بيتسجل في aman_acc_audit (مين، إيه، امتى، القيمة قبل وبعد).
--   * RLS مقفول على كل الجداول (زي جداول aman_crm) — الوصول بدوال SECURITY DEFINER بس.
-- =====================================================================

-- ---------- ١) سجل المبيعات ----------
create table if not exists public.aman_acc_sales (
  id bigserial primary key,
  code text not null unique,
  kind text not null default 'new' check (kind in ('new','opening')),
  project_id bigint references public.aman_crm_projects(id),
  unit_label text,
  client_id bigint references public.aman_crm_clients(id),
  client_name text not null,
  client_phone text,
  client_phone2 text,
  total_value numeric(14,2) not null check (total_value > 0),
  paid_upfront numeric(14,2) not null default 0 check (paid_upfront >= 0),
  installments_total integer not null default 0 check (installments_total >= 0),
  installments_passed integer not null default 0 check (installments_passed >= 0),
  period_months integer not null default 1 check (period_months between 1 and 24),
  first_due date,
  sales_id bigint references public.aman_crm_users(id),
  status text not null default 'active' check (status in ('active','closed')),
  note text,
  created_by bigint references public.aman_crm_users(id),
  created_at timestamptz not null default now(),
  updated_by bigint references public.aman_crm_users(id),
  updated_at timestamptz not null default now(),
  check (paid_upfront <= total_value),
  check (installments_passed <= installments_total)
);
create index if not exists aman_acc_sales_client_idx on public.aman_acc_sales (client_id);
create index if not exists aman_acc_sales_project_idx on public.aman_acc_sales (project_id);

-- ---------- ٢) الأقساط ----------
create table if not exists public.aman_acc_installments (
  id bigserial primary key,
  sale_id bigint not null references public.aman_acc_sales(id),
  seq integer not null check (seq >= 1),
  due_date date not null,
  amount numeric(14,2) not null check (amount > 0),
  status text not null default 'due' check (status in ('due','pending','paid')),
  received_at timestamptz,
  received_by bigint references public.aman_crm_users(id),
  received_note text,
  confirmed_at timestamptz,
  confirmed_by bigint references public.aman_crm_users(id),
  created_at timestamptz not null default now(),
  unique (sale_id, seq)
);
create index if not exists aman_acc_inst_due_idx on public.aman_acc_installments (status, due_date);

-- ---------- ٣) التزامات علينا (أقساط الشركة ومستحقاتها) ----------
create table if not exists public.aman_acc_payables (
  id bigserial primary key,
  title text not null,
  counterparty text,
  category text,
  amount numeric(14,2) not null check (amount > 0),
  paid_amount numeric(14,2) not null default 0 check (paid_amount >= 0),
  due_date date not null,
  coverage_note text,
  note text,
  status text not null default 'open' check (status in ('open','closed')),
  created_by bigint references public.aman_crm_users(id),
  created_at timestamptz not null default now(),
  updated_by bigint references public.aman_crm_users(id),
  updated_at timestamptz not null default now(),
  check (paid_amount <= amount)
);
create index if not exists aman_acc_pay_due_idx on public.aman_acc_payables (status, due_date);

create table if not exists public.aman_acc_payable_pays (
  id bigserial primary key,
  payable_id bigint not null references public.aman_acc_payables(id),
  amount numeric(14,2) not null check (amount > 0),
  paid_at date not null default current_date,
  note text,
  paid_by bigint references public.aman_crm_users(id),
  created_at timestamptz not null default now()
);

-- ---------- ٤) المرتبات والخصومات ----------
create table if not exists public.aman_acc_salaries (
  id bigserial primary key,
  user_id bigint not null unique references public.aman_crm_users(id),
  grade text,
  base_salary numeric(14,2) not null check (base_salary >= 0),
  effective_from date not null default current_date,
  active boolean not null default true,
  note text,
  created_by bigint references public.aman_crm_users(id),
  created_at timestamptz not null default now(),
  updated_by bigint references public.aman_crm_users(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.aman_acc_deductions (
  id bigserial primary key,
  user_id bigint not null references public.aman_crm_users(id),
  period text not null check (period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  amount numeric(14,2) not null check (amount >= 0),
  reason text not null,
  decided_by bigint references public.aman_crm_users(id),
  decided_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending','applied','cancelled')),
  applied_at timestamptz,
  applied_by bigint references public.aman_crm_users(id),
  created_at timestamptz not null default now()
);
create index if not exists aman_acc_ded_period_idx on public.aman_acc_deductions (period, user_id);

create table if not exists public.aman_acc_payroll (
  id bigserial primary key,
  user_id bigint not null references public.aman_crm_users(id),
  period text not null check (period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  base_salary numeric(14,2) not null default 0,
  days_present integer not null default 0,
  days_absent integer not null default 0,
  late_min integer not null default 0,
  late_deduction numeric(14,2) not null default 0,
  deductions_total numeric(14,2) not null default 0,
  adjustment numeric(14,2) not null default 0,
  net numeric(14,2) not null default 0,
  note text,
  status text not null default 'draft' check (status in ('draft','approved','paid')),
  computed_at timestamptz not null default now(),
  computed_by bigint references public.aman_crm_users(id),
  approved_at timestamptz,
  approved_by bigint references public.aman_crm_users(id),
  paid_at timestamptz,
  paid_by bigint references public.aman_crm_users(id),
  updated_at timestamptz not null default now(),
  unique (user_id, period)
);

-- ---------- ٥) سجل التدقيق ----------
create table if not exists public.aman_acc_audit (
  id bigserial primary key,
  at timestamptz not null default now(),
  user_id bigint,
  user_name text,
  role text,
  entity text not null,
  entity_id bigint,
  action text not null,
  before jsonb,
  after jsonb,
  note text
);
create index if not exists aman_acc_audit_at_idx on public.aman_acc_audit (at desc);

-- ---------- ٦) منع المسح + منع العبث بسجل التدقيق ----------
create or replace function public.aman_acc_no_delete() returns trigger
language plpgsql as $function$
begin
  raise exception 'المسح ممنوع في المحاسبة — عدّل السجل وسجّل السبب في الملاحظات'
    using errcode='42501';
end $function$;

do $$
declare t text;
begin
  foreach t in array array['aman_acc_sales','aman_acc_installments','aman_acc_payables',
                            'aman_acc_payable_pays','aman_acc_salaries','aman_acc_deductions','aman_acc_payroll']
  loop
    execute format('drop trigger if exists %I on public.%I', t||'_nodelete', t);
    execute format('create trigger %I before delete on public.%I for each row execute function public.aman_acc_no_delete()', t||'_nodelete', t);
  end loop;
end $$;

create or replace function public.aman_acc_audit_locked() returns trigger
language plpgsql as $function$
begin
  raise exception 'سجل التدقيق مقفول — مفيش تعديل ولا مسح فيه' using errcode='42501';
end $function$;
drop trigger if exists aman_acc_audit_ro on public.aman_acc_audit;
create trigger aman_acc_audit_ro before update or delete on public.aman_acc_audit
  for each row execute function public.aman_acc_audit_locked();

-- ---------- ٧) RLS مقفول (الوصول بدوال SECURITY DEFINER بس) ----------
do $$
declare t text;
begin
  foreach t in array array['aman_acc_sales','aman_acc_installments','aman_acc_payables',
                            'aman_acc_payable_pays','aman_acc_salaries','aman_acc_deductions',
                            'aman_acc_payroll','aman_acc_audit']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
