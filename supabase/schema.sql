-- =====================================================================
-- Finanças Pessoais — Schema (Supabase / PostgreSQL)
-- Cole este script no SQL Editor do Supabase e execute uma única vez.
-- =====================================================================

-- ---------- TABELAS ---------------------------------------------------

create table if not exists public.transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  description  text not null,
  amount       numeric(14, 2) not null check (amount >= 0),
  type         text not null check (type in ('income', 'expense')),
  category     text not null,
  occurred_at  date not null default current_date,
  created_at   timestamptz not null default now()
);

create index if not exists transactions_user_id_idx
  on public.transactions (user_id);

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, occurred_at desc);

-- ---------- ROW LEVEL SECURITY ----------------------------------------

alter table public.transactions enable row level security;

drop policy if exists "transactions_select_own" on public.transactions;
create policy "transactions_select_own"
  on public.transactions for select
  using (auth.uid() = user_id);

drop policy if exists "transactions_insert_own" on public.transactions;
create policy "transactions_insert_own"
  on public.transactions for insert
  with check (auth.uid() = user_id);

drop policy if exists "transactions_update_own" on public.transactions;
create policy "transactions_update_own"
  on public.transactions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "transactions_delete_own" on public.transactions;
create policy "transactions_delete_own"
  on public.transactions for delete
  using (auth.uid() = user_id);
