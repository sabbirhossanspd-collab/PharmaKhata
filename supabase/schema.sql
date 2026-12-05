-- PharmaKhata Complete Supabase Schema (Idempotent & Non-Recursive RLS)
-- Run this script directly in the Supabase SQL Editor.

-- 1. PROFILES TABLE (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'owner' check (role in ('owner', 'super_admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. SHOPS TABLE (multi-tenant pharmacy profile & subscription state)
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  shop_name text not null default 'রহমান ফার্মেসি',
  phone text,
  country text not null default 'BD',
  country_code text not null default '88' check (char_length(trim(country_code)) between 1 and 6),
  currency_symbol text not null default '৳' check (char_length(trim(currency_symbol)) between 1 and 8),
  language text not null default 'bn' check (language in ('bn', 'en')),
  plan_type text not null default 'trial' check (plan_type in ('trial', 'monthly', 'yearly')),
  is_active boolean not null default true,
  subscription_end date not null default ((current_date + interval '30 days')::date),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.shops
  add column if not exists plan_type text not null default 'trial';

alter table public.shops
  alter column plan_type set default 'trial';

alter table public.shops
  drop constraint if exists shops_plan_type_check;

alter table public.shops
  add constraint shops_plan_type_check check (plan_type in ('trial', 'monthly', 'yearly'));

-- 3. MEDICINES TABLE
create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  generic_name text,
  company text,
  purchase_price numeric(12, 2) not null default 0 check (purchase_price >= 0),
  sell_price numeric(12, 2) not null default 0 check (sell_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  expiry_date date not null,
  last_sold_at date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.medicines
  add column if not exists generic_name text,
  add column if not exists last_sold_at date not null default current_date;

create index if not exists idx_medicines_shop_expiry
  on public.medicines (shop_id, expiry_date);

create index if not exists idx_medicines_shop_last_sold
  on public.medicines (shop_id, last_sold_at);

-- 4. PATIENTS TABLE
create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  phone text not null,
  medicine_name text not null,
  cycle_days integer not null default 30 check (cycle_days > 0),
  last_purchase_date date not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_patients_shop_purchase
  on public.patients (shop_id, last_purchase_date);

-- 5. CASHBOOK TABLE
create table if not exists public.cashbook (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  entry_date date not null,
  sales numeric(12, 2) not null default 0 check (sales >= 0),
  expenses numeric(12, 2) not null default 0 check (expenses >= 0),
  due numeric(12, 2) not null default 0 check (due >= 0),
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_cashbook_shop_date
  on public.cashbook (shop_id, entry_date desc);

-- 6. PUBLIC REVIEWS TABLE (Admin-Moderated Testimonials)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references public.shops(id) on delete set null,
  reviewer_name text not null check (char_length(trim(reviewer_name)) between 2 and 80),
  shop_name text not null check (char_length(trim(shop_name)) between 2 and 100),
  location text not null default '',
  rating integer not null default 5 check (rating between 1 and 5),
  comment text not null check (char_length(trim(comment)) between 5 and 500),
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'reviews' and column_name = 'pharmacy_name'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'reviews' and column_name = 'shop_name'
  ) then
    alter table public.reviews rename column pharmacy_name to shop_name;
  end if;
end $$;

alter table public.reviews
  add column if not exists shop_id uuid references public.shops(id) on delete set null,
  add column if not exists shop_name text not null default '',
  add column if not exists location text not null default '',
  alter column is_approved set default false;

create index if not exists idx_reviews_approved_created
  on public.reviews (is_approved, created_at desc);

-- 7. SITE VISITS TABLE (Lightweight Analytics)
create table if not exists public.site_visits (
  id uuid primary key default gen_random_uuid(),
  session_id text not null check (char_length(trim(session_id)) >= 8),
  page_path text not null check (char_length(trim(page_path)) >= 1),
  referrer text,
  device_type text not null check (device_type in ('mobile', 'desktop')),
  created_at timestamptz not null default now()
);

create index if not exists idx_site_visits_created_at
  on public.site_visits (created_at desc);

create index if not exists idx_site_visits_session_path
  on public.site_visits (session_id, page_path);

-- 8. PAYMENT REQUESTS TABLE (Manual Subscription Renewal Verification)
create table if not exists public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  plan_name text not null check (plan_name in ('monthly', 'yearly')),
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default '৳' check (char_length(trim(currency)) between 1 and 8),
  method text not null check (method in ('bKash', 'Nagad', 'UPI', 'Bank')),
  sender_number text not null check (char_length(trim(sender_number)) >= 3),
  trx_id text not null check (char_length(trim(trx_id)) >= 3),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_payment_requests_shop_created
  on public.payment_requests (shop_id, created_at desc);

create index if not exists idx_payment_requests_status_created
  on public.payment_requests (status, created_at desc);

-- 9. EXPIRY RETURNS TABLE (Near-Expiry / Expired Stock Returned to Reps)
create table if not exists public.expiry_returns (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  medicine_name text not null,
  supplier_name text not null,
  qty integer not null default 1 check (qty > 0),
  credit_amount numeric(12, 2) not null default 0 check (credit_amount >= 0),
  status text not null default 'pending_credit' check (status in ('pending_credit', 'settled')),
  returned_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_expiry_returns_shop_date
  on public.expiry_returns (shop_id, returned_date desc);

-- 10. DAILY SHORT LIST TABLE (Out-of-Stock Demand Log)
create table if not exists public.short_list (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  medicine_name text not null,
  requested_count integer not null default 1 check (requested_count > 0),
  status text not null default 'pending' check (status in ('pending', 'ordered')),
  created_at timestamptz not null default now()
);

create index if not exists idx_short_list_shop_created
  on public.short_list (shop_id, created_at desc);

-- 11. CUSTOMER DUES TABLE (Customer Credit / Baki Ledger)
create table if not exists public.customer_dues (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  customer_name text not null,
  phone text,
  total_due numeric(12, 2) not null default 0 check (total_due >= 0),
  note text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_customer_dues_shop_updated
  on public.customer_dues (shop_id, updated_at desc);

-- 12. SUPPLIER BILLS TABLE (Supplier / MR Payment Tracker)
create table if not exists public.supplier_bills (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  supplier_name text not null,
  mr_phone text,
  total_bill numeric(12, 2) not null default 0 check (total_bill >= 0),
  paid_amount numeric(12, 2) not null default 0 check (paid_amount >= 0),
  due_date date,
  note text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_supplier_bills_shop_created
  on public.supplier_bills (shop_id, created_at desc);

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Auto-create a profile row whenever a new user signs up in auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'owner_name'), '')
    ),
    'owner'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Prevent authenticated users from escalating their own role in public.profiles
create or replace function public.handle_profiles_before_update()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  if (select auth.uid()) is not null then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_before_update on public.profiles;
create trigger trg_profiles_before_update
  before update on public.profiles
  for each row
  execute function public.handle_profiles_before_update();

-- Keep updated_at fresh and prevent non-super-admins from toggling is_active or subscription_end
create or replace function public.handle_shops_before_update()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  is_admin boolean;
begin
  new.updated_at := now();

  if (select auth.uid()) is not null then
    is_admin := (
      coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'super_admin'
      or exists (
        select 1 from public.profiles p
        where p.id = (select auth.uid()) and p.role = 'super_admin'
      )
    );

    if not is_admin then
      new.is_active := old.is_active;
      new.subscription_end := old.subscription_end;
      new.plan_type := old.plan_type;
      new.owner_id := old.owner_id;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_shops_before_update on public.shops;
create trigger trg_shops_before_update
  before update on public.shops
  for each row
  execute function public.handle_shops_before_update();

-- ============================================================================
-- ROW LEVEL SECURITY (NON-RECURSIVE)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.medicines enable row level security;
alter table public.patients enable row level security;
alter table public.cashbook enable row level security;
alter table public.reviews enable row level security;
alter table public.site_visits enable row level security;
alter table public.payment_requests enable row level security;
alter table public.expiry_returns enable row level security;
alter table public.short_list enable row level security;
alter table public.customer_dues enable row level security;
alter table public.supplier_bills enable row level security;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.shops to authenticated;
grant select, insert, update, delete on public.medicines to authenticated;
grant select, insert, update, delete on public.patients to authenticated;
grant select, insert, update, delete on public.cashbook to authenticated;
grant select on public.reviews to anon;
grant select, insert, update, delete on public.reviews to authenticated;
grant insert on public.site_visits to anon, authenticated;
grant select on public.site_visits to authenticated;
grant select, insert, update on public.payment_requests to authenticated;
grant select, insert, update, delete on public.expiry_returns to authenticated;
grant select, insert, update, delete on public.short_list to authenticated;
grant select, insert, update, delete on public.customer_dues to authenticated;
grant select, insert, update, delete on public.supplier_bills to authenticated;

-- PROFILES POLICIES (self-scoped only; never queries other tables -> non-recursive)
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id and role = 'owner');

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- SHOPS POLICIES (owner manages own shop; super_admin views & updates all shops)
drop policy if exists "shops_select_own_or_admin" on public.shops;
create policy "shops_select_own_or_admin"
  on public.shops for select
  to authenticated
  using (
    (select auth.uid()) = owner_id
    or (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  );

drop policy if exists "shops_insert_own_or_admin" on public.shops;
create policy "shops_insert_own_or_admin"
  on public.shops for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    or (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  );

drop policy if exists "shops_update_own_or_admin" on public.shops;
create policy "shops_update_own_or_admin"
  on public.shops for update
  to authenticated
  using (
    (select auth.uid()) = owner_id
    or (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  )
  with check (
    (select auth.uid()) = owner_id
    or (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  );

drop policy if exists "shops_delete_own" on public.shops;
create policy "shops_delete_own"
  on public.shops for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

-- MEDICINES POLICIES (scoped to owner's shop_id)
drop policy if exists "medicines_select_own" on public.medicines;
create policy "medicines_select_own"
  on public.medicines for select
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "medicines_insert_own" on public.medicines;
create policy "medicines_insert_own"
  on public.medicines for insert
  to authenticated
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "medicines_update_own" on public.medicines;
create policy "medicines_update_own"
  on public.medicines for update
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "medicines_delete_own" on public.medicines;
create policy "medicines_delete_own"
  on public.medicines for delete
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

-- PATIENTS POLICIES (scoped to owner's shop_id)
drop policy if exists "patients_select_own" on public.patients;
create policy "patients_select_own"
  on public.patients for select
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "patients_insert_own" on public.patients;
create policy "patients_insert_own"
  on public.patients for insert
  to authenticated
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "patients_update_own" on public.patients;
create policy "patients_update_own"
  on public.patients for update
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "patients_delete_own" on public.patients;
create policy "patients_delete_own"
  on public.patients for delete
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

-- CASHBOOK POLICIES (scoped to owner's shop_id)
drop policy if exists "cashbook_select_own" on public.cashbook;
create policy "cashbook_select_own"
  on public.cashbook for select
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "cashbook_insert_own" on public.cashbook;
create policy "cashbook_insert_own"
  on public.cashbook for insert
  to authenticated
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "cashbook_update_own" on public.cashbook;
create policy "cashbook_update_own"
  on public.cashbook for update
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "cashbook_delete_own" on public.cashbook;
create policy "cashbook_delete_own"
  on public.cashbook for delete
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

-- REVIEWS POLICIES (public reads approved only; owners insert pending; super_admin full CRUD)
revoke insert on public.reviews from anon;

drop policy if exists "reviews_select_approved" on public.reviews;
drop policy if exists "reviews_select_approved_or_admin" on public.reviews;
create policy "reviews_select_approved_or_admin"
  on public.reviews for select
  to anon, authenticated
  using (
    is_approved = true
    or (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  );

drop policy if exists "reviews_insert_public" on public.reviews;
drop policy if exists "reviews_insert_owner_or_admin" on public.reviews;
create policy "reviews_insert_owner_or_admin"
  on public.reviews for insert
  to authenticated
  with check (
    (
      is_approved = false
      and rating between 1 and 5
      and char_length(trim(reviewer_name)) >= 2
      and char_length(trim(shop_name)) >= 2
      and char_length(trim(comment)) >= 5
      and (
        shop_id is null
        or exists (
          select 1 from public.shops s
          where s.id = shop_id and s.owner_id = (select auth.uid())
        )
      )
    )
    or (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  );

drop policy if exists "reviews_update_super_admin" on public.reviews;
create policy "reviews_update_super_admin"
  on public.reviews for update
  to authenticated
  using (
    (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  )
  with check (
    (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  );

-- SITE VISITS POLICIES (public insert once per session/path; super_admin select only)
drop policy if exists "site_visits_insert_public" on public.site_visits;
create policy "site_visits_insert_public"
  on public.site_visits for insert
  to anon, authenticated
  with check (
    char_length(trim(session_id)) >= 8
    and char_length(trim(page_path)) >= 1
    and device_type in ('mobile', 'desktop')
  );

drop policy if exists "site_visits_select_super_admin" on public.site_visits;
create policy "site_visits_select_super_admin"
  on public.site_visits for select
  to authenticated
  using (
    (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  );

drop policy if exists "reviews_delete_super_admin" on public.reviews;
create policy "reviews_delete_super_admin"
  on public.reviews for delete
  to authenticated
  using (
    (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  );

-- PAYMENT REQUESTS POLICIES (owners insert/view own; super_admin views & updates all)
drop policy if exists "payment_requests_select_own_or_admin" on public.payment_requests;
create policy "payment_requests_select_own_or_admin"
  on public.payment_requests for select
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
    or (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  );

drop policy if exists "payment_requests_insert_own" on public.payment_requests;
create policy "payment_requests_insert_own"
  on public.payment_requests for insert
  to authenticated
  with check (
    status = 'pending'
    and exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "payment_requests_update_super_admin" on public.payment_requests;
create policy "payment_requests_update_super_admin"
  on public.payment_requests for update
  to authenticated
  using (
    (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  )
  with check (
    (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'super_admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    )
  );

-- EXPIRY RETURNS POLICIES (scoped to owner's shop_id)
drop policy if exists "expiry_returns_select_own" on public.expiry_returns;
create policy "expiry_returns_select_own"
  on public.expiry_returns for select
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "expiry_returns_insert_own" on public.expiry_returns;
create policy "expiry_returns_insert_own"
  on public.expiry_returns for insert
  to authenticated
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "expiry_returns_update_own" on public.expiry_returns;
create policy "expiry_returns_update_own"
  on public.expiry_returns for update
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "expiry_returns_delete_own" on public.expiry_returns;
create policy "expiry_returns_delete_own"
  on public.expiry_returns for delete
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

-- SHORT LIST POLICIES (scoped to owner's shop_id)
drop policy if exists "short_list_select_own" on public.short_list;
create policy "short_list_select_own"
  on public.short_list for select
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "short_list_insert_own" on public.short_list;
create policy "short_list_insert_own"
  on public.short_list for insert
  to authenticated
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "short_list_update_own" on public.short_list;
create policy "short_list_update_own"
  on public.short_list for update
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "short_list_delete_own" on public.short_list;
create policy "short_list_delete_own"
  on public.short_list for delete
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

-- CUSTOMER DUES POLICIES (scoped to owner's shop_id)
drop policy if exists "customer_dues_select_own" on public.customer_dues;
create policy "customer_dues_select_own"
  on public.customer_dues for select
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "customer_dues_insert_own" on public.customer_dues;
create policy "customer_dues_insert_own"
  on public.customer_dues for insert
  to authenticated
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "customer_dues_update_own" on public.customer_dues;
create policy "customer_dues_update_own"
  on public.customer_dues for update
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "customer_dues_delete_own" on public.customer_dues;
create policy "customer_dues_delete_own"
  on public.customer_dues for delete
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

-- SUPPLIER BILLS POLICIES (scoped to owner's shop_id)
drop policy if exists "supplier_bills_select_own" on public.supplier_bills;
create policy "supplier_bills_select_own"
  on public.supplier_bills for select
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "supplier_bills_insert_own" on public.supplier_bills;
create policy "supplier_bills_insert_own"
  on public.supplier_bills for insert
  to authenticated
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "supplier_bills_update_own" on public.supplier_bills;
create policy "supplier_bills_update_own"
  on public.supplier_bills for update
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );

drop policy if exists "supplier_bills_delete_own" on public.supplier_bills;
create policy "supplier_bills_delete_own"
  on public.supplier_bills for delete
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
  );
