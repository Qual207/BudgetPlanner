-- Budget Planner: categories and expenses with RLS
-- Run this in the Supabase SQL Editor after creating a project.

-- Categories (user-defined)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text,
  icon text,
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_user_id on public.categories(user_id);

alter table public.categories enable row level security;

create policy "Users can manage own categories"
  on public.categories
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Expenses
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  description text not null,
  amount numeric not null check (amount >= 0),
  date date not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_expenses_user_date on public.expenses(user_id, date);

alter table public.expenses enable row level security;

create policy "Users can manage own expenses"
  on public.expenses
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
