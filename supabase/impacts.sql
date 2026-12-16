-- Jalankan sekali di Supabase → SQL Editor (aman dijalankan ulang). Tabel untuk section Impact.
create table if not exists public.impacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  handle text not null default '',
  logo_url text not null default '',
  link_url text not null default '',
  role text not null default '',
  period text not null default '',
  metrics text not null default '',
  description text not null default '',
  sort_order int not null default 0,
  created_at timestamptz default now()
);
alter table public.impacts add column if not exists platform text not null default 'instagram';
alter table public.impacts add column if not exists viral_links text not null default '';

alter table public.impacts enable row level security;
drop policy if exists "public read impacts" on public.impacts;
drop policy if exists "admin write impacts" on public.impacts;
create policy "public read impacts" on public.impacts for select using (true);
create policy "admin write impacts" on public.impacts for all to authenticated using (true) with check (true);

-- Privat: token akses dan data mentah. Sengaja TANPA policy, jadi hanya server situs yang bisa membacanya.
create table if not exists public.impact_private (
  impact_id uuid primary key references public.impacts(id) on delete cascade,
  account text not null default '',
  token text,
  expires_at timestamptz,
  synced_at timestamptz not null default 'epoch',
  status text not null default 'disconnected',
  data jsonb not null default '{}'
);
create table if not exists public.impact_daily (
  impact_id uuid not null references public.impacts(id) on delete cascade,
  day date not null,
  followers bigint,
  total_views bigint,
  views bigint,
  interactions bigint,
  primary key (impact_id, day)
);
alter table public.impact_private enable row level security;
alter table public.impact_daily enable row level security;
revoke all on public.impact_private, public.impact_daily from anon, authenticated;
grant all on public.impact_private, public.impact_daily to service_role;
