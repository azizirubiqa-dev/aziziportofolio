-- Jalankan sekali di Supabase → SQL Editor. Tabel perangkat (foto, nama, spesifikasi) untuk section Toolkit.
create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text not null default '',
  model_url text not null default '',
  extra_images text not null default '',
  view3d text not null default '',
  screen_url text not null default '',
  body_color text not null default '#2b2f38',
  glow_color text not null default '#19e3ff',
  specs text not null default '',
  sort_order int not null default 0,
  created_at timestamptz default now()
);

alter table public.devices enable row level security;

drop policy if exists "public read devices" on public.devices;
drop policy if exists "admin write devices" on public.devices;
create policy "public read devices" on public.devices for select using (true);
create policy "admin write devices" on public.devices for all to authenticated using (true) with check (true);

-- untuk tabel yang sudah ada sebelumnya
alter table public.devices add column if not exists model_url text not null default '';
alter table public.devices add column if not exists extra_images text not null default '';
alter table public.devices add column if not exists view3d text not null default '';
alter table public.devices add column if not exists screen_url text not null default '';
alter table public.devices add column if not exists body_color text not null default '#2b2f38';
alter table public.devices add column if not exists glow_color text not null default '#19e3ff';
