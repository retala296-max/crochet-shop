-- Crochet Shop — Supabase Schema
-- Slice 1: items table with temporary local development RLS policies.
-- IMPORTANT: Slice 2 will replace the INSERT policy and narrow SELECT for anon
-- so only the authenticated owner can insert/update/delete items.

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  image_url text null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.items enable row level security;

-- Public read access (Slice 2 will narrow anonymous reads to is_active = true).
drop policy if exists "items_select_public" on public.items;
create policy "items_select_public"
  on public.items
  for select
  using (true);

-- Temporary Slice 1 insert policy so the form on / works before owner Auth is added in Slice 2.
drop policy if exists "items_insert_temp_slice1" on public.items;
create policy "items_insert_temp_slice1"
  on public.items
  for insert
  with check (true);
