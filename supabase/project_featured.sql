-- Karya unggulan: karya bertanda bintang di admin tampil pertama di "Selected work".
alter table public.projects add column if not exists featured boolean not null default false;
